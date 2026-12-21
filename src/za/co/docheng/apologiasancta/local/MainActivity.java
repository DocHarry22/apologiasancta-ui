package za.co.docheng.apologiasancta.local;

import android.app.Activity;
import android.content.*;
import android.net.*;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.InetAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import org.json.JSONArray;
import static za.co.docheng.apologiasancta.local.Game.*;

/** An app-private asset origin. Only explicit external reading links leave this activity. */
public final class MainActivity extends Activity {
    private static final String HOST="appassets.androidplatform.net";
    private static final String START="https://"+HOST+"/index.html";
    private static final String CSP="default-src 'none'; script-src 'self'; img-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self'; frame-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'; connect-src 'none'";
    private static final int PICK=30,SAVE=31,TREE=32,PERMISSION=33, MEDIA=34, PLAYER=35;
    private volatile String pendingToken;
    private volatile Uri pendingUri;
    private SharedPreferences recovery;
    private OnlineUpdates online;
    private boolean showUpdates;
    private boolean pageReady;
    private boolean ime;
    private long checkedAt=-60000L;
    private final ExecutorService watcher=Executors.newSingleThreadExecutor();
    private final Map<Integer,byte[]> films=new HashMap<>();
    private WebView web;
    private final ExecutorService local=Executors.newSingleThreadExecutor();
    private final ExecutorService outgoing=Executors.newFixedThreadPool(2);
    private Game game;
    private Lan lan;
    private final Set<String> assets=new HashSet<>();
    private String backup;
    private ValueCallback<Uri[]> chooser;
    private volatile boolean stopped;

    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        online=new OnlineUpdates(this,this::refreshOnline);
        recovery=getSharedPreferences("study_recovery",MODE_PRIVATE);
        final SharedPreferences db=getSharedPreferences(Progress.FILE,MODE_PRIVATE);
        game=new Game(new Progress(new Progress.Store(){
            public int get(String key){return db.getInt(key,0);}
            public boolean putBoth(int n){return db.edit().putInt(Progress.ORIGINAL,n).putInt(Progress.PEAK,n).commit();}
        }),SystemClock::elapsedRealtime);
        showUpdates=isNotice(getIntent());
        lan=new Lan(game);
        try{
            for(String name:getAssets().list(""))if(name.matches("[a-zA-Z0-9_.-]+\\.(html|css|js|webp|png|svg)"))assets.add(name);
            for(String name:getAssets().list("fonts"))if(name.endsWith(".woff"))assets.add("fonts/"+name);
        }catch(IOException e){error("Could not read app files.");return;}
        FrameLayout container=new FrameLayout(this);
        container.setBackgroundColor(0xff062622);
        web=new WebView(this);
        web.setBackgroundColor(0xff062622);
        container.addView(web,new FrameLayout.LayoutParams(-1,-1));
        if(Build.VERSION.SDK_INT>=30){
            getWindow().setDecorFitsSystemWindows(false);
            container.setOnApplyWindowInsetsListener((v,w)->{
                android.graphics.Insets bars=w.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(bars.left,bars.top,bars.right,bars.bottom);
                boolean open=w.isVisible(WindowInsets.Type.ime());
                if(ime!=open){ime=open;web.post(()->keyboard());}
                return WindowInsets.CONSUMED;
            });
        }
        else{
            container.getViewTreeObserver().addOnGlobalLayoutListener(()->{
                int screen=container.getRootView().getHeight();
                boolean open=screen>0&&screen-container.getHeight()>screen/4;
                if(ime!=open){ime=open;keyboard();}
            });
        }
        setContentView(container);
        container.requestApplyInsets();
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setDomStorageEnabled(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        if(Build.VERSION.SDK_INT>=33)settings.setAlgorithmicDarkeningAllowed(false);
        WebView.setWebContentsDebuggingEnabled(false);
        web.setWebViewClient(new WebViewClient(){
            @Override public void onPageStarted(WebView v,String url,android.graphics.Bitmap icon){pageReady=false;}
            @Override public void onPageFinished(WebView v,String url){
                if(!own(Uri.parse(url)))return;
                pageReady=true;keyboard();refreshUpdates();
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view,WebResourceRequest request){
                Uri u=request.getUrl();
                if(!own(u)||!"GET".equals(request.getMethod()))return missing();
                String p=u.getPath();String file=p==null||p.length()<2?"index.html":p.substring(1);
                if(file.matches("film/(peter|grace|john|saints|firstborn|cross|christmas|nicaea)[.]mp4")){
                    try{
                        int id=getResources().getIdentifier(file.substring(5,file.length()-4),"raw",getPackageName());
                        byte[] data;
                        synchronized(films){
                            data=films.get(id);
                            if(data==null){
                                try(InputStream in=getResources().openRawResource(id); ByteArrayOutputStream out=new ByteArrayOutputStream()){
                                    byte[] buf=new byte[16384];int n;
                                    while((n=in.read(buf))!=-1)out.write(buf,0,n);
                                    data=out.toByteArray();if(films.size()>=2)films.clear();films.put(id,data);
                                }
                            }
                        }
                        String range=null;
                        for(Map.Entry<String,String> entry:request.getRequestHeaders().entrySet())
                            if("Range".equalsIgnoreCase(entry.getKey()))range=entry.getValue();
                        int[] bounds=MediaLink.range(range,data.length);
                        if(bounds==null)return missing();
                        int start=bounds[0],end=bounds[1],len=end-start+1;
                        Map<String,String> h=new HashMap<>();
                        h.put("Accept-Ranges","bytes");h.put("Content-Length",""+len);
                        if(range!=null)h.put("Content-Range","bytes "+start+"-"+end+"/"+data.length);
                        return new WebResourceResponse("video/mp4",null,range==null?200:206,range==null?"OK":"Partial Content",h,new ByteArrayInputStream(data,start,len));
                    }catch(Exception ex){return missing();}
                }
                if(!assets.contains(file))return missing();
                String mime=file.endsWith(".js")?"text/javascript":file.endsWith(".css")?"text/css":file.endsWith(".svg")?"image/svg+xml":
                       file.endsWith(".webp")?"image/webp":file.endsWith(".png")?"image/png":file.endsWith(".woff")?"font/woff":"text/html";
                Map<String,String> headers=new HashMap<>();
                headers.put("Content-Security-Policy",CSP);headers.put("X-Content-Type-Options","nosniff");
                headers.put("Cache-Control","no-store");headers.put("Referrer-Policy","no-referrer");
                try{return new WebResourceResponse(mime,mime.startsWith("text/")?"UTF-8":null,200,"OK",headers,getAssets().open(file));}
                catch(IOException e){return missing();}
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest r){
                Uri u=r.getUrl();
                if(own(u))return !"/index.html".equals(u.getPath());
                if(r.isForMainFrame()&&r.hasGesture()&&"https".equals(u.getScheme())&&u.getHost()!=null){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,u).addCategory(Intent.CATEGORY_BROWSABLE));}
                    catch(ActivityNotFoundException e){message("No reader for external links.");}
                }
                return true;
            }
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
                if(r.isForMainFrame())error("The study screen could not load. Reopen the app or update Android System WebView.");
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView w,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(chooser!=null)chooser.onReceiveValue(null);
                chooser=cb;
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),PICK);}
                catch(ActivityNotFoundException e){cb.onReceiveValue(null);chooser=null;message("No file picker available.");}
                return true;
            }
        });
        web.addJavascriptInterface(new Bridge(),"Sancta");
        if(Build.VERSION.SDK_INT>=33){
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT,this::back);
        }
        web.loadUrl(START+"#home");
    }
    private static boolean own(Uri uri){return "https".equals(uri.getScheme())&&HOST.equals(uri.getAuthority());}
    private static WebResourceResponse missing(){
        return new WebResourceResponse("text/plain","UTF-8",404,"Missing",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
    }
    private void error(String text){TextView t=new TextView(this);t.setTextColor(0xffffffff);t.setPadding(44,88,44,44);t.setText(text);setContentView(t);}
    private void message(String text){runOnUiThread(()->{if(!stopped)Toast.makeText(this,text,Toast.LENGTH_LONG).show();});}
    // API 26–32 fallback. API 33+ registers the platform gesture dispatcher above.
    @android.annotation.SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed(){back();}
    private void back(){
        if(web==null){finish();return;}
        web.evaluateJavascript("window.appBack ? window.appBack() : false",value->{
            if(!"true".equals(value)){
                if(web.canGoBack())web.goBack();
                else moveTaskToBack(true);
            }
        });
    }
    private Network wifi()throws IOException{
        ConnectivityManager c=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
        for(Network n:c.getAllNetworks()){
            NetworkCapabilities caps=c.getNetworkCapabilities(n);
            if(caps!=null&&caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI)&&caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_NOT_VPN))return n;
        }
        throw new IOException("Join the same private Wi-Fi as the other players.");
    }
    private InetAddress localAddress(Network n)throws IOException{
        ConnectivityManager c=(ConnectivityManager)getSystemService(CONNECTIVITY_SERVICE);
        LinkProperties lp=c.getLinkProperties(n);
        if(lp!=null)for(LinkAddress addr:lp.getLinkAddresses())if(Lan.privateAddress(addr.getAddress()))return addr.getAddress();
        throw new IOException("A private Wi-Fi IPv4 address is required.");
    }
    private void reply(int id,String result){
        runOnUiThread(()->{if(!stopped)web.evaluateJavascript("window.sanctaReply&&window.sanctaReply("+id+","+Game.json(result)+")",null);});
    }
    private void dispatch(int id,String raw,String remote){
        try{
            if(stopped)return;
            JSONArray arr=new JSONArray(raw);
            if(arr.length()!=SIZE)throw new IllegalArgumentException();
            String[] fields=new String[SIZE];
            for(int i=0;i<SIZE;i++){
                fields[i]=arr.getString(i);if(fields[i].length()>128)throw new IllegalArgumentException();
            }
            if(!remote.isEmpty()){
                need(Arrays.asList("join","state","leave","answer").contains(fields[ACTION]),"Invalid guest action.");
                InetAddress dest=Lan.parse(remote);
                Network wifi=wifi();
                if(dest.equals(localAddress(wifi)))throw new IOException("Enter the address on the other phone.");
                fields[LEVEL]=String.valueOf(game.ledger.read());
                String result=Lan.request(wifi.getSocketFactory().createSocket(),dest,Lan.PORT,fields);
                reply(id,result);
            }else{
                if("create".equals(fields[ACTION]))lan.listen(localAddress(wifi()));
                Map<String,Object> data=game.run(fields,false);
                if(!game.hasRooms())lan.stop();
                reply(id,Game.json(data));
            }
        }catch(IOException|SecurityException e){
            reply(id,Game.json(map("error","Check the host address and connect both phones to the same private Wi-Fi.","disconnected",true)));
        }catch(Exception e){reply(id,Game.json(map("error","Could not complete this action. Please try again.")));}
    }
    private boolean isNotice(Intent intent){
        return intent!=null&&"za.co.docheng.apologiasancta.local.UPDATE_INFO".equals(intent.getAction());
    }
    @Override protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);setIntent(intent);showUpdates=isNotice(intent);refreshUpdates();
    }
    private void keyboard(){
        if(pageReady&&!stopped)web.evaluateJavascript("window.sanctaKeyboard&&window.sanctaKeyboard("+ime+")",null);
    }
    private void refreshOnline(){
        if(!stopped&&pageReady)web.evaluateJavascript("window.onlineChanged&&window.onlineChanged()",null);
    }
    private void refreshUpdates(){
        if(stopped||!pageReady)return;
        web.evaluateJavascript("window.inboxChanged&&window.inboxChanged("+showUpdates+")",null);
        showUpdates=false;
    }
    private void scanUpdates(boolean manual){
        if(stopped||Updates.folder(this).isEmpty())return;
        long now=SystemClock.elapsedRealtime();
        if(!manual&&now-checkedAt<60000)return;
        checkedAt=now;
        watcher.execute(()->{Updates.scan(getApplicationContext());runOnUiThread(this::refreshUpdates);});
    }
    @Override protected void onResume(){
        super.onResume();
        online.visible(true);
        if(web!=null){
            web.onResume();
            if(!Updates.folder(this).isEmpty()){
                try{Updates.schedule(this);}catch(RuntimeException ignored){}
                scanUpdates(false);
            }
            refreshUpdates();
        }
    }
    @Override protected void onPause(){
        online.visible(false);
        if(web!=null)web.onPause();
        super.onPause();
    }
    @Override public void onRequestPermissionsResult(int id,String[] permissions,int[] results){
        super.onRequestPermissionsResult(id,permissions,results);
        if(id==PERMISSION){scanUpdates(true);refreshUpdates();}
    }
    private SharedPreferences watchPrefs(){return getSharedPreferences("watch_v1",MODE_PRIVATE);}
    private void mediaChosen(Uri uri){
        if(uri==null||!pageReady)return;
        try{
            String type=getContentResolver().getType(uri);
            if(type==null||!(type.startsWith("audio/")||type.startsWith("video/"))){
                message("Choose an audio or video file.");return;
            }
            String name=type.startsWith("audio/")?"Podcast":"Clip";
            try(android.database.Cursor c=getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){
                if(c!=null&&c.moveToFirst()&&!c.isNull(0))name=c.getString(0);
            }catch(RuntimeException ignored){}
            pendingUri=uri;
            pendingToken="device:"+UUID.randomUUID();
            web.evaluateJavascript("window.mediaPicked("+json(map("source",pendingToken,"name",name.substring(0,Math.min(100,name.length())),"audio",type.startsWith("audio/")))+")",null);
        }catch(RuntimeException ex){message("This file cannot be opened. Try another.");}
    }
    public final class Bridge{
        @JavascriptInterface public String describeMedia(String value){
            MediaLink m=MediaLink.parse(value);
            if(m==null)return "";
            return json(map("source",m.url,"provider",m.provider,"audio",m.audio,"external","".equals(m.embed),"online",m.embed!=null));
        }
        @JavascriptInterface public void pickMedia(){
            runOnUiThread(()->{
                try{
                    Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*").putExtra(Intent.EXTRA_MIME_TYPES,new String[]{"video/*","audio/*"})
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION);
                    startActivityForResult(pick,MEDIA);
                }catch(ActivityNotFoundException ex){message("File picker unavailable.");}
            });
        }
        @JavascriptInterface public boolean linkMedia(String token){
            if(!MediaLink.token(token)||!token.equals(pendingToken))return false;
            Uri u=pendingUri;
            if(u==null)return false;
            try{
                getContentResolver().takePersistableUriPermission(u,Intent.FLAG_GRANT_READ_URI_PERMISSION);
                if(!watchPrefs().edit().putString(token,u.toString()).commit())return false;
                pendingToken=null;pendingUri=null;return true;
            }catch(RuntimeException ex){return false;}
        }
        @JavascriptInterface public void forgetMedia(String source,String id){
            if(!MediaLink.item(id))return;
            SharedPreferences pref=watchPrefs();
            pref.edit().remove("time/"+id).apply();
            if(!MediaLink.token(source))return;
            String uri=pref.getString(source,null);
            pref.edit().remove(source).apply();
            if(uri!=null&&!pref.getAll().containsValue(uri)){
                try{getContentResolver().releasePersistableUriPermission(Uri.parse(uri),Intent.FLAG_GRANT_READ_URI_PERMISSION);}
                catch(RuntimeException ignored){}
            }
        }
        @JavascriptInterface public int mediaPosition(String id){
            return MediaLink.item(id)?watchPrefs().getInt("time/"+id,0):0;
        }
        @JavascriptInterface public void playMedia(String source,String id,String title,int startMs){
            if(!MediaLink.item(id)||source==null||title==null||title.length()>120)return;
            MediaLink m=MediaLink.parse(source);
            if(m==null&&!MediaLink.bundled(source)&&!MediaLink.token(source))return;
            runOnUiThread(()->{
                if(stopped||isFinishing())return;
                if(m!=null&&"".equals(m.embed)){
                    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(m.url)).addCategory(Intent.CATEGORY_BROWSABLE));}
                    catch(ActivityNotFoundException e){message("No app can open that link.");}
                    return;
                }
                Intent i=new Intent(MainActivity.this,WatchActivity.class).putExtra("source",source).putExtra("title",title)
                        .putExtra("id",id).putExtra("start",startMs);
                startActivityForResult(i,PLAYER);
            });
        }

        @JavascriptInterface public boolean restoreLessons(int count){
            synchronized(game){return ((Progress)game.ledger).restore(count);}
        }
        @JavascriptInterface public int passedCount(){return game.ledger.read();}
        @JavascriptInterface public String savedStudy(boolean original){
            return recovery.getString(original?"initial":"latest","");
        }
        @JavascriptInterface public boolean rememberStudy(String data,boolean initial){
            if(data==null||data.length()<2||data.length()>500000||stopped)return false;
            try{
                org.json.JSONObject obj=new org.json.JSONObject(data);
                if(obj.optInt("format")!=1||!obj.has("notes")||!obj.has("scores")||!obj.has("saved"))return false;
                SharedPreferences.Editor edit=recovery.edit().putString("latest",data);
                if(initial&&!recovery.contains("initial"))edit.putString("initial",data);
                edit.apply();return true;
            }catch(Exception e){return false;}
        }
        @JavascriptInterface public String onlineStatus(){return online.status();}
        @JavascriptInterface public String updateStatus(){return Updates.status(MainActivity.this);}
        @JavascriptInterface public void updateAction(String action){
            runOnUiThread(()->{
                if(stopped)return;
                try{
                    if(action!=null&&action.startsWith("online-")){online.action(action.substring(7));}
                    else if("folder".equals(action)){
                        startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION),TREE);
                    }else if("off".equals(action)){
                        Updates.choose(MainActivity.this,null);refreshUpdates();
                    }else if("check".equals(action)){scanUpdates(true);}
                    else if("notify".equals(action)){
                        if(Build.VERSION.SDK_INT>=33&&checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
                            requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                        }else startActivity(new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                            .putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName()));
                    }
                }catch(RuntimeException e){message("Could not open the Android setting.");}
            });
        }
        @JavascriptInterface public boolean reducedMotion(){return !android.animation.ValueAnimator.areAnimatorsEnabled();}

        @JavascriptInterface public void request(int id,String raw,String remote){
            if(stopped||raw==null||raw.length()>4096||remote==null||remote.length()>15)return;
            (remote.isEmpty()?local:outgoing).execute(()->dispatch(id,raw,remote));
        }
        @JavascriptInterface public void saveBackup(String text){
            if(text==null||text.length()>500000)return;
            runOnUiThread(()->{
                if(stopped||backup!=null)return;
                backup=text;
                try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("application/json").putExtra(Intent.EXTRA_TITLE,"Apologia-progress.json"),SAVE);}
                catch(ActivityNotFoundException e){backup=null;message("No file picker available.");}
            });
        }
        @JavascriptInterface public void copy(String text){
            if(text==null||text.length()>12000)return;
            runOnUiThread(()->((ClipboardManager)getSystemService(CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Apologia Sancta",text)));
        }
    }
    @Override protected void onActivityResult(int req,int result,Intent intent){
        super.onActivityResult(req,result,intent);
        if(online.result(req,result))return;
        Uri target=result==RESULT_OK&&intent!=null?intent.getData():null;
        if(target!=null&&!"content".equals(target.getScheme()))target=null;
        if(req==MEDIA){mediaChosen(target);return;}
        if(req==PLAYER){
            if(pageReady)web.evaluateJavascript("window.watchReturned && window.watchReturned()",null);
            return;
        }
        if(req==TREE&&target!=null){
            try{
                Updates.choose(this,target);scanUpdates(true);refreshUpdates();
                if(Build.VERSION.SDK_INT>=33&&!Updates.alerts(this)){
                    requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS},PERMISSION);
                }
            }catch(RuntimeException e){message("Choose a readable subfolder for APKs.");}
            return;
        }
        if(req==PICK&&chooser!=null){
            chooser.onReceiveValue(target==null?null:new Uri[]{target});chooser=null;
        }
        if(req==SAVE){
            final String payload=backup;backup=null;
            if(target==null||payload==null)return;
            final Uri uri=target;
            local.execute(()->{
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException();
                    out.write(payload.getBytes(StandardCharsets.UTF_8));out.flush();message("Backup saved.");
                }catch(Exception e){message("Could not save backup.");}
            });
        }
    }
    @Override protected void onDestroy(){
        stopped=true;online.stop();watcher.shutdownNow();lan.close();local.shutdownNow();outgoing.shutdownNow();
        if(chooser!=null)chooser.onReceiveValue(null);
        if(web!=null){web.removeJavascriptInterface("Sancta");web.stopLoading();web.destroy();}
        super.onDestroy();
    }
}
