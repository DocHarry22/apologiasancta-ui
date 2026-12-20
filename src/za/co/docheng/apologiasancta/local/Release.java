package za.co.docheng.apologiasancta.local;

import java.io.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.security.cert.CertificateFactory;
import java.util.regex.*;

/** The same signed release record consumed by the Termux installer. */
final class Release {
    final long code;
    final String version, hash;
    private Release(long c,String v,String h){code=c;version=v;hash=h;}
    String filename(){return "ApologiaSancta-"+version+".apk";}
    static Release read(byte[] record,byte[] signature,byte[] certificate) throws GeneralSecurityException {
        if(certificate==null||record.length>160||signature.length!=384)throw new SignatureException();
        Signature verifier=Signature.getInstance("SHA256withRSA");
        verifier.initVerify(CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(certificate)).getPublicKey());
        verifier.update(record);
        if(!verifier.verify(signature))throw new SignatureException();
        return parse(new String(record,StandardCharsets.US_ASCII));
    }
    static Release parse(String signed) throws SignatureException {
        Matcher fields=Pattern.compile("([1-9][0-9]{0,8}) ([0-9]{1,9}\\.[0-9]{1,9}\\.[0-9]{1,9}) ([0-9a-f]{64})\\n").matcher(signed);
        if(!fields.matches())throw new SignatureException();
        return new Release(Long.parseLong(fields.group(1)),fields.group(2),fields.group(3));
    }
    interface Transfer {void progress(long bytes,long length);}
    static long copy(InputStream in,OutputStream out,long announced,long cap,Transfer callback)throws IOException{
        if(announced>cap||announced==0)throw new IOException("Invalid response length");
        byte[] buf=new byte[32768];long count=0;int n;
        while((n=in.read(buf))!=-1){
            if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
            count+=n;
            if(count>cap)throw new IOException("Oversized response");
            out.write(buf,0,n);
            if(callback!=null)callback.progress(count,announced);
        }
        if(count==0||(announced>0&&announced!=count))throw new EOFException();
        return count;
    }
    void verifyBytes(File apk)throws IOException,GeneralSecurityException{
        MessageDigest sha=MessageDigest.getInstance("SHA-256");
        try(InputStream in=new FileInputStream(apk)){
            long size=apk.length();
            if(size<=0||size>VersionRule.MAX_BYTES)throw new SignatureException();
            byte[] buf=new byte[32768];int n;long count=0;
            while((n=in.read(buf))!=-1){
                if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
                if((count+=n)>size)throw new SignatureException();
                sha.update(buf,0,n);
            }
            if(count!=size)throw new SignatureException();
        }
        StringBuilder hex=new StringBuilder(64);
        for(byte v:sha.digest())hex.append(Integer.toHexString((v&255)+256).substring(1));
        if(!hash.equals(hex.toString()))throw new SignatureException();
    }
    boolean matches(String installed,long current,byte[] cert,String candidate,long versionCode,String versionName,byte[] other){
        return code==versionCode&&version.equals(versionName)&&VersionRule.newer(installed,candidate,current,code,cert,other);
    }
}
