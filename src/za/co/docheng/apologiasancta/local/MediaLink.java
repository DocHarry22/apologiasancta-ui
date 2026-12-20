package za.co.docheng.apologiasancta.local;

import java.net.URI;
import java.util.Locale;
import java.util.regex.*;

/** Only closed sets of provider URL shapes can create an embed. Direct media never becomes HTML. */
final class MediaLink {
    final String provider,url,embed;
    final boolean audio;
    private MediaLink(String provider,String url,String embed,boolean audio){
        this.provider=provider;this.url=url;this.embed=embed;this.audio=audio;
    }
    static int[] range(String header,int size){
        if(size<=0)return null;
        if(header==null)return new int[]{0,size-1};
        Matcher m=Pattern.compile("bytes=([0-9]{1,9})-([0-9]{0,9})").matcher(header);
        if(!m.matches())return null;
        int a=Integer.parseInt(m.group(1)),b=m.group(2).isEmpty()?size-1:Math.min(size-1,Integer.parseInt(m.group(2)));
        return a<=b?new int[]{a,b}:null;
    }
    static boolean token(String s){return s!=null&&s.matches("device:[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}");}
    static boolean bundled(String s){return s!=null&&s.matches("film:(peter|grace|john|saints|firstborn|cross|christmas|nicaea)");}
    static boolean item(String s){return s!=null&&s.matches("peter|grace|john|saints|firstborn|cross|christmas|nicaea|m[a-z0-9]{7,32}");}
    static String group(String regex,String s){
        Matcher m=Pattern.compile(regex).matcher(s);
        return m.matches()?m.group(1):null;
    }
    static MediaLink parse(String text){
        if(text==null||text.length()>2048)return null;
        URI u;
        try{u=URI.create(text.trim());}catch(IllegalArgumentException ex){return null;}
        String host=u.getHost(),p=u.getRawPath();
        if(!"https".equalsIgnoreCase(u.getScheme())||host==null||p==null||u.getRawUserInfo()!=null
            ||host.endsWith(".")||u.getPort()==0||u.getPort()>65535||u.getRawAuthority().contains("%"))return null;
        host=host.toLowerCase(Locale.ROOT);
        String q=u.getRawQuery()==null?"":u.getRawQuery();
        String id;
        if(host.matches("(?:(?:www|m|music)\\.)?youtube\\.com|(?:www\\.)?youtu\\.be|(?:www\\.)?youtube-nocookie\\.com")){
            if(host.endsWith("youtu.be"))id=group("/([a-zA-Z0-9_-]{11})/?",p);
            else if(p.equals("/watch"))id=group("(?:.*&)?v=([a-zA-Z0-9_-]{11})(?:&.*)?",q);
            else id=group("/(?:shorts|live|embed)/([a-zA-Z0-9_-]{11})/?",p);
            if(id==null)return null;
            String start=group("(?:.*&)?(?:t|start)=([0-9]{1,6})s?(?:&.*)?",q);
            boolean shorts=p.startsWith("/shorts/");
            return new MediaLink(shorts?"YouTube Shorts":"YouTube","https://www.youtube.com/"+(shorts?"shorts/":"watch?v=")+id+
                (start==null?"":(shorts?"?t=":"&t=")+start),"https://www.youtube.com/embed/"+id+"?playsinline=1&autoplay=0"+(start==null?"":"&start="+start),false);
        }
        if(host.matches("(?:(?:www|m)\\.)?instagram\\.com")){
            id=group("/(?:reels?|p)/([A-Za-z0-9_-]{5,32})/?",p);
            if(id==null)return null;
            String url="https://www.instagram.com/"+(p.startsWith("/p/")?"p/":"reel/")+id+"/";
            return new MediaLink("Instagram",url,url+"embed/",false);
        }
        if(host.matches("(?:(?:www|m|vt|vm)\\.)?tiktok\\.com")){
            id=group("/(?:@[a-zA-Z0-9_.-]{1,64}/video|player/v1)/([0-9]{10,24})/?",p);
            if(id!=null)return new MediaLink("TikTok","https://www.tiktok.com"+p,"https://www.tiktok.com/player/v1/"+id+"?autoplay=0",false);
            if((host.matches("(vt|vm)\\.tiktok\\.com")&&p.matches("/[A-Za-z0-9_-]{4,40}/?"))||p.matches("/t/[A-Za-z0-9_-]{4,40}/?"))
                return new MediaLink("TikTok link","https://"+host+p,"",false);
            return null;
        }
        if(host.equals("appassets.androidplatform.net")||!p.toLowerCase(Locale.ROOT).matches("/.+\\.(mp4|webm|mp3|m4a)"))return null;
        boolean audio=p.toLowerCase(Locale.ROOT).matches(".*\\.(mp3|m4a)");
        return new MediaLink(host,u.toASCIIString(),null,audio);
    }
}

