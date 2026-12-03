// Threads.java: platform threads against virtual threads, pinning, and a
// thread dump. Prints "<case>,<what>,<value>" lines:
//
//   sleepers    1,000 tasks that each sleep 100 ms: on 100 platform threads
//               and on one virtual thread each (finish time in ms)
//   pinning     8 virtual threads that each sleep 100 ms while holding a
//               lock, on 2 carrier threads: inside synchronized, and with a
//               ReentrantLock instead (finish time in ms)
//   dump        jcmd's exit status after it writes threads.json, a
//               Thread.dump_to_file of this JVM taken while 100 virtual
//               threads sleep
//
//   java -Djdk.virtualThreadScheduler.parallelism=2 Threads
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.locks.ReentrantLock;

public class Threads {
  static long run(ExecutorService pool, int tasks, Runnable body) throws Exception {
    long start = System.nanoTime();
    try (pool) {
      for (int i = 0; i < tasks; i++) pool.submit(body);
    } // close() waits for every task
    return TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start);
  }

  static void sleep(long ms) {
    try {
      Thread.sleep(ms);
    } catch (InterruptedException e) {
      Thread.currentThread().interrupt();
    }
  }

  public static void main(String[] args) throws Exception {
    Runnable nap = () -> sleep(100);
    System.out.println("sleepers,platform 100," + run(Executors.newFixedThreadPool(100), 1000, nap));
    System.out.println("sleepers,virtual," + run(Executors.newVirtualThreadPerTaskExecutor(), 1000, nap));

    List<Object> monitors = new ArrayList<>();
    for (int i = 0; i < 8; i++) monitors.add(new Object());
    int[] next = {0};
    Runnable pinned = () -> {
      Object lock;
      synchronized (monitors) { lock = monitors.get(next[0]++ % 8); }
      synchronized (lock) { sleep(100); }
    };
    System.out.println("pinning,synchronized," + run(Executors.newVirtualThreadPerTaskExecutor(), 8, pinned));
    Runnable unpinned = () -> {
      ReentrantLock lock = new ReentrantLock();
      lock.lock();
      try { sleep(100); } finally { lock.unlock(); }
    };
    System.out.println("pinning,ReentrantLock," + run(Executors.newVirtualThreadPerTaskExecutor(), 8, unpinned));

    // A dump of this JVM while 100 virtual threads sleep.
    Path file = Path.of("threads.json").toAbsolutePath();
    try (ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
      for (int i = 0; i < 100; i++) pool.submit(() -> sleep(1000));
      sleep(200);
      String jcmd = Path.of(System.getProperty("java.home"), "bin", "jcmd").toString();
      Process p = new ProcessBuilder(jcmd, String.valueOf(ProcessHandle.current().pid()),
              "Thread.dump_to_file", "-format=json", file.toString())
          .redirectErrorStream(true).start();
      p.getInputStream().readAllBytes();
      System.out.println("dump,jcmd exit," + p.waitFor());
    }
  }
}
