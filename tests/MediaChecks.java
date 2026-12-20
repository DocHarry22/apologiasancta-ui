package za.co.docheng.apologiasancta.local;
public class MediaChecks {
 static void check(boolean ok){if(!ok)throw new AssertionError();}
 static MediaLink url(String s){MediaLink m=MediaLink.parse(s);if(m==null)throw new AssertionError(s);return m;}
 public static void main(String[] args){
  check(MediaLink.range("bytes=4-6",8)[1]==6&&MediaLink.range("bytes=8-",8)==null);
  check(MediaLink.range("bytes=2-",8)[1]==7&&MediaLink.range("bad",4)==null);
  for(String name:Bank.TOPICS)check(MediaLink.bundled("film:"+name)&&MediaLink.item(name));
  String id="AbC_def-123";
  for(String source:new String[]{"www.youtube.com/shorts/"+id+"?si=xyz","youtu.be/"+id+"?foo=z","m.youtube.com/watch?x=a&v="+id+"&list=123","www.youtube.com/embed/"+id,"www.youtube.com/live/"+id}){
    MediaLink m=url("https://"+source);check(m.embed.equals("https://www.youtube.com/embed/"+id+"?playsinline=1&autoplay=0"));check(!m.url.contains("si="));
  }
  check(url("https://youtube.com/watch?v="+id+"&t=35s").embed.endsWith("&start=35"));
  check(url("https://www.instagram.com/reel/Ab12_X-7/?igsh=test").embed.equals("https://www.instagram.com/reel/Ab12_X-7/embed/"));
  check(url("https://www.tiktok.com/@presenter/video/7411231231231231231?source=test").embed.equals("https://www.tiktok.com/player/v1/7411231231231231231?autoplay=0"));
  for(String link:new String[]{"vm.tiktok.com/AbCd12/","vt.tiktok.com/Xyz123/","www.tiktok.com/t/Xa321/"}){
   check(url("https://"+link).embed.isEmpty());
  }
  for(String ext:new String[]{"MP4","webm","mp3","M4A"}){
   String u="https://media.example.org:8443/folder/clip%20name."+ext+"?sig=456&exp=45";
   MediaLink direct=url(u);check(direct.embed==null&&direct.url.equals(u)&&direct.audio==(ext.equals("mp3")||ext.equals("M4A")));
  }
  String[] bad={"","http://host.test/movie.mp4","javascript:foo","data:text/html,foo","file:///sdcard/p.mp4","content://file.mp4","https://youtube.com.evil.test/shorts/"+id,"https://youtube.com@host.test/song.mp3","https://host.test/movie.html","https://www.tiktok.com/@name/video/notanumber","https://youtube.com/watch?v=bad","https://instagram.com/reel/fake%22script","https://instagram.com/reel/AbCd1234/extra","https://appassets.androidplatform.net/v.mp4","device:peter","film:peter","https://youtu.be/abc/../../"+id};
  for(String x:bad)if(MediaLink.parse(x)!=null)throw new AssertionError(x);
  check(!MediaLink.bundled("film:other")&&MediaLink.bundled("film:grace")&&!MediaLink.token("content://foo"));
  check(MediaLink.token("device:5de7fe1d-4cd0-4bac-8337-dbee093a217a"));
  System.out.println("PASS Media routing, share link normalization, external fallback, direct streams and "+bad.length+" unsupported inputs");
 }
}
