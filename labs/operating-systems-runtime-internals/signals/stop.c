// stop.c: what SIGTERM and a broken pipe do to a process, and how a PID
// namespace's first process, a container's PID 1, differs. Cases:
//
//   plain         an ordinary child with SIGTERM's default action is sent
//                 SIGTERM
//   init-default  the first process of a new PID namespace (made through a
//                 user namespace, so no root is needed), with no handler,
//                 is sent SIGTERM from the parent namespace, then SIGKILL
//   init-handler  the same, but it handles SIGTERM by cleaning up and
//                 exiting 0
//   pipe          a child writes to a pipe whose read end is closed
//   pipe-ignored  the same with SIGPIPE ignored
//
// It prints relations, not PIDs or times:
//
//   <case>,<what>,<value>
//
// and "<case>,unavailable,<error>" for a namespace case when this kernel or
// its policy refuses an unprivileged user namespace.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <sched.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

static void report(const char *name, int status) {
  if (WIFSIGNALED(status)) {
    printf("%s,ended by signal,%d\n", name, WTERMSIG(status));
    printf("%s,shell status,%d\n", name, 128 + WTERMSIG(status));
  } else {
    printf("%s,exited with code,%d\n", name, WEXITSTATUS(status));
    printf("%s,shell status,%d\n", name, WEXITSTATUS(status));
  }
  fflush(stdout);
}

static void pause_ms(long ms) {
  struct timespec t = {ms / 1000, (ms % 1000) * 1000000L};
  while (nanosleep(&t, &t) != 0 && errno == EINTR) {
  }
}

static void plain(void) {
  int ready[2];
  if (pipe(ready) != 0) exit(1);
  pid_t child = fork();
  if (child == 0) {
    close(ready[0]);
    if (write(ready[1], "r", 1) != 1) _exit(1);
    for (;;) pause();
  }
  close(ready[1]);
  char c;
  if (read(ready[0], &c, 1) != 1) exit(1);
  kill(child, SIGTERM);
  int status;
  waitpid(child, &status, 0);
  report("plain", status);
}

static int write_file(const char *path, const char *text) {
  int fd = open(path, O_WRONLY);
  if (fd < 0) return -1;
  ssize_t n = write(fd, text, strlen(text));
  close(fd);
  return n == (ssize_t)strlen(text) ? 0 : -1;
}

static volatile sig_atomic_t stopping = 0;
static void on_term(int sig) {
  (void)sig;
  stopping = 1;
}

// Runs in a helper child: makes a user and a PID namespace, forks the
// namespace's first process, and signals it from outside.
static void namespace_case(const char *name, int handler) {
  uid_t uid = getuid();
  gid_t gid = getgid();
  char map[64];
  if (unshare(CLONE_NEWUSER) != 0) goto refused;
  snprintf(map, sizeof map, "0 %u 1", (unsigned)uid);
  if (write_file("/proc/self/setgroups", "deny") != 0 ||
      write_file("/proc/self/uid_map", map) != 0)
    goto refused;
  snprintf(map, sizeof map, "0 %u 1", (unsigned)gid);
  if (write_file("/proc/self/gid_map", map) != 0) goto refused;
  if (unshare(CLONE_NEWPID) != 0) goto refused;
  int ready[2], done[2];
  if (pipe(ready) != 0 || pipe(done) != 0) exit(1);
  pid_t init = fork();
  if (init < 0) goto refused;
  if (init == 0) {
    close(ready[0]);
    close(done[0]);
    if (handler) {
      struct sigaction sa;
      memset(&sa, 0, sizeof sa);
      sa.sa_handler = on_term;
      sigaction(SIGTERM, &sa, NULL);
    }
    char pid1 = getpid() == 1 ? '1' : 'n';
    if (write(ready[1], &pid1, 1) != 1) _exit(1);
    while (!stopping) pause();
    // The graceful part: finish work, flush, tell someone, then exit 0.
    if (write(done[1], "c", 1) != 1) _exit(1);
    _exit(0);
  }
  close(ready[1]);
  close(done[1]);
  char pid1;
  if (read(ready[0], &pid1, 1) != 1) exit(1);
  printf("%s,first process is pid 1,%s\n", name, pid1 == '1' ? "yes" : "no");
  kill(init, SIGTERM);
  pause_ms(200);
  int status;
  pid_t gone = waitpid(init, &status, WNOHANG);
  printf("%s,running 200 ms after SIGTERM,%s\n", name, gone == 0 ? "yes" : "no");
  if (gone == 0) {
    kill(init, SIGKILL);
    waitpid(init, &status, 0);
  }
  char c;
  printf("%s,cleanup ran,%s\n", name, read(done[0], &c, 1) == 1 ? "yes" : "no");
  report(name, status);
  exit(0);
refused:
  printf("%s,unavailable,%s\n", name, strerror(errno));
  exit(0);
}

static void in_helper(const char *name, int handler) {
  fflush(stdout);
  pid_t helper = fork();
  if (helper == 0) namespace_case(name, handler);
  waitpid(helper, NULL, 0);
}

static void broken_pipe(const char *name, int ignore) {
  int p[2];
  if (pipe(p) != 0) exit(1);
  close(p[0]); // no reader is left
  fflush(stdout);
  pid_t child = fork();
  if (child == 0) {
    if (ignore) signal(SIGPIPE, SIG_IGN);
    if (write(p[1], "x", 1) < 0) {
      printf("%s,write failed with,%s\n", name, errno == EPIPE ? "EPIPE" : "other");
      fflush(stdout);
      _exit(3);
    }
    _exit(0);
  }
  close(p[1]);
  int status;
  waitpid(child, &status, 0);
  report(name, status);
}

int main(void) {
  plain();
  in_helper("init-default", 0);
  in_helper("init-handler", 1);
  broken_pipe("pipe", 0);
  broken_pipe("pipe-ignored", 1);
  return 0;
}
