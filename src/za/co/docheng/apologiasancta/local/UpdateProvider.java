package za.co.docheng.apologiasancta.local;

import android.content.*;
import android.database.*;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.*;

/** A temporary read grant for the single verified APK. Never resolves paths from a request. */
public final class UpdateProvider extends ContentProvider {
    static final String MIME="application/vnd.android.package-archive";
    static File file(Context c){return new File(c.getCacheDir(),"feed-verified.apk");}
    static Uri uri(Context c){return Uri.parse("content://"+c.getPackageName()+".updates/Feed.apk");}
    private boolean valid(Uri u){return uri(getContext()).equals(u);}
    @Override public boolean onCreate(){return true;}
    @Override public String getType(Uri u){return valid(u)?MIME:null;}
    @Override public ParcelFileDescriptor openFile(Uri u,String mode)throws FileNotFoundException{
        if(!valid(u)||!"r".equals(mode))throw new FileNotFoundException();
        return ParcelFileDescriptor.open(file(getContext()),ParcelFileDescriptor.MODE_READ_ONLY);
    }
    @Override public Cursor query(Uri u,String[] cols,String where,String[] args,String sort){
        if(!valid(u))throw new IllegalArgumentException();
        if(cols==null)cols=new String[]{OpenableColumns.DISPLAY_NAME,OpenableColumns.SIZE};
        MatrixCursor cursor=new MatrixCursor(cols);
        MatrixCursor.RowBuilder row=cursor.newRow();
        for(String col:cols){
            if(OpenableColumns.DISPLAY_NAME.equals(col))row.add("ApologiaSancta-Feed.apk");
            else if(OpenableColumns.SIZE.equals(col))row.add(file(getContext()).length());
            else row.add(null);
        }
        return cursor;
    }
    @Override public Uri insert(Uri u,ContentValues values){throw new UnsupportedOperationException();}
    @Override public int delete(Uri u,String where,String[] args){throw new UnsupportedOperationException();}
    @Override public int update(Uri u,ContentValues values,String where,String[] args){throw new UnsupportedOperationException();}
}
