// Transfer.java: two threads that take two locks in opposite orders, the
// deadlock the lesson's model finds, and the JVM's own report of it. Thread
// "transfer-A-to-B" locks account A then B; "transfer-B-to-A" locks B then
// A. A latch makes each take its first lock before either asks for the
// second, so they always deadlock. The program then runs `jcmd <its own pid>
// Thread.print`, which lists every thread and, at the end, the deadlocks the
// JVM found, and prints that deadlock section with addresses replaced by
// 0xADDR, so the output is the same on every run. It exits without waiting for
// the deadlocked threads, which are daemons.
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CountDownLatch;

public class Transfer {
  static final class Account {
    final String name;

    Account(String name) {
      this.name = name;
    }
  }

  static Thread transfer(String name, Account from, Account to, CountDownLatch both) {
    Thread t =
        new Thread(
            () -> {
              synchronized (from) {
                both.countDown();
                try {
                  both.await();
                } catch (InterruptedException e) {
                  return;
                }
                synchronized (to) {
                  System.out.println("unreachable: " + name + " got both");
                }
              }
            },
            name);
    t.setDaemon(true);
    return t;
  }

  public static void main(String[] args) throws Exception {
    Account a = new Account("A");
    Account b = new Account("B");
    CountDownLatch both = new CountDownLatch(2);
    transfer("transfer-A-to-B", a, b, both).start();
    transfer("transfer-B-to-A", b, a, both).start();
    // Wait until both threads are blocked on their second lock.
    while (blocked() < 2) Thread.sleep(10);
    Path jcmd = Path.of(System.getProperty("java.home"), "bin", "jcmd");
    Process p =
        new ProcessBuilder(jcmd.toString(), Long.toString(ProcessHandle.current().pid()), "Thread.print")
            .redirectErrorStream(true)
            .start();
    List<String> lines = new ArrayList<>();
    try (BufferedReader r = new BufferedReader(new InputStreamReader(p.getInputStream()))) {
      for (String line; (line = r.readLine()) != null; ) lines.add(line);
    }
    if (p.waitFor() != 0) throw new IllegalStateException("jcmd failed: " + lines);
    int start = -1;
    for (int i = 0; i < lines.size(); i++)
      if (lines.get(i).startsWith("Found one Java-level deadlock")) start = i;
    if (start < 0) throw new IllegalStateException("no deadlock reported");
    for (String line : lines.subList(start, lines.size()))
      System.out.println(line.replaceAll("0x[0-9a-f]+", "0xADDR").stripTrailing());
  }

  static int blocked() {
    int n = 0;
    for (Thread t : Thread.getAllStackTraces().keySet())
      if (t.getName().startsWith("transfer-") && t.getState() == Thread.State.BLOCKED) n++;
    return n;
  }
}
