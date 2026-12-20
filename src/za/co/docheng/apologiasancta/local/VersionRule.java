package za.co.docheng.apologiasancta.local;

import java.util.Arrays;
import java.util.Locale;

final class VersionRule {
    static final long MAX_BYTES=32L*1024*1024;
    static boolean candidate(String filename,long bytes){
        if(filename==null||bytes==0||bytes>MAX_BYTES)return false;
        String s=filename.toLowerCase(Locale.ROOT);
        return s.startsWith("apologiasancta")&&s.endsWith(".apk")&&s.length()<=150;
    }
    static boolean newer(String installed,String archive,long current,long candidate,byte[] signer,byte[] other){
        return installed!=null&&installed.equals(archive)&&current>=1&&candidate>current&&signer!=null&&signer.length>0&&Arrays.equals(signer,other);
    }
}
