// faults.c: the page faults a process takes, counted by getrusage, for the
// steps the page-faults lesson models. Each step touches one byte in each of
// 64 pages of an anonymous private mapping that the kernel is asked not to
// back with transparent huge pages, or of a 64-page file whose cached pages
// were dropped first, mapped on a 64 KiB boundary so that the kernel's
// fault-around windows line up with the file's pages. Before each step the counters are read twice, so the
// copy-on-write faults that a fork causes on the stack and on the counters
// themselves are not counted. It prints one line per step and round:
//
//   step,round,minor,major
//
// Usage: ./faults <rounds>, in a folder where it may create faults.dat.
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

enum { PAGES = 64, PAGE = 4096, WINDOW = 16 * PAGE };
static long minor0, major0, minor1, major1;
static int round_;

// Both ends of a step read the counters through this one function, so after
// a fork its stack and the counters are already private when a step starts.
static void __attribute__((noinline)) counters(long *minor, long *major) {
  struct rusage u;
  if (getrusage(RUSAGE_SELF, &u) != 0) exit(1);
  *minor = u.ru_minflt;
  *major = u.ru_majflt;
}
// After a fork the stack and globals are shared copy-on-write too. Reading
// the counters into both pairs twice takes those faults before a step.
static void settle(void) {
  for (int i = 0; i < 2; i++) {
    counters(&minor1, &major1);
    counters(&minor0, &major0);
  }
}
static void report(const char *step) {
  counters(&minor1, &major1);
  printf("%s,%d,%ld,%ld\n", step, round_, minor1 - minor0, major1 - major0);
  fflush(stdout);
}
static void fail(const char *what) {
  perror(what);
  exit(1);
}
static volatile char *anonymous(void) {
  void *p = mmap(NULL, PAGES * PAGE, PROT_READ | PROT_WRITE,
                 MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (p == MAP_FAILED) fail("mmap");
  if (madvise(p, PAGES * PAGE, MADV_NOHUGEPAGE) != 0) fail("madvise");
  return p;
}
static unsigned read_all(volatile char *p) {
  unsigned sum = 0;
  for (int i = 0; i < PAGES; i++) sum += (unsigned char)p[i * PAGE];
  return sum;
}
static void write_all(volatile char *p, char value) {
  for (int i = 0; i < PAGES; i++) p[i * PAGE] = value;
}
static void expect(unsigned got, unsigned want, const char *what) {
  if (got != want) {
    fprintf(stderr, "%s: read %u, expected %u\n", what, got, want);
    exit(1);
  }
}

static void run(void) {
  // Reading never-written anonymous pages, then writing them.
  volatile char *a = anonymous();
  settle();
  expect(read_all(a), 0, "zero pages");
  report("read-new");
  settle();
  write_all(a, 1);
  report("write-after-read");
  munmap((void *)a, PAGES * PAGE);

  // Writing new pages, then writing them again.
  volatile char *b = anonymous();
  settle();
  write_all(b, 2);
  report("write-new");
  settle();
  write_all(b, 3);
  report("write-again");

  // After fork, the child reads, then writes; then the parent writes.
  pid_t child = fork();
  if (child < 0) fail("fork");
  if (child == 0) {
    settle();
    expect(read_all(b), 3 * PAGES, "child read");
    report("child-read");
    settle();
    write_all(b, 4);
    report("child-write");
    _exit(0);
  }
  int status;
  if (waitpid(child, &status, 0) != child || status != 0) fail("child");
  settle();
  write_all(b, 5);
  report("parent-write");
  expect(read_all(b), 5 * PAGES, "parent read");
  munmap((void *)b, PAGES * PAGE);

  // A file whose pages are not in the page cache, read without readahead.
  int fd = open("faults.dat", O_RDWR | O_CREAT | O_TRUNC, 0600);
  if (fd < 0) fail("open");
  static char block[PAGE];
  for (int i = 0; i < PAGES; i++) {
    block[0] = 6;
    if (write(fd, block, PAGE) != PAGE) fail("write");
  }
  if (fsync(fd) != 0) fail("fsync");
  if (posix_fadvise(fd, 0, 0, POSIX_FADV_DONTNEED) != 0) fail("fadvise");
  // Reserve a window more than needed, then map the file at the first
  // 64 KiB boundary inside the reservation.
  char *hole = mmap(NULL, PAGES * PAGE + WINDOW, PROT_NONE,
                    MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (hole == MAP_FAILED) fail("mmap reserve");
  char *at = (char *)(((unsigned long)hole + WINDOW - 1) & ~(WINDOW - 1UL));
  volatile char *f =
      mmap(at, PAGES * PAGE, PROT_READ, MAP_PRIVATE | MAP_FIXED, fd, 0);
  if (f == MAP_FAILED) fail("mmap file");
  if (madvise((void *)f, PAGES * PAGE, MADV_RANDOM) != 0) fail("madvise");
  settle();
  expect(read_all(f), 6 * PAGES, "file");
  report("file-uncached");

  // After fork, the child reads the same file pages, now in the page cache.
  child = fork();
  if (child < 0) fail("fork");
  if (child == 0) {
    settle();
    expect(read_all(f), 6 * PAGES, "child file");
    report("child-file");
    _exit(0);
  }
  if (waitpid(child, &status, 0) != child || status != 0) fail("child");
  munmap(hole, PAGES * PAGE + WINDOW);
  close(fd);
  unlink("faults.dat");
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 0;
  if (rounds < 1) {
    fputs("usage: faults <rounds>\n", stderr);
    return 2;
  }
  for (round_ = 0; round_ < rounds; round_++) run();
  return 0;
}
