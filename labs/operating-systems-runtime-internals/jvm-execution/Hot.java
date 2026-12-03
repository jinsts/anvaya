// Hot.java: one small method called many times, in batches, timing each
// batch. Run with -XX:+PrintCompilation, the JVM prints a line each time it
// compiles a method, with the tier it compiled it at; run with -Xint, every
// call stays in the interpreter.
//
//   java [-XX:+PrintCompilation | -Xint] Hot [batches] [calls per batch]
//
// Prints "batch,<n>,<nanoseconds per call>" for each batch, and a checksum.
public class Hot {
  static long score(long x) {
    long h = x;
    for (int i = 0; i < 20; i++) h = h * 31 + (h >>> 7) + i;
    return h;
  }

  public static void main(String[] args) {
    int batches = args.length > 0 ? Integer.parseInt(args[0]) : 40;
    int calls = args.length > 1 ? Integer.parseInt(args[1]) : 1000;
    long sum = 0;
    for (int b = 1; b <= batches; b++) {
      long start = System.nanoTime();
      for (int c = 0; c < calls; c++) sum += score(b * 100_000L + c);
      long perCall = (System.nanoTime() - start) / calls;
      System.out.println("batch," + b + "," + perCall);
    }
    System.out.println("checksum," + (sum & 0xffff));
  }
}
