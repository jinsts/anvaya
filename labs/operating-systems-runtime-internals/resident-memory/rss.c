// rss.c: how resident memory is counted when processes share pages. P1
// maps a 256-page file and reads every page, writes every page of a 256-page
// anonymous mapping, then forks P2, P3 and P4. Each child reads every file
// page and every anonymous page; P4 also writes the first 128 anonymous
// pages, which copies them. While all four are alive, P1 reads the two
// mappings' entries in each process's /proc/<pid>/smaps and prints, per
// process and mapping, in KiB:
//
//   process,mapping,rss,pss,sharedClean,sharedDirty,privateClean,privateDirty
//
// Usage: ./rss, in a folder where it may create rss.dat.
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/wait.h>
#include <unistd.h>

enum { PAGES = 256, PAGE = 4096, CHILDREN = 3 };

static void fail(const char *what) {
  perror(what);
  exit(1);
}

// Prints one mapping's counters from /proc/<pid>/smaps.
static void report(pid_t pid, const char *name, const char *mapping,
                   const void *start) {
  char path[64], line[256];
  snprintf(path, sizeof path, "/proc/%d/smaps", (int)pid);
  FILE *f = fopen(path, "r");
  if (!f) fail(path);
  unsigned long from, to;
  int inside = 0, found = 0;
  long v[6] = {0};
  const char *keys[6] = {"Rss:",          "Pss:",          "Shared_Clean:",
                         "Shared_Dirty:", "Private_Clean:", "Private_Dirty:"};
  while (fgets(line, sizeof line, f)) {
    if (sscanf(line, "%lx-%lx ", &from, &to) == 2 && strchr(line, '-') &&
        line[strspn(line, "0123456789abcdef")] == '-') {
      inside = from == (unsigned long)start;
      found |= inside;
      continue;
    }
    if (!inside) continue;
    for (int k = 0; k < 6; k++) {
      size_t n = strlen(keys[k]);
      if (strncmp(line, keys[k], n) == 0) v[k] = strtol(line + n, NULL, 10);
    }
  }
  fclose(f);
  if (!found) {
    fprintf(stderr, "%s: no mapping at %p\n", path, start);
    exit(1);
  }
  printf("%s,%s,%ld,%ld,%ld,%ld,%ld,%ld\n", name, mapping, v[0], v[1], v[2],
         v[3], v[4], v[5]);
}

int main(void) {
  int fd = open("rss.dat", O_RDWR | O_CREAT | O_TRUNC, 0600);
  if (fd < 0) fail("open");
  static char block[PAGE];
  for (int i = 0; i < PAGES; i++) {
    block[0] = 1;
    if (write(fd, block, PAGE) != PAGE) fail("write");
  }
  volatile char *file = mmap(NULL, PAGES * PAGE, PROT_READ, MAP_SHARED, fd, 0);
  volatile char *anon = mmap(NULL, PAGES * PAGE, PROT_READ | PROT_WRITE,
                             MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
  if (file == MAP_FAILED || anon == MAP_FAILED) fail("mmap");
  if (madvise((void *)anon, PAGES * PAGE, MADV_NOHUGEPAGE) != 0)
    fail("madvise");
  unsigned sum = 0;
  for (int i = 0; i < PAGES; i++) sum += (unsigned char)file[i * PAGE];
  for (int i = 0; i < PAGES; i++) anon[i * PAGE] = 2;

  int ready[2], done[2];
  if (pipe(ready) != 0 || pipe(done) != 0) fail("pipe");
  pid_t pids[CHILDREN + 1] = {getpid()};
  for (int c = 1; c <= CHILDREN; c++) {
    pid_t pid = fork();
    if (pid < 0) fail("fork");
    if (pid == 0) {
      unsigned s = 0;
      for (int i = 0; i < PAGES; i++) s += (unsigned char)file[i * PAGE];
      for (int i = 0; i < PAGES; i++) s += (unsigned char)anon[i * PAGE];
      if (s != PAGES * 3) _exit(3);
      if (c == CHILDREN)
        for (int i = 0; i < PAGES / 2; i++) anon[i * PAGE] = 4;
      char byte = 0;
      if (write(ready[1], &byte, 1) != 1 || read(done[0], &byte, 1) != 1)
        _exit(4);
      _exit(0);
    }
    pids[c] = pid;
  }
  for (int c = 0; c < CHILDREN; c++) {
    char byte;
    if (read(ready[0], &byte, 1) != 1) fail("ready");
  }
  if (sum != PAGES) fail("sum");
  for (int c = 0; c <= CHILDREN; c++) {
    char name[8];
    snprintf(name, sizeof name, "P%d", c + 1);
    report(pids[c], name, "file", (const void *)file);
    report(pids[c], name, "anon", (const void *)anon);
  }
  char bytes[CHILDREN] = {0};
  if (write(done[1], bytes, CHILDREN) != CHILDREN) fail("done");
  for (int c = 1; c <= CHILDREN; c++) {
    int status;
    if (waitpid(pids[c], &status, 0) != pids[c] || status != 0) fail("child");
  }
  unlink("rss.dat");
  return 0;
}
