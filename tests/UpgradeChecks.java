package za.co.docheng.apologiasancta.local;
import java.util.*;
import static za.co.docheng.apologiasancta.local.Bank.*;
import static za.co.docheng.apologiasancta.local.Game.*;
public final class UpgradeChecks {
    static void check(boolean ok){if(!ok)throw new AssertionError();}
    static class DB implements Progress.Store {
        Map<String,Integer> files=new HashMap<>();
        boolean fail;
        public int get(String key){return files.getOrDefault("formation/"+key,0);}
        public boolean putBoth(int n){
            if(fail)return false;
            files.put("formation/"+Progress.ORIGINAL,n);
            files.put("formation/"+Progress.PEAK,n);
            return true;
        }
    }
    public static void main(String[] args){
        check(Progress.FILE.equals("formation")&&Progress.ORIGINAL.equals("passed"));
        for(int completed=0;completed<=8;completed++){
            DB imported=new DB();
            Progress fresh=new Progress(imported);
            check(!fresh.restore(-1)&&!fresh.restore(9));
            imported.fail=true;if(completed>0)check(!fresh.restore(completed)&&fresh.read()==0);
            imported.fail=false;check(fresh.restore(completed)&&fresh.restore(0));
            check(new Progress(imported).read()==completed);
            final int level=completed;
            DB db=new DB();
            // The v0.5 Ledger has one key and no spare copy.
            Game.Ledger previous=new Game.Ledger(){
                public int read(){return db.get("passed");}
                public boolean save(int n){db.files.put("formation/passed",n);return true;}
            };
            previous.save(level);
            Progress p=new Progress(db);
            Game g=new Game(p,()->0);
            check(g.info().get("completed").equals(completed));
            check(g.info().get("tier").equals(tier(completed)));
            check(!p.save(completed-1)&&!p.save(completed+2));
            check(p.read()==completed&&previous.read()==completed);
            if(completed<8){
                String[] req=Game.args("lesson");req[TOPIC]=TOPICS[completed];
                check(g.run(req,false).get("case").equals(TOPICS[completed]));
                db.fail=true;check(!p.save(completed+1));db.fail=false;
                check(p.read()==completed);
                check(p.save(completed+1));
            }
            int retained=Math.min(8,completed+1);
            check(new Progress(db).read()==retained&&previous.read()==retained);
            db.files.remove("formation/passed");check(new Progress(db).read()==retained&&previous.read()==retained);
        }
        System.out.println("PASS v0.5 ledger simulation at all 9 checkpoints, next lesson, title thresholds, rollback refusal, write failure and recovery");
        String pkg="za.co.docheng.apologiasancta.local";byte[] a={12,34},b={44,18};
        check(VersionRule.newer(pkg,pkg,5,7,a,a.clone()));
        check(!VersionRule.newer(pkg,pkg,7,7,a,a));
        check(!VersionRule.newer(pkg,pkg,7,5,a,a));
        check(!VersionRule.newer(pkg,pkg,5,7,a,b));
        check(!VersionRule.newer(pkg,pkg+".dev",5,7,a,a));
        check(!VersionRule.newer(pkg,pkg,5,7,null,null));
        check(!VersionRule.candidate("other.apk",1000));
        check(!VersionRule.candidate("ApologiaSancta.apk.crdownload",1000));
        check(!VersionRule.candidate("ApologiaSancta.apk",VersionRule.MAX_BYTES+1));
        check(VersionRule.candidate("ApologiaSancta-0.7.0 (1).apk",1345000));
        System.out.println("PASS Update filter accepts a matched newer APK, rejects wrong package, different or absent signer, same or lower version, partial and oversized files");
    }
}
