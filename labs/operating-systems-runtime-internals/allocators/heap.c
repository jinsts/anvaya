// heap.c: what glibc's malloc gives back to the kernel after free. It
// allocates 200,000 blocks of 64 bytes and writes each, frees all but every
// 64th, frees the rest, then allocates, writes and frees one 8 MiB block,
// calling malloc_trim(0) at two points. After each step it reads its
// resident size from /proc/self/statm. It prints the C library's version and
// then one line per step and round, in KiB:
//
//   glibc,<version>
//   step,round,residentKiB
//
// Usage: ./heap <rounds>. Each round runs in a fresh child process, so every
// round starts from the same heap.
#define _GNU_SOURCE
#include <gnu/libc-version.h>
#include <malloc.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <unistd.h>

enum { BLOCKS = 200000, SMALL = 64, KEEP_EVERY = 64, LARGE = 8 << 20 };

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static void step(const char *name, int round) {
  FILE *f = fopen("/proc/self/statm", "r");
  long size, resident;
  if (!f || fscanf(f, "%ld %ld", &size, &resident) != 2) fail("statm");
  fclose(f);
  printf("%s,%d,%ld\n", name, round, resident * (sysconf(_SC_PAGESIZE) / 1024));
  fflush(stdout);
}

static void run(int round) {
  static char *blocks[BLOCKS];
  step("start", round);
  for (int i = 0; i < BLOCKS; i++) {
    blocks[i] = malloc(SMALL);
    if (!blocks[i]) fail("malloc");
    memset(blocks[i], i, SMALL);
  }
  step("allocated", round);
  for (int i = 0; i < BLOCKS; i++)
    if (i % KEEP_EVERY != 0) {
      free(blocks[i]);
      blocks[i] = NULL;
    }
  step("kept-one-in-64", round);
  malloc_trim(0);
  step("trimmed-one-in-64", round);
  for (int i = 0; i < BLOCKS; i += KEEP_EVERY) {
    if (blocks[i][0] != (char)i) fail("content");
    free(blocks[i]);
  }
  step("freed-all", round);
  malloc_trim(0);
  step("trimmed-all", round);
  char *large = malloc(LARGE);
  if (!large) fail("malloc large");
  memset(large, 1, LARGE);
  step("large-written", round);
  free(large);
  step("large-freed", round);
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 0;
  if (rounds < 1) {
    fputs("usage: heap <rounds>\n", stderr);
    return 2;
  }
  printf("glibc,%s\n", gnu_get_libc_version());
  fflush(stdout);
  for (int r = 0; r < rounds; r++) {
    pid_t child = fork();
    if (child < 0) fail("fork");
    if (child == 0) {
      run(r);
      _exit(0);
    }
    int status;
    if (waitpid(child, &status, 0) != child || status != 0) fail("round");
  }
  return 0;
}
