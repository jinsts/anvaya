// save.c: replace a file's contents so that a crash leaves either the old
// or the new version, never a mix or an empty file. It writes the new
// contents to a temporary file, flushes it with fsync, renames it over the
// old name, and flushes the directory so that the rename itself is durable.
//
//   ./save           save config.txt once (the traced path)
//   ./save --cost N  time N 4 KiB writes with and without fsync, alternating
//                    in rounds, and print: round,kind,writes,nsPerWrite
#define _GNU_SOURCE
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static void write_all(int fd, const char *data, size_t length) {
  while (length > 0) {
    ssize_t n = write(fd, data, length);
    if (n < 0) fail("write");
    data += n;
    length -= (size_t)n;
  }
}

// The durable replacement, step by step.
static void save(const char *name, const char *contents) {
  char tmp[256];
  snprintf(tmp, sizeof tmp, "%s.tmp", name);
  int fd = open(tmp, O_WRONLY | O_CREAT | O_TRUNC | O_CLOEXEC, 0644);
  if (fd < 0) fail("open tmp");
  write_all(fd, contents, strlen(contents));
  if (fsync(fd) != 0) fail("fsync tmp");
  if (close(fd) != 0) fail("close tmp");
  if (rename(tmp, name) != 0) fail("rename");
  int dir = open(".", O_RDONLY | O_DIRECTORY | O_CLOEXEC);
  if (dir < 0) fail("open dir");
  if (fsync(dir) != 0) fail("fsync dir");
  if (close(dir) != 0) fail("close dir");
}

static double now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec * 1e9 + t.tv_nsec;
}

static double timed(int writes, int sync) {
  static char block[4096];
  memset(block, 'x', sizeof block);
  int fd = open("cost.dat", O_WRONLY | O_CREAT | O_TRUNC, 0644);
  if (fd < 0) fail("open cost");
  double start = now();
  for (int i = 0; i < writes; i++) {
    write_all(fd, block, sizeof block);
    if (sync && fsync(fd) != 0) fail("fsync");
  }
  double ns = (now() - start) / writes;
  close(fd);
  unlink("cost.dat");
  return ns;
}

int main(int argc, char **argv) {
  if (argc > 2 && strcmp(argv[1], "--cost") == 0) {
    int writes = atoi(argv[2]);
    int rounds = argc > 3 ? atoi(argv[3]) : 1;
    if (writes < 1 || rounds < 1) fail("arguments");
    for (int r = 0; r < rounds; r++)
      for (int k = 0; k < 2; k++) {
        int sync = (k + r) % 2;
        printf("%d,%s,%d,%.0f\n", r, sync ? "write+fsync" : "write", writes,
               timed(writes, sync));
      }
    return 0;
  }
  save("config.txt", "port=8080\n");
  // One plain write, so that the trace ends with save's own calls.
  write_all(STDOUT_FILENO, "saved config.txt\n", 17);
  return 0;
}
