package za.co.docheng.apologiasancta.local;

import android.app.Activity;
import android.content.*;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.media.*;
import android.net.Uri;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.ByteArrayInputStream;
import java.util.*;

/** Private playback window. No external page ever receives the study WebView's bridge. */
public final class WatchActivity extends Activity implements SurfaceHolder.Callback {
    private static final int BG=0xff08132a,FG=0xfff6f8ff,ACCENT=0xff82efff;
    private final Handler handler=new Handler(Looper.getMainLooper());
    private SharedPreferences prefs;
    private String key,source,title;
    private MediaLink link;
    private WebView frame;
    private LinearLayout root;
    private FrameLayout stage;
    private TextView status,time;
    private SeekBar bar;
    private Button toggle;
    private SurfaceView screen;
    private SurfaceHolder display;
    private MediaPlayer player;
    private AudioManager audio;
    private AudioFocusRequest focus;
    private int width,height,duration,resume;
    private boolean ready,active,ended,dragging,playWhenReady=true,focused;
    private int dp(int n){return Math.round(getResources().getDisplayMetrics().density*n);}
    private TextView label(String text,int size,int color){
        TextView t=new TextView(this);t.setText(text);t.setTextColor(color);t.setTextSize(size);
        t.setPadding(dp(10),dp(4),dp(10),dp(4));t.setGravity(Gravity.CENTER);return t;
    }
    private Button button(String s,View.OnClickListener listener){
        Button b=new Button(this);b.setText(s);b.setTextSize(14);b.setTextColor(ACCENT);
        b.setAllCaps(false);b.setMinWidth(dp(54));b.setMinimumWidth(dp(54));b.setMinHeight(dp(48));
        b.setBackgroundColor(BG);b.setPadding(dp(10),0,dp(10),0);b.setOnClickListener(listener);return b;
    }
    private LinearLayout row(){
        LinearLayout r=new LinearLayout(this);r.setGravity(Gravity.CENTER);
        root.addView(r,new LinearLayout.LayoutParams(-1,-2));return r;
    }
    @Override protected void onCreate(Bundle bundle){
        super.onCreate(bundle);
        Intent args=getIntent();
        String id=args.getStringExtra("id");title=args.getStringExtra("title");source=args.getStringExtra("source");
        prefs=getSharedPreferences("watch_v1",MODE_PRIVATE);key="time/"+id;
        link=MediaLink.parse(source);
        if(!MediaLink.item(id)||title==null||(!MediaLink.token(source)&&!MediaLink.bundled(source)&&link==null)){
            finish();return;
        }
        resume=args.getIntExtra("start",-1);
        if(resume<0)resume=prefs.getInt(key,0);
        root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(BG);
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v,w)->{
                android.graphics.Insets bars=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);root.requestApplyInsets();
        LinearLayout head=row();head.addView(button("‹ Back",v->finish()));
        TextView cap=label(link!=null&&link.embed!=null?link.provider:title,14,FG);
        cap.setSingleLine();cap.setEllipsize(android.text.TextUtils.TruncateAt.END);
        head.addView(cap,new LinearLayout.LayoutParams(0,-2,1));
        if(link!=null&&link.embed!=null)head.addView(button("Open original",v->openOriginal()));
        stage=new FrameLayout(this);stage.setBackgroundColor(Color.BLACK);
        root.addView(stage,new LinearLayout.LayoutParams(-1,0,1));
        status=label("Loading…",16,FG);
        stage.addView(status,new FrameLayout.LayoutParams(-1,-2,Gravity.CENTER));
        if(link!=null&&link.embed!=null)embed();else localPlayer();
    }
    private void openOriginal(){
        try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(link.url)).addCategory(Intent.CATEGORY_BROWSABLE));}
        catch(ActivityNotFoundException e){Toast.makeText(this,"No app can open this link.",Toast.LENGTH_LONG).show();}
    }
    @SuppressWarnings("deprecation") private void embed(){
        if(link.embed.isEmpty()){openOriginal();finish();return;}
        frame=new WebView(this);frame.setBackgroundColor(Color.BLACK);
        WebSettings s=frame.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setAllowFileAccessFromFileURLs(false);
        s.setAllowUniversalAccessFromFileURLs(false);s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(true);
        s.setMediaPlaybackRequiresUserGesture(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(frame,false);
        frame.setWebChromeClient(new WebChromeClient());
        frame.setWebViewClient(new WebViewClient(){
            private boolean allowed(Uri u){
                return "https".equals(u.getScheme())&&u.getHost()!=null&&u.getUserInfo()==null
                    &&!"appassets.androidplatform.net".equalsIgnoreCase(u.getHost());
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest r){
                Uri u=r.getUrl();if(!allowed(u))return true;
                if(!r.isForMainFrame())return false;
                Uri expected=Uri.parse(link.embed);
                if(expected.getAuthority().equals(u.getAuthority())&&expected.getPath().equals(u.getPath()))return false;
                if(r.hasGesture()&&expected.getAuthority().equals(u.getAuthority()))openOriginal();
                return true;
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                if(allowed(r.getUrl()))return null;
                return new WebResourceResponse("text/plain","utf-8",403,"Blocked",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                if(r.isForMainFrame()){v.setVisibility(View.GONE);status.setText("Couldn’t load this player. Check your connection or tap Open original.");}
            }
        });
        stage.addView(frame,new FrameLayout.LayoutParams(-1,-1));
        root.addView(label("If playback is restricted, tap Open original.",12,FG));
        frame.loadUrl(link.embed,Collections.singletonMap("Referer","https://"+getPackageName()+"/"));
    }
    private void localPlayer(){
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        audio=(AudioManager)getSystemService(AUDIO_SERVICE);
        AudioAttributes attributes=new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build();
        focus=new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setAudioAttributes(attributes)
                .setOnAudioFocusChangeListener(change->{if(change<0)pause();},handler).build();
        screen=new SurfaceView(this);screen.getHolder().addCallback(this);
        stage.addView(screen,new FrameLayout.LayoutParams(1,1,Gravity.CENTER));
        stage.addOnLayoutChangeListener((v,l,t,r,b,ol,ot,or,ob)->fit());
        LinearLayout track=row();time=label("0:00",12,FG);
        bar=new SeekBar(this);bar.setContentDescription("Playback position");bar.setEnabled(false);
        track.addView(bar,new LinearLayout.LayoutParams(0,dp(44),1));track.addView(time);
        bar.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onStartTrackingTouch(SeekBar b){dragging=true;}
            public void onProgressChanged(SeekBar b,int n,boolean user){if(user)time.setText(clock(n)+" / "+clock(duration));}
            public void onStopTrackingTouch(SeekBar b){dragging=false;seek(b.getProgress());}
        });
        LinearLayout controls=row();
        controls.addView(button("−10 s",v->seek(bar.getProgress()-10000)));
        toggle=button("Play",v->{if(ready&&player.isPlaying())pause();else play();});toggle.setEnabled(false);
        controls.addView(toggle);controls.addView(button("+10 s",v->seek(bar.getProgress()+10000)));
        MediaPlayer mp=player=new MediaPlayer();
        mp.setAudioAttributes(attributes);
        mp.setOnVideoSizeChangedListener((p,w,h)->{width=w;height=h;fit();});
        mp.setOnPreparedListener(p->{
            if(player!=p)return;
            duration=Math.max(0,p.getDuration());bar.setMax(duration);bar.setEnabled(duration>0);
            ready=true;toggle.setEnabled(true);width=p.getVideoWidth();height=p.getVideoHeight();fit();
            if(resume>0&&resume<duration)seek(resume);
            if(playWhenReady&&active&&(width==0||display!=null))play();
            tick.run();
        });
        mp.setOnCompletionListener(p->{if(ready){ended=true;pause();bar.setProgress(duration);}});
        mp.setOnErrorListener((p,a,b)->{failed();return true;});
        try{
            if(MediaLink.bundled(source)){
                int res=getResources().getIdentifier(source.substring(5),"raw",getPackageName());
                try(AssetFileDescriptor fd=getResources().openRawResourceFd(res)){
                    mp.setDataSource(fd.getFileDescriptor(),fd.getStartOffset(),fd.getLength());
                }
            }else if(MediaLink.token(source)){
                String file=prefs.getString(source,"");
                if(!file.startsWith("content://")){failed();return;}
                mp.setDataSource(this,Uri.parse(file));
            }else mp.setDataSource(link.url);
            mp.prepareAsync();
        }catch(Exception e){failed();}
    }
    private void fit(){
        if(!ready)return;
        if(width<=0||height<=0){status.setText("♫\n\n"+title);return;}
        int w=stage.getWidth(),h=stage.getHeight();if(w<=0||h<=0)return;
        status.setText("");float ratio=Math.min((float)w/width,(float)h/height);
        screen.setLayoutParams(new FrameLayout.LayoutParams(Math.round(width*ratio),Math.round(height*ratio),Gravity.CENTER));
    }
    private void failed(){
        ready=false;handler.removeCallbacks(tick);releaseFocus();stage.setKeepScreenOn(false);
        if(player!=null){player.release();player=null;}
        screen.setVisibility(View.GONE);toggle.setEnabled(false);bar.setEnabled(false);
        status.setText(link==null?"Cannot read this file. Check that it’s still available and add it again.":"Cannot play this stream. Check your connection and that the link points directly to a supported media file.");
    }
    @Override public void surfaceCreated(SurfaceHolder h){
        display=h;
        if(player!=null){player.setDisplay(h);if(active&&ready&&playWhenReady)play();}
    }
    @Override public void surfaceChanged(SurfaceHolder h,int fmt,int w,int height){}
    @Override public void surfaceDestroyed(SurfaceHolder h){display=null;if(player!=null)player.setDisplay(null);}
    private void seek(int ms){
        if(!ready||duration<=0)return;
        ms=Math.max(0,Math.min(ms,duration-1));ended=false;
        player.seekTo(ms,MediaPlayer.SEEK_CLOSEST);bar.setProgress(ms);if(!player.isPlaying())toggle.setText("Play");
    }
    private void play(){
        if(!active||!ready)return;
        if(audio.requestAudioFocus(focus)!=AudioManager.AUDIOFOCUS_REQUEST_GRANTED){
            Toast.makeText(this,"Audio is in use. Tap Play to retry.",Toast.LENGTH_SHORT).show();return;
        }
        focused=true;playWhenReady=false;
        if(ended)seek(0);
        player.start();stage.setKeepScreenOn(true);toggle.setText("Pause");
    }
    private void releaseFocus(){if(focused){focused=false;audio.abandonAudioFocusRequest(focus);}}
    private void pause(){
        playWhenReady=false;
        if(ready){
            if(player.isPlaying())player.pause();
            stage.setKeepScreenOn(false);toggle.setText(ended?"Replay":"Play");
            int ms=player.getCurrentPosition();
            prefs.edit().putInt(key,ended||ms<1000||ms+700>=duration?0:ms).apply();
        }
        releaseFocus();
    }
    private static String clock(int n){return String.format(Locale.ROOT,"%d:%02d",n/60000,n/1000%60);}
    private final Runnable tick=new Runnable(){public void run(){
        if(!ready||!active)return;
        if(!dragging){
            int ms=ended?duration:Math.max(0,player.getCurrentPosition());
            bar.setProgress(ms);time.setText(clock(ms)+" / "+clock(duration));
        }
        handler.removeCallbacks(this);handler.postDelayed(this,350);
    }};
    @Override protected void onResume(){
        super.onResume();active=true;
        if(frame!=null)frame.onResume();
        if(ready){if(playWhenReady&&(width==0||display!=null))play();tick.run();}
    }
    @Override protected void onPause(){
        active=false;handler.removeCallbacks(tick);pause();
        if(frame!=null)frame.onPause();super.onPause();
    }
    @Override protected void onStop(){
        if(frame!=null){stage.removeView(frame);frame.stopLoading();frame.destroy();frame=null;finish();}
        super.onStop();
    }
    @Override protected void onDestroy(){
        ready=false;handler.removeCallbacksAndMessages(null);releaseFocus();
        if(player!=null){player.release();player=null;}
        if(frame!=null){stage.removeView(frame);frame.destroy();frame=null;}
        super.onDestroy();
    }
}
