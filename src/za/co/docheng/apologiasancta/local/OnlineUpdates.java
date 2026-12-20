package za.co.docheng.apologiasancta.local;

import android.app.Activity;
import android.content.*;
import android.content.pm.*;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import java.io.*;
import java.security.GeneralSecurityException;
import java.security.SignatureException;
import java.util.concurrent.*;

/** Manual check and user-initiated install. The UI only supplies commands, never a URL, filename or version. */
final class OnlineUpdates {
    static final int ALLOW=36, INSTALL=37;
    private final Activity host;
    private final Runnable notifyUi;
    private final ReleaseClient client=new ReleaseClient();
    private final ExecutorService workers=Executors.newSingleThreadExecutor();
    private final File staged;
    private final int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
    private final PackageManager pm;
    private final PackageInfo installed;
    private final byte[] cert;
    private volatile String json="{}";
    private Release offer;
    private String phase="idle";
    private boolean foreground,closed,resumeInstall;
    private int revision;
    private Future<?> task;
    OnlineUpdates(Activity activity,Runnable callback){
        host=activity;notifyUi=callback;pm=host.getPackageManager();staged=UpdateProvider.file(host);
        try{installed=pm.getPackageInfo(host.getPackageName(),flags);}
        catch(PackageManager.NameNotFoundException impossible){throw new IllegalStateException(impossible);}
        cert=Updates.signer(installed);
        json=state("idle","Check GitHub for a signed Feed release.",0,0);
        workers.execute(()->{
            File[] old=host.getCacheDir().listFiles((d,n)->n.startsWith("feed-")&&n.endsWith(".part"));
            if(old!=null)for(File f:old)f.delete();
            if(staged.exists()&&staged.lastModified()<=installed.lastUpdateTime)staged.delete();
        });
    }
    String status(){return json;}
    private String state(String name,String msg,long received,long length){
        return Game.json(Game.map("phase",name,"message",msg,"current",installed.versionName,
                "target",offer==null?"":offer.version,"received",received,"length",length));
    }
    private void set(String name,String msg){set(name,msg,0,0);}
    private void set(String name,String msg,long n,long size){
        if(closed)return;
        phase=name;json=state(name,msg,n,size);notifyUi.run();
    }
    private void post(int id,Runnable action){
        host.runOnUiThread(()->{if(!closed&&id==revision)action.run();});
    }
    void visible(boolean yes){
        foreground=yes;
        if(foreground&&resumeInstall&&!closed){resumeInstall=false;download(true);}
    }
    void stop(){closed=true;revision++;workers.shutdownNow();}
    private boolean busy(){return phase.equals("checking")||phase.equals("downloading")||phase.equals("verifying");}
    void action(String command){
        if(closed)return;
        if("cancel".equals(command)&&busy()){
            revision++;
            if(task!=null)task.cancel(true);
            set(offer==null?"idle":"available","Cancelled. Your installed app is unchanged.");
            return;
        }
        if(busy()||phase.equals("installing")||phase.equals("permission"))return;
        if("check".equals(command)){check();return;}
        if(offer!=null&&"download".equals(command)&&phase.equals("available"))download(false);
        else if(offer!=null&&"install".equals(command)&&phase.equals("ready"))download(true);
    }
    private void check(){
        final int id=++revision;
        offer=null;set("checking","Checking the signed release…");
        task=workers.submit(()->{
            try{
                Release r=client.check(cert);
                long current=Updates.code(installed);
                if(r.code<=current){
                    post(id,()->set("current",r.code==current?"You’re up to date.":"This build is newer than the published release."));
                    return;
                }
                boolean ready=false;
                if(staged.isFile()){
                    try{r.verifyBytes(staged);inspect(r);ready=true;}
                    catch(IOException|RuntimeException|GeneralSecurityException invalid){staged.delete();}
                }
                final boolean cached=ready;
                post(id,()->{
                    offer=r;
                    if(cached)set("ready","Download verified. Ready to install.");
                    else set("available","A newer Feed version is available. Save any unfinished work before updating.");
                });
            }catch(GeneralSecurityException invalid){
                post(id,()->set("error","Release verification failed. Retry in a few minutes."));
            }catch(IOException|RuntimeException ex){
                post(id,()->set("error","Couldn’t reach the GitHub release. Check your connection and try again."));
            }
        });
    }
    private void inspect(Release r)throws GeneralSecurityException{
        PackageInfo apk=pm.getPackageArchiveInfo(staged.getAbsolutePath(),flags);
        if(apk==null||!r.matches(installed.packageName,Updates.code(installed),cert,
              apk.packageName,Updates.code(apk),apk.versionName,Updates.signer(apk)))throw new SignatureException();
    }
    private void download(boolean cached){
        final Release release=offer;
        final int id=++revision;
        set(cached?"verifying":"downloading",cached?"Verifying the saved APK…":"Starting download…");
        task=workers.submit(()->{
            try{
                if(!cached){
                    long[] last={0};
                    client.stage(release,staged,(n,size)->{
                        if(n-last[0]<131072&&n!=size)return;
                        last[0]=n;
                        post(id,()->set("downloading","Downloading the update…",n,size));
                    });
                }
                post(id,()->set("verifying","Checking the APK and signing certificate…"));
                release.verifyBytes(staged);
                inspect(release);
                post(id,()->{
                    set("ready","Verified. Ready for Android to install.");
                    if(foreground)install();
                });
            }catch(GeneralSecurityException|RuntimeException bad){
                staged.delete();
                post(id,()->{offer=null;set("error","APK verification failed. Nothing was installed. Check for updates again.");});
            }catch(IOException ex){
                post(id,()->set("available","Download incomplete. Check your connection and free space, then retry."));
            }
        });
    }
    @SuppressWarnings("deprecation") private void install(){
        try{
            if(!pm.canRequestPackageInstalls()){
                set("permission","Allow installs from Apologia Sancta Feed in Android settings, then return.");
                host.startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                         Uri.parse("package:"+host.getPackageName())),ALLOW);
                return;
            }
            Uri uri=UpdateProvider.uri(host);
            Intent installer=new Intent(Intent.ACTION_INSTALL_PACKAGE).setDataAndType(uri,UpdateProvider.MIME)
                .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                .putExtra(Intent.EXTRA_RETURN_RESULT,true);
            installer.setClipData(ClipData.newRawUri("Apologia Sancta Feed",uri));
            set("installing","Confirm Update on the Android installation screen.");
            try{host.startActivityForResult(installer,INSTALL);}
            catch(ActivityNotFoundException missing){
                installer.setAction(Intent.ACTION_VIEW);
                host.startActivityForResult(installer,INSTALL);
            }
        }catch(RuntimeException unavailable){
            set("ready","Android couldn’t open the installer. Check install permissions or use the signed download below.");
        }
    }
    boolean result(int request,int result){
        if(request!=ALLOW&&request!=INSTALL)return false;
        if(offer==null){set("idle","Check again to recover a verified download.");return true;}
        if(request==ALLOW){
            if(pm.canRequestPackageInstalls()){
                if(foreground)download(true);else resumeInstall=true;
            }else set("ready","Permission wasn’t granted. Tap Install update to reopen settings.");
        }else{
            host.revokeUriPermission(UpdateProvider.uri(host),Intent.FLAG_GRANT_READ_URI_PERMISSION);
            if(result==Activity.RESULT_OK){offer=null;set("current","Update installed. Reopen Feed.");}
            else set("ready","Installation didn’t finish. The verified download is ready to retry.");
        }
        return true;
    }
}
