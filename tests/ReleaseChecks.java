package za.co.docheng.apologiasancta.local;
import java.io.*;
import java.nio.file.*;
import java.security.*;
import java.util.*;

public final class ReleaseChecks {
    static void check(boolean pass){if(!pass)throw new AssertionError();}
    interface Attempt{void run() throws Exception;}
    static void rejects(Attempt action)throws Exception{
        try{action.run();throw new AssertionError("Unexpected acceptance");}
        catch(GeneralSecurityException|IOException expected){}
    }
    static final class Fixture extends ReleaseClient {
        String fault="";
        @Override void fetch(String name,OutputStream out,long limit,Release.Transfer progress)throws IOException{
            byte[] body=Files.readAllBytes(Paths.get(name));
            if(name.equals(fault))body[0]^=1;
            long length=body.length;
            if(fault.equals("short")&&name.endsWith(".apk"))length++;
            Release.copy(new ByteArrayInputStream(body),out,length,limit,progress);
        }
    }
    public static void main(String[] args)throws Exception{
        byte[] cert=Files.readAllBytes(Paths.get(args[0]));
        long current=Long.parseLong(args[1]);
        Fixture fixture=new Fixture();
        Release r=fixture.check(cert);
        check(r.code>current);
        String pkg="za.co.docheng.apologiasancta.feed";
        check(r.matches(pkg,current,cert,pkg,r.code,r.version,cert));
        check(!r.matches(pkg,r.code,cert,pkg,r.code,r.version,cert));
        check(!r.matches(pkg,r.code+1,cert,pkg,r.code,r.version,cert));
        check(!r.matches(pkg,current,cert,pkg,r.code,r.version,new byte[]{1}));
        check(!r.matches(pkg,current,cert,pkg+".other",r.code,r.version,cert));
        check(!r.matches(pkg,current,cert,pkg,r.code+1,r.version,cert));
        check(!r.matches(pkg,current,cert,pkg,r.code,"unexpected",cert));
        for(String name:new String[]{"latest.txt","latest.sig"}){
            fixture.fault=name;rejects(()->fixture.check(cert));
        }
        rejects(()->Release.parse("10 ../../app.apk "+r.hash+"\n"));
        rejects(()->Release.read(new byte[0],new byte[383],cert));
        rejects(()->Release.copy(new ByteArrayInputStream(new byte[33]),new ByteArrayOutputStream(),-1,32,null));
        File root=Files.createTempDirectory("feed-test").toFile();
        File dest=new File(root,"ready.apk");
        try{
            fixture.fault="";
            long[] progress={0};
            fixture.stage(r,dest,(n,size)->{check(n>progress[0]&&n<=size);progress[0]=n;});
            check(dest.length()==progress[0]);
            r.verifyBytes(dest);
            for(String bad:new String[]{"short",r.filename()}){
                fixture.fault=bad;
                rejects(()->fixture.stage(r,dest,null));
                check(root.list().length==1);r.verifyBytes(dest);
            }
            fixture.fault="";
            Thread.currentThread().interrupt();
            try{rejects(()->fixture.stage(r,dest,null));}finally{Thread.interrupted();}
            check(root.list().length==1);r.verifyBytes(dest);
        }finally{dest.delete();root.delete();}
        System.out.println("PASS Real signed metadata + APK via simulated transport. Progress, cancellation, staging, rejection of tampering, truncation, oversize, same/older build, wrong identity and mismatched version.");
    }
}
