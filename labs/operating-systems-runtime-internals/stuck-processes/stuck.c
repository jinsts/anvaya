// stuck.c: five processes, each stuck a different way, read from outside
// the way you would read a stuck process you did not write. For each it
// reads /proc/<pid>/stat (the state letter, and CPU time over 200 ms),
// /proc/<pid>/wchan (where in the kernel it waits) and /proc/<pid>/syscall
// (the system call it is blocked in, which is what `strace -p` would show).
//
//   spin      a loop that never blocks
//   pipe      read(2) from a pipe nobody writes to
//   lock      pthread_mutex_lock on a mutex another thread holds forever
//   vfork     a parent in vfork(2) while its child sleeps: an uninterruptible
//             wait that needs no disk or root
//   zombie    a child that exited and that its parent has not waited for
//
// Prints:
//
//   <case>,state,<letter>
//   <case>,cpu ticks in 200 ms,<n>
//   <case>,wchan,<kernel function or 0>
//   <case>,syscall,<name, number, "running" or "none">
//
// The wchan names come from this kernel and can differ on another.
#define _GNU_SOURCE
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/syscall.h>
#include <sys/wait.h>
#include <time.h>
#include <unistd.h>

static void sleep_ms(long ms) {
  struct timespec t = {ms / 1000, (ms % 1000) * 1000000L};
  nanosleep(&t, NULL);
}

static int read_text(const char *path, char *out, size_t size) {
  FILE *f = fopen(path, "r");
  if (!f) return -1;
  size_t n = fread(out, 1, size - 1, f);
  fclose(f);
  out[n] = 0;
  out[strcspn(out, "\n")] = 0;
  return 0;
}

// State letter and utime + stime, from /proc/<pid>/stat.
static int stat_of(pid_t pid, char *state, long long *ticks) {
  char path[64], text[1024];
  snprintf(path, sizeof path, "/proc/%d/stat", (int)pid);
  if (read_text(path, text, sizeof text) != 0) return -1;
  char *p = strrchr(text, ')'); // the command name may contain spaces
  if (!p) return -1;
  long long utime = 0, stime = 0;
  // Fields after the name: state ppid pgrp session tty tpgid flags minflt
  // cminflt majflt cmajflt utime stime.
  if (sscanf(p + 2, "%c %*d %*d %*d %*d %*d %*u %*u %*u %*u %*u %lld %lld",
             state, &utime, &stime) != 3)
    return -1;
  *ticks = utime + stime;
  return 0;
}

static const char *syscall_name(long nr) {
  switch (nr) {
  case SYS_read: return "read";
  case SYS_futex: return "futex";
  case SYS_vfork: return "vfork";
  case SYS_wait4: return "wait4";
  case SYS_nanosleep: return "nanosleep";
  case SYS_clock_nanosleep: return "clock_nanosleep";
  default: return NULL;
  }
}

static void inspect(const char *name, pid_t pid) {
  char state = '?', text[256], path[64];
  long long t0 = 0, t1 = 0;
  stat_of(pid, &state, &t0);
  sleep_ms(200);
  stat_of(pid, &state, &t1);
  printf("%s,state,%c\n", name, state);
  printf("%s,cpu ticks in 200 ms,%lld\n", name, t1 - t0);
  snprintf(path, sizeof path, "/proc/%d/wchan", (int)pid);
  printf("%s,wchan,%s\n", name,
         read_text(path, text, sizeof text) == 0 && text[0] ? text : "0");
  snprintf(path, sizeof path, "/proc/%d/syscall", (int)pid);
  const char *call = "none";
  char number[32];
  if (read_text(path, text, sizeof text) == 0) {
    if (!strncmp(text, "running", 7)) call = "running";
    else if (text[0] >= '0' && text[0] <= '9') {
      long nr = atol(text);
      call = syscall_name(nr);
      if (!call) {
        snprintf(number, sizeof number, "%ld", nr);
        call = number;
      }
    }
  }
  printf("%s,syscall,%s\n", name, call);
  fflush(stdout);
}

static pthread_mutex_t held = PTHREAD_MUTEX_INITIALIZER;
static void *hold(void *arg) {
  pthread_mutex_lock(&held);
  *(volatile int *)arg = 1;
  for (;;) pause();
  return NULL;
}

int main(void) {
  pid_t kids[5];
  // spin
  if ((kids[0] = fork()) == 0) {
    volatile unsigned long x = 0;
    for (;;) x++;
  }
  // pipe: read from a pipe whose write end this child also holds, so the
  // read waits rather than seeing end-of-file.
  int p[2];
  if (pipe(p) != 0) return 1;
  if ((kids[1] = fork()) == 0) {
    char c;
    if (read(p[0], &c, 1) < 0) _exit(1);
    _exit(0);
  }
  // lock: a second thread takes the mutex and keeps it; the main thread,
  // whose ID is the process ID, then waits for it.
  if ((kids[2] = fork()) == 0) {
    volatile int taken = 0;
    pthread_t t;
    pthread_create(&t, NULL, hold, (void *)&taken);
    while (!taken) sleep_ms(1);
    pthread_mutex_lock(&held);
    _exit(0);
  }
  // vfork: the parent is suspended until its child exits. The child only
  // sleeps through a raw system call and leaves with _exit.
  if ((kids[3] = fork()) == 0) {
    if (vfork() == 0) {
      struct timespec t = {2, 0};
      syscall(SYS_nanosleep, &t, NULL);
      _exit(0);
    }
    _exit(0);
  }
  // zombie
  if ((kids[4] = fork()) == 0) _exit(0);
  sleep_ms(300);
  const char *names[] = {"spin", "pipe", "lock", "vfork", "zombie"};
  for (int i = 0; i < 5; i++) inspect(names[i], kids[i]);
  for (int i = 0; i < 4; i++) kill(kids[i], SIGKILL);
  for (int i = 0; i < 5; i++) waitpid(kids[i], NULL, 0);
  return 0;
}
