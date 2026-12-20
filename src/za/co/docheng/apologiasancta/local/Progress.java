package za.co.docheng.apologiasancta.local;

/** Keep the original key authoritative. A second copy makes recovery monotonic. */
final class Progress implements Game.Ledger {
    static final String FILE="formation", ORIGINAL="passed", PEAK="mostPassed";
    interface Store {
        int get(String key);
        boolean putBoth(int value);
    }
    private final Store store;
    private int peak;
    Progress(Store store) {
        this.store=store;
        peak=Math.max(valid(store.get(ORIGINAL)),valid(store.get(PEAK)));
        if(peak>0 && (store.get(PEAK)!=peak||store.get(ORIGINAL)!=peak)) store.putBoth(peak);
    }
    private static int valid(int n){return n>=0 && n<=Bank.TOPICS.length?n:0;}
    // Explicit, local import of a user's own previous JSON export.
    synchronized boolean restore(int n){
        if(n<0||n>Bank.TOPICS.length)return false;
        if(n<=peak)return true;
        if(!store.putBoth(n))return false;
        peak=n;return true;
    }
    public synchronized int read(){return peak;}
    public synchronized boolean save(int n){
        if(n==peak)return true;
        if(n!=peak+1||valid(n)!=n||!store.putBoth(n))return false;
        peak=n;
        return true;
    }
}
