package za.co.docheng.apologiasancta.local;
import android.app.job.*;
import android.os.*;

public final class UpdatesJob extends JobService {
    private Thread worker;
    @Override public boolean onStartJob(JobParameters job) {
        worker=new Thread(()->{
            try{Updates.scan(getApplicationContext());}
            finally{
                final Thread me=Thread.currentThread();
                new Handler(Looper.getMainLooper()).post(()->{if(worker==me){worker=null;jobFinished(job,false);}});
            }
        },"APK folder check");
        worker.start();
        return true;
    }
    @Override public boolean onStopJob(JobParameters job) {
        if(worker!=null)worker.interrupt();
        worker=null;return false;
    }
}
