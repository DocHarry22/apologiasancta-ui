package za.co.docheng.apologiasancta.local;

import java.util.*;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import static za.co.docheng.apologiasancta.local.Game.*;
import static za.co.docheng.apologiasancta.local.Bank.*;

public final class Checks {
    static long time;
    static class Memory implements Ledger{
        int n;
        public int read(){return n;}
        public boolean save(int value){n=value;return true;}
    }
    static void check(boolean ok){if(!ok)throw new AssertionError();}
    static String[] action(String cmd,Object... kv){
        String[] x=args(cmd);
        for(int i=0;i<kv.length;i+=2)x[(int)kv[i]]=String.valueOf(kv[i+1]);return x;
    }
    static String[] play(String cmd,Map<String,Object> player,int n,int choice){
        return action(cmd,TOKEN,player.get("token"),MATCH,player.get("match"),NUMBER,n,CHOICE,choice);
    }
    static void assertError(Map<String,Object> v){check(v.containsKey("error"));}
    @SuppressWarnings("unchecked") static void lessons(Game g){
        for(int i=0;i<8;i++){
            assertError(g.run(action("lesson",TOPIC,TOPICS[(i+1)%8]),false));
            for(int trial=0;trial<2;trial++){
                Map<String,Object> test=g.run(action("lesson",TOPIC,TOPICS[i]),false);
                List<Map<String,Object>> questions=(List<Map<String,Object>>)test.get("questions");
                String[] grade=action("grade",TOPIC,TOPICS[i],ATTEMPT,test.get("attempt"));
                for(int j=0;j<2;j++){
                    Map<String,Object> q=questions.get(j);check(!q.containsKey("correct"));
                    String[] row=DATA[i][0][0].equals(q.get("prompt"))?DATA[i][0]:DATA[i][1];
                    int pick=((List<String>)q.get("options")).indexOf(row[1]);check(pick>=0);
                    grade[A+j]=""+((pick+(trial==0?1:0))%4);
                }
                Map<String,Object> score=g.run(grade,false);
                check(score.get("points").equals(trial*2)&&g.ledger.read()==i+trial);
                assertError(g.run(grade,false));
            }
        }
    }
    public static void main(String[] argv)throws Exception{
        if(argv.length>0&&argv[0].equals("bridge")){bridge();return;}
        for(int topic=0;topic<8;topic++){
            Game g=new Game(new Memory(),()->time);
            assertError(g.run(action("create",NAME,"Alice",ROOM,0,TOPIC,"bad"),false));
            Map<String,Object> host=g.run(action("create",NAME,"Alice",ROOM,0,TOPIC,TOPICS[topic]),false);
            check(host.get("roomName").equals("Clip quiz · "+CLIPS[topic]));
            Map<String,Object> friend=g.run(action("join",NAME,"Bob",CODE,host.get("code"),LEVEL,8),true);
            Map<String,Object> next=g.run(play("start",host,0,0),false);
            Set<Object> prompts=new HashSet<>();
            for(int j=0;j<4;j++){
                check(next.get("phase").equals("question")&&next.get("total").equals(4));
                check(prompts.add(next.get("prompt")));
                g.run(play("answer",friend,j,0),true);
                next=g.run(play("answer",host,j,1),false);
                if(j<3){
                    check(next.get("case").equals(TOPICS[topic]));
                    next=g.run(play("next",host,j,0),false);
                }
            }
            check(next.get("phase").equals("results")&&g.ledger.read()==0);
            for(Object q:(List<?>)next.get("review"))check(((Map<?,?>)q).get("case").equals(TOPICS[topic]));
        }
        System.out.println("PASS All eight mixed-level clip games, four unique questions each, correct case reviews and no lesson advancement");
        Memory storage=new Memory();
        Game g=new Game(storage,()->time);
        assertError(g.run(action("create",NAME,"Host",ROOM,1),false));
        lessons(g);g=new Game(storage,()->time);
        check(g.info().get("tier").equals(6));
        System.out.println("PASS All eight lessons, wrong answers, attempt reuse, sequence, gates and ledger reload");
        List<Map<String,Object>> owners=new ArrayList<>(),guests=new ArrayList<>();
        for(int i=0;i<7;i++){
            Map<String,Object> host=g.run(action("create",ROOM,i,NAME,"Host"),false);
            check(host.containsKey("code"));owners.add(host);
            assertError(g.run(play("start",host,0,0),false));
            if(i>0)assertError(g.run(action("join",CODE,host.get("code"),NAME,"P",LEVEL,0),true));
            Map<String,Object> p=g.run(action("join",CODE,host.get("code"),NAME,"Friend",LEVEL,NEED[i]),true);
            check(p.get("level").equals(TITLES[i]));guests.add(p);
            assertError(g.run(play("start",host,0,0),true));
            assertError(g.run(play("state",host,0,0),true));
            check(g.run(play("start",host,0,0),false).get("phase").equals("question"));
        }
        check(g.matches.size()==7);
        for(int k=0;k<7;k++){
            Map<String,Object> host=owners.get(k),guest=guests.get(k);
            Game.Match m=g.matches.get(host.get("code"));
            int n=m.deck.size();check(n==(k>0&&k<=3?4:8));
            for(int j=0;j<n;j++){
                int key=m.deck.get(j).key;
                Map<String,Object> q=g.run(play("state",host,j,0),false);
                check(!q.containsKey("correct")&&!q.containsKey("why"));
                check(q.get("options").equals(g.run(play("state",guest,j,0),true).get("options")));
                String[] answer=play("answer",host,j,key);
                check(g.run(answer,false).get("choice").equals(key));
                assertError(g.run(answer,false));
                Map<String,Object> r=g.run(play("answer",guest,j,key),true);
                check(r.get("score").equals(100*(j+1)));
                if(j<n-1){
                    check(r.get("phase").equals("reveal"));
                    g.run(play("next",host,j,0),false);
                }else check(r.get("phase").equals("results")&&((List<?>)r.get("review")).size()==n);
            }
            Map<String,Object> lobby=g.run(play("rematch",host,0,0),false);
            check(lobby.get("phase").equals("lobby")&&lobby.get("score").equals(0));
            assertError(g.run(play("start",host,0,0),false));
            host.put("match",lobby.get("match"));g.run(play("start",host,0,0),false);
        }
        time+=31000;
        for(Map<String,Object> host:owners){
            assertError(g.run(play("answer",host,0,0),false));
            check(g.run(play("state",host,0,0),false).get("score").equals(0));
            g.run(play("close",host,0,0),false);
        }
        check(!g.hasRooms());
        System.out.println("PASS 7 concurrent matches, 14 clients, 44 rounds, title access, host controls, locked answers, review, rematches and timeout");
        check(Lan.parse("192.168.1.225").isSiteLocalAddress());
        for(String bad:new String[]{"127.0.0.1","8.8.8.8","0.0.0.0","invalid","10.0.1.999"}){
            try{Lan.parse(bad);throw new AssertionError();}catch(IOException expected){}
        }
        System.out.println("PASS Private IPv4 address validation");
    }
    static void bridge()throws Exception{
        Game host=new Game(new Memory(),()->System.nanoTime()/1000000);
        Game peer=new Game(new Memory(),()->System.nanoTime()/1000000);
        host.address="192.168.0.11";
        try(Lan lan=new Lan(host);ServerSocket test=new ServerSocket(0,10,InetAddress.getLoopbackAddress())){
            Thread receiver=new Thread(()->{
                while(!test.isClosed())try{lan.exchange(test.accept());}catch(IOException e){break;}
            });
            receiver.setDaemon(true);receiver.start();
            BufferedReader reader=new BufferedReader(new InputStreamReader(System.in,StandardCharsets.UTF_8));
            String line;
            while((line=reader.readLine())!=null){
                String[] parts=line.split("\\t",-1),request=args("");
                for(int i=0;i<SIZE;i++)request[i]=new String(Base64.getDecoder().decode(parts[i+2]),StandardCharsets.UTF_8);
                String data;
                if(parts[1].equals("remote")){
                    request[LEVEL]=String.valueOf(peer.ledger.read());
                    data=Lan.request(new Socket(),test.getInetAddress(),test.getLocalPort(),request);
                }else data=json((parts[1].equals("host")?host:peer).run(request,false));
                System.out.println(parts[0]+"\t"+data);
            }
        }
    }
}
