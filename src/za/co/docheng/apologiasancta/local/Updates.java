package za.co.docheng.apologiasancta.local;

import android.app.*;
import android.app.job.*;
import android.content.*;
import android.content.pm.*;
import android.database.Cursor;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import java.io.*;
import java.util.*;

/** Optional local folder notifications, independent of manual GitHub checks. */
final class Updates {
    static final int JOB=721, NOTICE=722;
    static final String CHANNEL="apk_updates", FOLDER="folder";
    private static final String TITLE="Apologia Sancta";
    static SharedPreferences prefs(Context c){return c.getSharedPreferences("update_inbox",Context.MODE_PRIVATE);}
    static String folder(Context c){return prefs(c).getString(FOLDER,"");}
    static void schedule(Context c){
        JobScheduler jobs=c.getSystemService(JobScheduler.class);
        if(folder(c).isEmpty()){jobs.cancel(JOB);return;}
        if(jobs.getPendingJob(JOB)==null){
            JobInfo info=new JobInfo.Builder(JOB,new ComponentName(c,UpdatesJob.class))
                .setPeriodic(6L*60*60*1000).setRequiresBatteryNotLow(true).build();
            jobs.schedule(info);
        }
    }
    static void choose(Context c,Uri dest){
        String old=folder(c);
        String next=dest==null?"":dest.toString();
        if(dest!=null)c.getContentResolver().takePersistableUriPermission(dest,Intent.FLAG_GRANT_READ_URI_PERMISSION);
        if(!old.isEmpty()&&!old.equals(next)){
            try{c.getContentResolver().releasePersistableUriPermission(Uri.parse(old),Intent.FLAG_GRANT_READ_URI_PERMISSION);}
            catch(SecurityException ignored){}
        }
        prefs(c).edit().clear().putString(FOLDER,next).apply();
        c.getSystemService(NotificationManager.class).cancel(NOTICE);
        schedule(c);
    }
    static long code(PackageInfo info){return Build.VERSION.SDK_INT>=28?info.getLongVersionCode():info.versionCode;}
    static byte[] signer(PackageInfo info){
        Signature[] s=Build.VERSION.SDK_INT>=28&&info.signingInfo!=null?info.signingInfo.getApkContentsSigners():info.signatures;
        return s!=null&&s.length==1?s[0].toByteArray():null;
    }
    static boolean alerts(Context c){
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        NotificationChannel channel=nm.getNotificationChannel(CHANNEL);
        return nm.areNotificationsEnabled()&&(channel==null||channel.getImportance()!=NotificationManager.IMPORTANCE_NONE);
    }
    static String status(Context c){
        SharedPreferences prefs=prefs(c);
        return Game.json(Game.map("enabled",!folder(c).isEmpty(),"notify",alerts(c),
            "message",prefs.getString("result",""),"file",prefs.getString("file",""),
            "available",prefs.getLong("version",0)>installedVersion(c)));
    }
    static long installedVersion(Context c){
        try{return code(c.getPackageManager().getPackageInfo(c.getPackageName(),0));}
        catch(Exception ignored){return Long.MAX_VALUE;}
    }
    private static PackageInfo inspect(Context c,Uri uri,int flags) throws IOException{
        File tmp=File.createTempFile("candidate-",".apk",c.getCacheDir());
        try{
            try(InputStream input=c.getContentResolver().openInputStream(uri);OutputStream output=new FileOutputStream(tmp)){
                if(input==null)return null;
                byte[] buffer=new byte[32768];long total=0;int n;
                while((n=input.read(buffer))>=0){
                    total+=n;
                    if(total>VersionRule.MAX_BYTES||Thread.currentThread().isInterrupted())return null;
                    output.write(buffer,0,n);
                }
            }
            return c.getPackageManager().getPackageArchiveInfo(tmp.getAbsolutePath(),flags);
        }finally{tmp.delete();}
    }
    static synchronized void scan(Context c){
        String saved=folder(c);
        if(saved.isEmpty())return;
        SharedPreferences prefs=prefs(c);
        String file="",result="No newer matching APK found in your folder.";
        long version=0;
        try{
            int flags=Build.VERSION.SDK_INT>=28?PackageManager.GET_SIGNING_CERTIFICATES:PackageManager.GET_SIGNATURES;
            PackageInfo own=c.getPackageManager().getPackageInfo(c.getPackageName(),flags);
            Uri tree=Uri.parse(saved);
            Uri kids=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getTreeDocumentId(tree));
            String[] projection={"document_id","_display_name","_size"};
            try(Cursor cursor=c.getContentResolver().query(kids,projection,null,null,null)){
                if(cursor==null)throw new IOException();
                int count=0;
                while(cursor.moveToNext()){
                    if(Thread.currentThread().isInterrupted()||!saved.equals(folder(c)))return;
                    String name=cursor.getString(1);
                    if(!VersionRule.candidate(name,cursor.isNull(2)?-1:cursor.getLong(2)))continue;
                    if(++count>32){result="Keep 32 or fewer APKs in the update folder.";break;}
                    Uri doc=DocumentsContract.buildDocumentUriUsingTree(tree,cursor.getString(0));
                    try{
                        PackageInfo apk=inspect(c,doc,flags);
                        if(apk!=null&&VersionRule.newer(own.packageName,apk.packageName,Math.max(code(own),version),code(apk),signer(own),signer(apk))){
                            file=name;version=code(apk);
                        }
                    }catch(IOException|RuntimeException ignored){result="Some files could not be read. Check the folder and try again.";}
                }
            }
        }catch(Exception e){result="Cannot read the update folder. Choose it again.";}
        if(!saved.equals(folder(c)))return;
        if(version>0)result="A newer APK is in your folder. Open it in My Files and choose Update.";
        prefs.edit().putLong("version",version).putString("result",result).putString("file",file).apply();
        NotificationManager nm=c.getSystemService(NotificationManager.class);
        if(version==0){nm.cancel(NOTICE);return;}
        if(version<=prefs.getLong("notified",0)||!alerts(c))return;
        try{
            nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Local APK updates",NotificationManager.IMPORTANCE_DEFAULT));
            Intent open=new Intent(c,MainActivity.class).setAction("za.co.docheng.apologiasancta.local.UPDATE_INFO");
            PendingIntent tap=PendingIntent.getActivity(c,NOTICE,open,PendingIntent.FLAG_IMMUTABLE|PendingIntent.FLAG_UPDATE_CURRENT);
            Notification n=new Notification.Builder(c,CHANNEL).setSmallIcon(android.R.drawable.stat_sys_download_done)
                .setContentTitle(TITLE+" update available").setContentText(file).setContentIntent(tap).setAutoCancel(true).build();
            nm.notify(NOTICE,n);
            prefs.edit().putLong("notified",version).apply();
        }catch(SecurityException ignored){}
    }
}
