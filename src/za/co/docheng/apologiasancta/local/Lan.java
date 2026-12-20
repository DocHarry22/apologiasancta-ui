package za.co.docheng.apologiasancta.local;

import java.io.*;
import java.net.*;
import java.util.concurrent.*;
import static za.co.docheng.apologiasancta.local.Game.*;

/** Explicit, short-lived peer transport. The listener serves quiz messages only. */
final class Lan implements Closeable {
    static final int PORT=28765, SIGNATURE=0x41535135;
    final Game game;
    private ServerSocket server;
    private final ThreadPoolExecutor clients=new ThreadPoolExecutor(2,6,12,TimeUnit.SECONDS,new ArrayBlockingQueue<Runnable>(32));
    Lan(Game game){this.game=game;}
    static boolean privateAddress(InetAddress ip){
        return ip instanceof Inet4Address && ip.isSiteLocalAddress()&&!ip.isLoopbackAddress();
    }
    static InetAddress parse(String text)throws IOException{
        String[] parts=text.split("\\.",-1);
        if(parts.length!=4)throw new IOException("Enter the host Wi-Fi address.");
        byte[] b=new byte[4];
        for(int i=0;i<4;i++){
            int val=num(parts[i]);
            if(!parts[i].matches("[0-9]{1,3}")||val<0||val>255)throw new IOException("Use four numbers separated by dots.");
            b[i]=(byte)val;
        }
        InetAddress ip=InetAddress.getByAddress(b);
        if(!privateAddress(ip))throw new IOException("Use a private Wi-Fi address.");
        return ip;
    }
    synchronized void listen(InetAddress ip)throws IOException{
        if(!privateAddress(ip))throw new IOException("Choose a trusted private Wi-Fi network.");
        if(server!=null&&!server.isClosed()&&ip.equals(server.getInetAddress()))return;
        stop();ServerSocket s=new ServerSocket();
        try{s.setReuseAddress(true);s.bind(new InetSocketAddress(ip,PORT),24);s.setSoTimeout(8000);}
        catch(IOException e){s.close();throw e;}
        game.address=ip.getHostAddress();server=s;
        new Thread(()->accept(s),"Room listener").start();
    }
    private void accept(ServerSocket s){
        while(!s.isClosed()){
            try{
                final Socket peer=s.accept();
                if(!privateAddress(peer.getInetAddress())){peer.close();continue;}
                try{clients.execute(()->exchange(peer));}catch(RejectedExecutionException e){peer.close();}
            }catch(SocketTimeoutException e){
                synchronized(this){if(server==s&&!game.hasRooms())stop();}
            }catch(IOException e){break;}
        }
    }
    void exchange(Socket peer){
        try(Socket conn=peer){
            conn.setSoTimeout(3500);
            DataInputStream in=new DataInputStream(new BufferedInputStream(conn.getInputStream()));
            if(in.readInt()!=SIGNATURE)return;
            String[] fields=new String[SIZE];
            for(int i=0;i<SIZE;i++){fields[i]=in.readUTF();if(fields[i].length()>128)return;}
            String response=json(game.receive(fields,conn.getInetAddress().getHostAddress()));
            DataOutputStream out=new DataOutputStream(new BufferedOutputStream(conn.getOutputStream()));
            out.writeInt(SIGNATURE);out.writeUTF(response);out.flush();
        }catch(IOException|RuntimeException ignored){}
    }
    static String request(Socket peer,InetAddress ip,int port,String[] fields)throws IOException{
        try(Socket conn=peer){
            conn.connect(new InetSocketAddress(ip,port),1600);conn.setSoTimeout(2600);
            DataOutputStream out=new DataOutputStream(new BufferedOutputStream(conn.getOutputStream()));
            out.writeInt(SIGNATURE);
            for(String f:fields)out.writeUTF(f);out.flush();
            DataInputStream in=new DataInputStream(new BufferedInputStream(conn.getInputStream()));
            if(in.readInt()!=SIGNATURE)throw new IOException("Incompatible host.");
            return in.readUTF();
        }
    }
    synchronized void stop(){
        if(server!=null)try{server.close();}catch(IOException ignored){}
        server=null;game.address="";
    }
    public void close(){stop();clients.shutdownNow();}
}
