// cache.c: where file data goes when it is read. Each round writes a 64 MiB
// file, flushes it and drops its pages from the page cache, then reads it
// with read() and drops it again, reading MemFree, MemAvailable and Cached
// from /proc/meminfo before the read, after it and after the drop. These are
// machine-wide counts, so other activity shows in them too. It prints, in
// KiB, one line per round and moment:
//
//   round,moment,memFree,memAvailable,cached
//
// Usage: ./cache <rounds>, in a folder where it may create cache.dat.
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>

enum { MIB = 1 << 20, FILE_MIB = 64 };

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static void meminfo(int round, const char *moment) {
  FILE *f = fopen("/proc/meminfo", "r");
  if (!f) fail("meminfo");
  char line[128];
  long free_ = -1, available = -1, cached = -1, v;
  while (fgets(line, sizeof line, f)) {
    if (sscanf(line, "MemFree: %ld kB", &v) == 1) free_ = v;
    if (sscanf(line, "MemAvailable: %ld kB", &v) == 1) available = v;
    if (sscanf(line, "Cached: %ld kB", &v) == 1) cached = v;
  }
  fclose(f);
  if (free_ < 0 || available < 0 || cached < 0) fail("meminfo fields");
  printf("%d,%s,%ld,%ld,%ld\n", round, moment, free_, available, cached);
}

static void drop(int fd) {
  if (fsync(fd) != 0) fail("fsync");
  if (posix_fadvise(fd, 0, 0, POSIX_FADV_DONTNEED) != 0) fail("fadvise");
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 0;
  if (rounds < 1) {
    fputs("usage: cache <rounds>\n", stderr);
    return 2;
  }
  static char buffer[MIB];
  for (int r = 0; r < rounds; r++) {
    int fd = open("cache.dat", O_RDWR | O_CREAT | O_TRUNC, 0600);
    if (fd < 0) fail("open");
    memset(buffer, r + 1, sizeof buffer);
    for (int i = 0; i < FILE_MIB; i++)
      if (write(fd, buffer, MIB) != MIB) fail("write");
    drop(fd);
    meminfo(r, "before");
    if (lseek(fd, 0, SEEK_SET) != 0) fail("lseek");
    long total = 0;
    ssize_t n;
    while ((n = read(fd, buffer, MIB)) > 0) {
      for (ssize_t i = 0; i < n; i += 4096)
        if (buffer[i] != (char)(r + 1)) fail("content");
      total += n;
    }
    if (n < 0 || total != (long)FILE_MIB * MIB) fail("read");
    meminfo(r, "read");
    drop(fd);
    meminfo(r, "dropped");
    close(fd);
    unlink("cache.dat");
  }
  return 0;
}
