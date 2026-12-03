// fds.c: descriptors, the open-file descriptions they point to, and what
// fork, exec and a descriptor limit do to them. It prints descriptor numbers
// and file offsets, not addresses or process IDs, so its output is the same
// on every run, and the shared native runner fails if it changes.
//
//   ./fds            run the demonstration (creates data.txt)
//   ./fds --list     list this process's descriptors 3 and up (used by exec)
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/resource.h>
#include <sys/wait.h>
#include <unistd.h>

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static long offset(int fd) {
  off_t at = lseek(fd, 0, SEEK_CUR);
  if (at < 0) fail("lseek");
  return (long)at;
}

// Lists descriptors 3 and up with the file each refers to.
static void list(const char *who) {
  printf("%s descriptors from 3:", who);
  int any = 0;
  for (int fd = 3; fd < 64; fd++) {
    char link[64], target[256];
    snprintf(link, sizeof link, "/proc/self/fd/%d", fd);
    ssize_t n = readlink(link, target, sizeof target - 1);
    if (n < 0) continue;
    target[n] = 0;
    const char *name = strrchr(target, '/');
    printf(" %d=%s", fd, name ? name + 1 : target);
    any = 1;
  }
  printf("%s\n", any ? "" : " none");
}

int main(int argc, char **argv) {
  if (argc > 1 && strcmp(argv[1], "--list") == 0) {
    list("after exec,");
    return 0;
  }
  FILE *f = fopen("data.txt", "w");
  if (!f || fputs("0123456789abcdefghij", f) == EOF || fclose(f) != 0)
    fail("data.txt");

  int a = open("data.txt", O_RDONLY);
  int b = dup(a);
  int c = open("data.txt", O_RDONLY | O_CLOEXEC);
  if (a < 0 || b < 0 || c < 0) fail("open");
  printf("open gives %d, dup gives %d, open again gives %d\n", a, b, c);

  char buf[8];
  if (read(a, buf, 5) != 5) fail("read");
  printf("read 5 bytes through %d: offset %ld through %d, %ld through %d, "
         "%ld through %d\n",
         a, offset(a), a, offset(b), b, offset(c), c);

  fflush(stdout);
  pid_t child = fork();
  if (child < 0) fail("fork");
  if (child == 0) {
    if (read(b, buf, 3) != 3) _exit(1);
    _exit(0);
  }
  int status;
  if (waitpid(child, &status, 0) != child || status != 0) fail("child");
  printf("a child read 3 bytes through its copy of %d: offset %ld through "
         "%d in the parent\n",
         b, offset(a), a);

  if (close(a) != 0) fail("close");
  int d = open("data.txt", O_RDONLY);
  printf("after closing %d, the next open gives %d\n", a, d);

  list("before exec,");
  fflush(stdout);
  child = fork();
  if (child < 0) fail("fork");
  if (child == 0) {
    execl("/proc/self/exe", "fds", "--list", (char *)NULL);
    _exit(127);
  }
  if (waitpid(child, &status, 0) != child || status != 0) fail("exec child");

  struct rlimit limit = {16, 16};
  if (setrlimit(RLIMIT_NOFILE, &limit) != 0) fail("setrlimit");
  int opened = 0, last = -1;
  for (;;) {
    int fd = open("data.txt", O_RDONLY);
    if (fd < 0) {
      printf("with a limit of 16 descriptors: %d more opens, then %s "
             "(highest descriptor %d)\n",
             opened, errno == EMFILE ? "EMFILE" : strerror(errno), last);
      break;
    }
    opened++;
    last = fd;
  }
  unlink("data.txt");
  return 0;
}
