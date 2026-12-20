package za.co.docheng.apologiasancta.local;

import java.util.*;
import java.util.concurrent.*;
import static za.co.docheng.apologiasancta.local.Bank.*;
import static za.co.docheng.apologiasancta.local.Game.*;
import static za.co.docheng.apologiasancta.local.Checks.*;

public final class CompetitionChecks {
    static long utc=1797811200000L;
    static Game game(){
        Memory m=new Memory();m.n=8;
        return new Game(m,()->time,()->utc);
    }
    static Map<String,Object> host(Game g,String fmt,int room,String topic){
        return g.run(action("create",NAME,"Host",ROOM,room,TOPIC,topic,ATTEMPT,fmt),false);
    }
    static Map<String,Object> enter(Game g,Map<String,Object> h,String name,int level,String ip){
        return g.receive(action("join",NAME,name,LEVEL,level,ATTEMPT,"s11",CODE,h.get("code")),ip);
    }
    static Map<String,Object> state(Game g,Map<String,Object> v,String ip){
        return g.receive(play("state",v,0,0),ip);
    }
    static void eq(Object x,Object y){if(!Objects.equals(x,y))throw new AssertionError(x+" != "+y);}
    static String deck(Game g,Map<String,Object> v){
        List<Object> all=new ArrayList<>();
        for(Game.Question q:g.matches.get(v.get("code")).deck)all.add(q.show());
        return json(all);
    }
    public static void main(String[] args)throws Exception{
        Game g=game();
        assertError(host(g,"global",0,""));assertError(host(g,"duel",0,""));
        Map<String,Object> h=host(g,"pairs",0,""),other=host(g,"pairs",2,"");
        assertError(enter(g,other,"A",1,"low"));
        assertError(enter(g,h,"Ａ",9,"invalid"));
        Map<String,Object> a=enter(g,h,"A",0,"A"),b=enter(g,h,"B",6,"B");
        assertError(enter(g,h,"Ａ",0,"C"));assertError(enter(g,h,"Alias",0,"A"));
        assertError(g.run(play("start",h,0,0),false));
        Map<String,Object> c=enter(g,h,"C",1,"C"),d=enter(g,other,"D",8,"D");
        assertError(g.receive(play("remove",a,0,2),"A"));
        assertError(g.receive(play("state",h,0,0),"A"));
        assertError(state(g,a,"C"));
        assertError(g.run(play("remove",h,0,1),false));
        eq(g.run(play("start",h,0,0),false).get("rival"),"B");
        eq(state(g,a,"A").get("rival"),"C");eq(state(g,c,"C").get("rival"),"A");
        eq(state(g,b,"B").get("rival"),"Host");
        eq(state(g,d,"D").get("phase"),"lobby");
        check(!json(state(g,a,"A")).contains("\"seat\""));
        assertError(g.run(play("remove",h,0,2),false));
        String[] mix=play("answer",a,0,1);mix[MATCH]=(String)other.get("match");
        assertError(g.receive(mix,"A"));eq(state(g,a,"A").get("choice"),null);
        int right=g.matches.get(h.get("code")).deck.get(0).key;
        ExecutorService pool=Executors.newFixedThreadPool(4);
        try{
            Game initial=g;Map<String,Object> firstGuest=a;
            List<Callable<Boolean>> submits=new ArrayList<>();
            for(int i=0;i<12;i++)submits.add(()->!initial.receive(play("answer",firstGuest,0,right),"A").containsKey("error"));
            int accepted=0;
            for(Future<Boolean> f:pool.invokeAll(submits))if(f.get())accepted++;
            eq(accepted,1);
        }finally{pool.shutdownNow();}
        eq(state(g,a,"A").get("choice"),right);eq(state(g,b,"B").get("choice"),null);
        time+=30000;
        assertError(g.receive(play("answer",c,0,right),"C"));
        eq(state(g,a,"A").get("score"),100);eq(state(g,a,"A").get("score"),100);
        eq(state(g,c,"C").get("score"),0);eq(state(g,d,"D").get("n"),-1);
        g.run(play("close",h,0,0),false);
        eq(state(g,a,"A").get("phase"),"gone");eq(state(g,d,"D").get("phase"),"lobby");
        System.out.println("PASS Adjacent-title pairs, odd lobby rejected, title locks, room and token isolation, 12 concurrent answers yield one lock, deadline and reconnect");
        for(int i=0;i<7;i++){
            Game daily=game();
            Map<String,Object> first=host(daily,"daily",i,""),second=host(daily,"daily",i,"");
            String expected=deck(daily,first);
            eq(expected,deck(daily,second));eq(first.get("day"),second.get("day"));
            utc+=86400000;
            Map<String,Object> next=host(daily,"daily",i,"");
            check(!first.get("day").equals(next.get("day")));check(!expected.equals(deck(daily,next)));
            eq(expected,deck(daily,first));
        }
        System.out.println("PASS Daily cup reproducible per UTC date in all 7 tiers, next day rollover, open deck unchanged");
        for(String id:TOPICS){
            Game duel=game();Map<String,Object> owner=host(duel,"duel",0,id);
            Map<String,Object> guest=enter(duel,owner,"Guest",0,"G");
            assertError(enter(duel,owner,"Extra",0,"X"));
            Map<String,Object> q=duel.run(play("start",owner,0,0),false);
            String[][] steps=Duel.steps(id);
            for(int i=0;i<8;i++){
                eq(q.get("prompt"),steps[i][0]+" · "+steps[i][1]);
                check(!q.containsKey("correct")&&!q.containsKey("why"));
                List<?> options=(List<?>)q.get("options");
                eq(state(duel,guest,"G").get("options"),options);
                int key=options.indexOf(steps[i][4]);check(key>=0);
                assertError(duel.receive(play("answer",guest,i,options.size()),"G"));
                duel.receive(play("answer",guest,i,i%2==0?key:(key+1)%options.size()),"G");
                q=duel.run(play("answer",owner,i,key),false);
                eq(q.get("score"),100*(i+1));
                if(i<7){
                    eq(q.get("source"),steps[i][3]);eq(q.get("why"),steps[i][2]);
                    q=duel.run(play("next",owner,i,0),false);
                }
            }
            eq(state(duel,guest,"G").get("score"),400);eq(q.get("phase"),"results");
            eq(((List<?>)q.get("review")).size(),8);eq(duel.ledger.read(),8);
            Map<String,Object> replay=duel.run(play("rematch",owner,0,0),false);
            check(!replay.get("match").equals(owner.get("match")));eq(replay.get("score"),0);
            assertError(duel.receive(play("answer",guest,0,0),"G"));
        }
        System.out.println("PASS 8 duels × 8 decisions from Stage 10, evidence and charity rounds, 800 vs 400, two-seat cap, rematch and stale submission");
        g=game();h=host(g,"duel",0,"john");
        String[] retry=action("join",NAME,"P",CODE,h.get("code"),LEVEL,0,ATTEMPT,"s11",A,"abcdef0123456789abcdef0123456789");
        a=g.receive(retry,"P");
        assertError(g.receive(retry,"Other"));
        g.run(play("start",h,0,0),false);
        eq(g.receive(retry,"P").get("token"),a.get("token"));
        eq(state(g,a,"P").get("phase"),"question");
        assertError(g.receive(retry,"P"));
        System.out.println("PASS Lost join response recoverable after start, wrong peer blocked, retry retired on authenticated poll");
        g=game();h=host(g,"pairs",0,"");
        a=enter(g,h,"A",0,"A");
        g.run(play("remove",h,0,2),false);
        eq(state(g,a,"A").get("phase"),"gone");
        assertError(enter(g,h,"New",1,"A"));
        for(int i=0;i<6;i++)assertError(g.receive(action("join",CODE,"wrong",NAME,"XX",LEVEL,0),"X"));
        check(enter(g,h,"X",0,"X").get("error").toString().contains("30 seconds"));
        b=enter(g,h,"B",0,"B");
        for(int i=0;i<120;i++)eq(state(g,b,"B").get("phase"),"lobby");
        assertError(state(g,b,"B"));
        time+=30000;
        eq(state(g,b,"B").get("phase"),"lobby");eq(enter(g,h,"X",0,"X").get("phase"),"lobby");
        time+=3600000;
        eq(state(g,b,"B").get("phase"),"gone");
        System.out.println("PASS Host removal and address block, independent join/request limits and recovery, owner inactivity expiry");
    }
}
