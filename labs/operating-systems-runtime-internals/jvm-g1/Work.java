// Work.java: the `work` service's request handling, without the network.
// Eight worker threads handle requests for a fixed time. Each request builds
// a response of short-lived objects, does a little CPU work, keeps one
// response in four in a cache of the 5,000 most recent, so cached responses
// live a while and then die old, and makes one blocking call (a 1 ms sleep,
// standing in for a database).
//
//   java [GC options] -Xmx64m Work [seconds]
//
// Prints "requests,<n>" and "latency,<p50 us>,<p99 us>,<max us>" at the
// end; with -Xlog:gc the JVM prints one line per collection.
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

public class Work {
  static final int CACHE = 5_000;
  static final Map<Integer, byte[]> cache =
      new LinkedHashMap<>(CACHE, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<Integer, byte[]> e) {
          return size() > CACHE;
        }
      };

  static int handle(int id) throws InterruptedException {
    List<String> rows = new ArrayList<>();
    for (int i = 0; i < 200; i++) rows.add("row-" + id + "-" + i);
    StringBuilder page = new StringBuilder();
    for (String row : rows) page.append(row).append('\n');
    byte[] body = page.toString().getBytes();
    int hash = Arrays.hashCode(body);
    if (id % 4 == 0) synchronized (cache) { cache.put(id, body); }
    Thread.sleep(1);
    return hash;
  }

  public static void main(String[] args) throws Exception {
    long seconds = args.length > 0 ? Long.parseLong(args[0]) : 5;
    ExecutorService pool = Executors.newFixedThreadPool(8);
    AtomicInteger next = new AtomicInteger();
    long end = System.nanoTime() + TimeUnit.SECONDS.toNanos(seconds);
    List<long[]> perThread = new ArrayList<>();
    for (int t = 0; t < 8; t++) {
      long[] latencies = new long[200_000];
      perThread.add(latencies);
      pool.submit(() -> {
        int n = 0;
        while (System.nanoTime() < end && n < latencies.length) {
          long start = System.nanoTime();
          handle(next.getAndIncrement());
          latencies[n++] = (System.nanoTime() - start) / 1000;
        }
        latencies[latencies.length - 1] = n;
        return null;
      });
    }
    pool.shutdown();
    pool.awaitTermination(seconds + 30, TimeUnit.SECONDS);
    long[] all = perThread.stream()
        .flatMapToLong(a -> Arrays.stream(a, 0, (int) a[a.length - 1]))
        .sorted()
        .toArray();
    System.out.println("requests," + all.length);
    System.out.println("latency," + all[all.length / 2] + "," + all[(int) (all.length * 0.99)] + "," + all[all.length - 1]);
  }
}
