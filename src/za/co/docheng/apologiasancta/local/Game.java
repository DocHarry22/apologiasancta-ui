package za.co.docheng.apologiasancta.local;

import java.security.SecureRandom;
import java.util.*;
import static za.co.docheng.apologiasancta.local.Bank.*;

/** Pure-Java rules. Local study has no dependency on the network or an HTTP server. */
final class Game {
    interface Ledger { int read(); boolean save(int passed); }
    interface Clock { long now(); }
    final Ledger ledger;
    final Clock clock;
    final SecureRandom rng = new SecureRandom();
    final Map<String,Match> matches = new LinkedHashMap<>();
    String address="";
    private List<Question> exam;
    private String attempt;
    private long issued;
    final Clock wall;
    Game(Ledger store, Clock time){this(store,time,System::currentTimeMillis);}
    Game(Ledger store, Clock time,Clock date){ledger=store;clock=time;wall=date;}
    // Limit guessing separately so a typo or a full lobby cannot lock out a returning player.
    private static final class Window {
        long start; int joins,requests;
        Window(long now){start=now;}
    }
    private final Map<String,Window> traffic=new HashMap<>();
    synchronized Map<String,Object> receive(String[] r,String peer){
        long now=clock.now();
        Iterator<Window> it=traffic.values().iterator();
        while(it.hasNext())if(now-it.next().start>=30000)it.remove();
        Window w=traffic.get(peer);
        if(w==null){
            if(traffic.size()>=128)return map("error","Room busy. Try again shortly.");
            traffic.put(peer,w=new Window(now));
        }
        if("join".equals(r[ACTION])?++w.joins>6:++w.requests>120)
            return map("error","Too many requests. Wait 30 seconds.");
        try{return handle(r,true,peer);}catch(IllegalArgumentException e){return map("error",e.getMessage());}
    }
    static final int ACTION=0,TOKEN=1,MATCH=2,NUMBER=3,CHOICE=4,NAME=5,CODE=6,ROOM=7,TOPIC=8,ATTEMPT=9,A=10,B=11,LEVEL=12,SIZE=13;
    static String[] args(String cmd){
        String[] x=new String[SIZE];Arrays.fill(x,""); x[ACTION]=cmd;return x;
    }
    static int num(String s){try{return Integer.parseInt(s);}catch(Exception e){return -1;}}
    static int tier(int count){int i=0;while(i+1<NEED.length&&count>=NEED[i+1])i++;return i;}
    static Map<String,Object> map(Object... kv){
        Map<String,Object> out=new LinkedHashMap<>();
        for(int i=0;i<kv.length;i+=2)out.put((String)kv[i],kv[i+1]);return out;
    }
    static String json(Object x){
        if(x==null||x instanceof Number||x instanceof Boolean)return String.valueOf(x);
        if(x instanceof String){
            StringBuilder s=new StringBuilder("\"");
            for(char c:((String)x).toCharArray()){
                if(c=='"'||c=='\\')s.append('\\').append(c);
                else if(c<32||c=='\u2028'||c=='\u2029'||c=='<'||c=='>'||c=='&')s.append(String.format(Locale.ROOT,"\\u%04x",(int)c));
                else s.append(c);
            }
            return s.append('"').toString();
        }
        boolean obj=x instanceof Map;
        StringBuilder s=new StringBuilder(obj?"{":"[");
        Iterable<?> it=obj?((Map<?,?>)x).entrySet():(Iterable<?>)x;
        for(Object item:it){
            if(s.length()>1)s.append(',');
            if(obj){Map.Entry<?,?> e=(Map.Entry<?,?>)item;s.append(json(e.getKey())).append(':').append(json(e.getValue()));}
            else s.append(json(item));
        }
        return s.append(obj?'}':']').toString();
    }
    static void need(boolean ok,String message){if(!ok)throw new IllegalArgumentException(message);}
    String random(int len){
        String alphabet="23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
        StringBuilder s=new StringBuilder();
        for(int i=0;i<len;i++)s.append(alphabet.charAt(rng.nextInt(alphabet.length())));return s.toString();
    }
    final class Question{
        final int key;
        final String topic,prompt,source,reason;
        final List<String> answers;
        Question(int i,String[] step){
            topic=TOPICS[i];prompt=step[0]+" · "+step[1];reason=step[2];source=step[3];
            answers=new ArrayList<>(Arrays.asList(step).subList(4,step.length));
            Collections.shuffle(answers,rng);key=answers.indexOf(step[4]);
        }
        Question(int i,int j){this(i,j,rng);}
        Question(int i,int j,Random shuffle){
            String[] row=DATA[i][j]; topic=TOPICS[i];prompt=row[0];source=row[5];reason=row[6];
            answers=new ArrayList<>(Arrays.asList(row).subList(1,5));Collections.shuffle(answers,shuffle);key=answers.indexOf(row[1]);
        }
        Map<String,Object> show(){return map("prompt",prompt,"options",answers);}
        Map<String,Object> reveal(Integer pick){
            Map<String,Object> q=show();q.putAll(map("case",topic,"source",source,"why",reason,"correct",key,"choice",pick));return q;
        }
    }
    Map<String,Object> info(){
        int n=ledger.read();List<Object> rooms=new ArrayList<>();
        for(int i=0;i<ROOMS.length;i++)rooms.add(map("name",ROOMS[i],"title",TITLES[i],"need",NEED[i]));
        List<Object> active=new ArrayList<>();
        for(Match m:matches.values())active.add(map("name",m.label(),"token",m.owner,"code",m.code,"phase",m.phase));
        return map("completed",n,"track",Arrays.asList(TOPICS),"rooms",rooms,"tier",tier(n),"profile","offline",
                   "canHost",true,"share",address,"open",true,"activeRoom",0,"active",active);
    }
    private Map<String,Object> lesson(String[] r){
        int n=ledger.read();
        need(n<TOPICS.length&&TOPICS[n].equals(r[TOPIC]),"Reopen Learn to see your current lesson.");
        if("lesson".equals(r[ACTION])){
            issued=clock.now();attempt=random(24);
            exam=Arrays.asList(new Question(n,0),new Question(n,1));Collections.shuffle(exam,rng);
            return map("attempt",attempt,"case",TOPICS[n],"questions",Arrays.asList(exam.get(0).show(),exam.get(1).show()));
        }
        need(exam!=null&&attempt.equals(r[ATTEMPT])&&clock.now()-issued<3600000L,"Restart the lesson check.");
        int points=0;
        List<Object> review=new ArrayList<>();
        for(int i=0;i<2;i++){
            int pick=num(r[A+i]);need(pick>=0&&pick<4,"Answer both questions.");
            Question q=exam.get(i);if(pick==q.key)points++;review.add(q.reveal(pick));
        }
        if(points==2)need(ledger.save(n+1),"Could not save progress. Check available storage.");
        exam=null;
        Map<String,Object> out=info();out.putAll(map("points",points,"case",TOPICS[n],"review",review));return out;
    }
    static final class Player{
        String name,level;int score;boolean gone;
        List<Integer> answers=new ArrayList<>();
        final int tier,seat;
        final String peer;
        Player opponent;
        String pendingJoin;
        Player(String n,int t,int seat,String peer){
            name=n;level=TITLES[t];tier=t;this.seat=seat;this.peer=peer;
        }
    }
    final class Match{
        final int room; final String code;
        String owner,id,phase;
        long end,last;
        int index;
        final Map<String,Player> players=new LinkedHashMap<>();
        final List<Question> deck=new ArrayList<>();
        final int clip;
        final String format;
        final Set<String> blocked=new HashSet<>();
        int serial;
        String day="";
        String label(){
            switch(format){
                case "duel":return "Debate duel · "+CLIPS[clip];
                case "pairs":return "Pairs · "+ROOMS[room];
                case "daily":return "Daily cup · "+ROOMS[room];
                default:return clip<0?ROOMS[room]:"Clip quiz · "+CLIPS[clip];
            }
        }
        Match(int r,String c,int topic,String format){
            room=r;code=c;clip=topic;this.format=format;last=clock.now();reset();
        }
        void begin(){
            need(phase.equals("lobby")&&players.size()>=2,"Two players are needed.");
            if(format.equals("pairs")||format.equals("duel")){
                need(players.size()%2==0,"Pairs need an even number of players.");
                List<Player> list=new ArrayList<>(players.values());
                // Adjacent sorted titles minimise the sum of title gaps. Ties keep join order.
                Collections.sort(list,(x,y)->Integer.compare(x.tier,y.tier));
                for(int i=0;i<list.size();i++)list.get(i).opponent=list.get(i^1);
            }
            advance();
        }
        void remove(int seat){
            need(phase.equals("lobby"),"Only remove players before starting.");
            Iterator<Player> it=players.values().iterator();
            while(it.hasNext()){
                Player target=it.next();
                if(target.seat!=seat||target.seat==1)continue;
                need(blocked.size()<64,"Close this room and create a new one.");
                blocked.add(target.peer);it.remove();return;
            }
            need(false,"That player has left.");
        }
        void reset(){
            deck.clear();index=-1;id=random(20);phase="lobby";
            for(Player p:players.values()){p.score=0;p.answers.clear();p.opponent=null;}
            if(format.equals("duel")){
                for(String[] step:Duel.steps(TOPICS[clip]))deck.add(new Question(clip,step));
                return;
            }
            Random shuffle=rng;
            if(format.equals("daily")){
                java.time.LocalDate date=java.time.Instant.ofEpochMilli(wall.now()).atZone(java.time.ZoneOffset.UTC).toLocalDate();
                day=date.toString();
                shuffle=new Random(date.toEpochDay()*31+room);
            }
            if(clip>=0){
                for(int j=0;j<4;j++)deck.add(new Question(clip,j,shuffle));
            }else if(room==0||room==6){
                for(int i=0;i<8;i++)deck.add(new Question(i,(room==0?0:2)+shuffle.nextInt(2),shuffle));
            }else if(room==4){
                for(int i=0;i<4;i++){deck.add(new Question(i,shuffle.nextInt(2),shuffle));deck.add(new Question(i,2+shuffle.nextInt(2),shuffle));}
            }else{
                int first=room==5?4:room-1;
                for(int i=first;i<=(room==5?5:first);i++)for(int j=0;j<4;j++)deck.add(new Question(i,j,shuffle));
            }
            Collections.shuffle(deck,shuffle);
        }
        void advance(){phase="question";index++;end=clock.now()+30000L;}
        void finish(){
            if(!phase.equals("question"))return;
            if(clock.now()<end)for(Player p:players.values())if(p.answers.size()<=index)return;
            int key=deck.get(index).key;
            for(Player p:players.values()){
                if(p.answers.size()<=index)p.answers.add(null);
                if(Integer.valueOf(key).equals(p.answers.get(index)))p.score+=100;
            }
            phase=index==deck.size()-1?"results":"reveal";
        }
        Map<String,Object> join(String name,int level,boolean host,String peer){
            need(phase.equals("lobby"),"This match has started.");
            need(level>=room,"Earn "+TITLES[room]+" before entering this room.");
            need(!blocked.contains(peer),"The host removed this device from this room.");
            need(players.size()<(format.equals("duel")?2:20),"This room is full.");
            for(Player p:players.values()){
                need(!p.name.equalsIgnoreCase(name),"Nickname taken. Pick another.");
                need(format.equals("classic")||!p.peer.equals(peer),"One place per device address in this competition.");
            }
            String token=random(40);
            players.put(token,new Player(name,level,++serial,peer));if(host)owner=token;
            Map<String,Object> data=view(token);data.put("token",token);return data;
        }
        Map<String,Object> view(String token){
            Player p=players.get(token);
            List<Player> order=new ArrayList<>(players.values());
            Collections.sort(order,(x,y)->Integer.compare(y.score,x.score));
            List<Object> scores=new ArrayList<>();
            for(Player user:order){
                Map<String,Object> row=map("name",user.name,"level",user.level,"score",user.score);
                if(owner.equals(token)&&index<0)row.put("seat",user.seat);
                scores.add(row);
            }
            Map<String,Object> data=map("room",room,"roomName",label(),"minimum",TITLES[room],"phase",phase,
                "match",id,"host",owner.equals(token),"me",p.name,"score",p.score,"level",p.level,"players",scores,"total",deck.size(),"n",index);
            if(owner.equals(token))data.putAll(map("code",code,"share",address));
            data.put("format",format);
            if(!day.isEmpty())data.put("day",day);
            if(p.opponent!=null)data.put("rival",p.opponent.name);
            if(index<0)return data;
            Question q=deck.get(index);
            Integer pick=p.answers.size()>index?p.answers.get(index):null;data.put("choice",pick);
            if(phase.equals("question")){
                int count=0;for(Player u:players.values())if(u.answers.size()>index)count++;
                data.putAll(q.show());data.put("count",count);data.put("ms",Math.max(0,end-clock.now()));
            }else if(phase.equals("reveal"))data.putAll(q.reveal(pick));
            else{
                List<Object> review=new ArrayList<>();
                for(int i=0;i<deck.size();i++)review.add(deck.get(i).reveal(p.answers.get(i)));
                data.put("review",review);
            }
            return data;
        }
    }
    synchronized void expire(){
        long time=clock.now();
        Iterator<Match> iter=matches.values().iterator();
        while(iter.hasNext())if(time-iter.next().last>=3600000L)iter.remove();
    }
    synchronized boolean hasRooms(){expire();return !matches.isEmpty();}
    synchronized Map<String,Object> run(String[] r,boolean guest){
        try{return handle(r,guest,guest?"test":"local");}catch(IllegalArgumentException e){return map("error",e.getMessage());}
    }
    private Map<String,Object> handle(String[] r,boolean guest,String peer){
        String cmd=r[ACTION],token=r[TOKEN];expire();
        if(guest)need(Arrays.asList("join","state","answer","leave").contains(cmd),"Host control only.");
        if("info".equals(cmd))return info();
        if("lesson".equals(cmd)||"grade".equals(cmd))return lesson(r);
        if("create".equals(cmd)||"join".equals(cmd)){
            String name=java.text.Normalizer.normalize(r[NAME],java.text.Normalizer.Form.NFKC)
                .replaceAll("\\p{Zs}+"," ").trim();
            need(!name.isEmpty()&&name.length()<=22&&!name.matches("(?s).*[\\p{Cc}\\p{Cf}<>].*"),"Enter a nickname of 1–22 characters.");
            int passed=guest?num(r[LEVEL]):ledger.read();
            need(passed>=0&&passed<=8,"Invalid progress.");
            if("create".equals(cmd)){
                int room=num(r[ROOM]);need(room>=0&&room<ROOMS.length,"Select a room.");
                need(tier(passed)>=room,"This room is still locked.");
                need(matches.size()<7,"Close another room first.");
                String code;do{code=random(5);}while(matches.containsKey(code));
                int clip=-1;
                if(!r[TOPIC].isEmpty()){
                    clip=Arrays.asList(TOPICS).indexOf(r[TOPIC]);
                    need(clip>=0&&room==0,"Choose a valid clip.");
                }
                String format=r[ATTEMPT].isEmpty()?"classic":r[ATTEMPT];
                need(Arrays.asList("classic","pairs","daily","duel").contains(format),"Select a format.");
                if(format.equals("duel"))need(clip>=0,"Choose a debate case.");
                else need(clip<0||format.equals("classic"),"Use the clip quiz for this topic.");
                Match m=new Match(room,code,clip,format);
                Map<String,Object> v=m.join(name,tier(passed),true,peer);matches.put(code,m);return v;
            }
            Match m=matches.get(r[CODE]);need(m!=null,"Check your room code.");
            need(m.format.equals("classic")||"s11".equals(r[ATTEMPT]),"Update Feed to play competitions.");
            // The response may have been lost after the host admitted this player.
            // Retire the retry capability at the first authenticated poll or action.
            String retry=r[A].matches("[0-9a-f]{32}")?r[A]:null;
            if(retry!=null)for(Map.Entry<String,Player> entry:m.players.entrySet()){
                Player member=entry.getValue();
                if(!retry.equals(member.pendingJoin))continue;
                need(!member.gone&&peer.equals(member.peer)&&name.equals(member.name),"Join request changed.");
                m.finish();
                Map<String,Object> result=m.view(entry.getKey());
                result.put("token",entry.getKey());return result;
            }
            Map<String,Object> result=m.join(name,tier(passed),false,peer);
            m.players.get(result.get("token")).pendingJoin=retry;
            return result;
        }
        Match m=null;
        for(Match item:matches.values())if(item.players.containsKey(token)){m=item;break;}
        if(m==null||m.players.get(token).gone)return map("phase","gone");
        boolean owner=m.owner.equals(token);
        need(!guest||!owner,"Host control only.");
        if(guest&&!m.format.equals("classic"))need(peer.equals(m.players.get(token).peer),"Return to your original Wi-Fi address.");
        if(owner)m.last=clock.now();
        Player p=m.players.get(token);p.pendingJoin=null;m.finish();
        if(cmd.equals("state"))return m.view(token);
        need(m.id.equals(r[MATCH]),"Match changed. Refresh the room.");
        if(cmd.equals("answer")){
            int choice=num(r[CHOICE]);
            need(m.phase.equals("question")&&m.index==num(r[NUMBER]),"Question closed.");
            need(p.answers.size()==m.index,"Your first answer is locked.");
            need(choice>=0&&choice<m.deck.get(m.index).answers.size(),"Invalid option.");
            p.answers.add(choice);m.finish();
        }else if(cmd.equals("leave")&&!owner){
            need(m.phase.equals("lobby")||m.phase.equals("results"),"Leave between matches.");
            if(m.phase.equals("lobby"))m.players.remove(token);else p.gone=true;
            return map("phase","gone");
        }else{
            need(owner&&!guest,"Host control only.");
            switch(cmd){
                case "close":matches.remove(m.code);return map("phase","gone");
                case "start":m.begin();break;
                case "remove":m.remove(num(r[CHOICE]));break;
                case "next":need(m.phase.equals("reveal")&&num(r[NUMBER])==m.index,"Wait for the reveal.");m.advance();break;
                case "rematch":
                    need(m.phase.equals("results"),"Complete this match first.");
                    Iterator<Player> it=m.players.values().iterator();while(it.hasNext())if(it.next().gone)it.remove();m.reset();break;
                default:need(false,"Unknown action.");
            }
        }
        return m.view(token);
    }
}
