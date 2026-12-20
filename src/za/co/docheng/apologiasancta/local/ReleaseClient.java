package za.co.docheng.apologiasancta.local;

import java.io.*;
import java.net.*;
import java.security.*;
import javax.net.ssl.HttpsURLConnection;

/** Limited to the public Android release branch. No remote HTML or supplied URLs. */
class ReleaseClient {
    static final String ROOT="https://raw.githubusercontent.com/DocHarry22/apologiasancta-ui/android-local/";
    void fetch(String name,OutputStream out,long limit,Release.Transfer callback)throws IOException{
        URL url=new URL(ROOT+name);
        HttpsURLConnection conn=(HttpsURLConnection)url.openConnection();
        try{
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(12000);
            conn.setReadTimeout(18000);
            conn.setUseCaches(false);
            conn.setRequestProperty("Accept-Encoding","identity");
            conn.setRequestProperty("Cache-Control","no-cache");
            conn.setRequestProperty("User-Agent","ApologiaSanctaFeed/Android");
            if(conn.getResponseCode()!=200)throw new IOException("Release inaccessible");
            try(InputStream in=conn.getInputStream()){
                Release.copy(in,out,conn.getContentLengthLong(),limit,callback);
            }
        }finally{conn.disconnect();}
    }
    Release check(byte[] cert)throws IOException,GeneralSecurityException{
        ByteArrayOutputStream data=new ByteArrayOutputStream(),sig=new ByteArrayOutputStream();
        fetch("latest.txt",data,160,null);
        fetch("latest.sig",sig,384,null);
        return Release.read(data.toByteArray(),sig.toByteArray(),cert);
    }
    void stage(Release release,File dest,Release.Transfer progress)throws IOException,GeneralSecurityException{
        File tmp=File.createTempFile("feed-",".part",dest.getParentFile());
        try{
            try(FileOutputStream out=new FileOutputStream(tmp)){
                fetch(release.filename(),out,VersionRule.MAX_BYTES,progress);
                out.getFD().sync();
            }
            release.verifyBytes(tmp);
            if(Thread.currentThread().isInterrupted())throw new InterruptedIOException();
            if(!tmp.renameTo(dest))throw new IOException("Could not save APK");
        }finally{tmp.delete();}
    }
}
