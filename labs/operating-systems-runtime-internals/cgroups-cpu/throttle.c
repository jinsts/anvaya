// throttle.c: CPU-bound work under a CFS bandwidth quota. It makes a child of
// its own cgroup in the cgroup v1 "cpu" controller, moves itself in, and for
// each case sets cpu.cfs_period_us and cpu.cfs_quota_us, starts the case's
// threads, lets each spin until it has used its share of CPU time, and
// records the wall time and the change in cpu.stat. Creating a cgroup needs
// root (or a delegated cgroup); that is why this program runs as root.
//
//   throttle [rounds]
//
// Prints one line per case and round:
//
//   case,<name>,<threads>,<quota ms or -1>,<period ms>,<work ms>,<round>,
//        <wall us>,<nr_periods>,<nr_throttled>,<throttled us>
//
// or "unavailable,<step>,<error>" where there is no cgroup v1 cpu controller
// or no permission to make a cgroup in it (for example on a cgroup v2 system
// or as an ordinary user). It removes its cgroup before exiting.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/stat.h>
#include <time.h>
#include <unistd.h>

static const char *MOUNTS[] = {"/sys/fs/cgroup/cpu", "/sys/fs/cgroup/cpu,cpuacct"};

struct cs {
  const char *name;
  int threads;
  int quota_ms; // -1: no limit
  int period_ms;
  int work_ms; // CPU time needed in total, split evenly over the threads
};

static const struct cs CASES[] = {
    {"unlimited-1", 1, -1, 100, 200},
    {"half-cpu-1", 1, 50, 100, 200},
    {"unlimited-4", 4, -1, 100, 200},
    {"one-cpu-4", 4, 100, 100, 200},
};

static char parent[512], group[600];

static void unavailable(const char *step) {
  printf("unavailable,%s,%s\n", step, strerror(errno));
  exit(0);
}

static int write_file(const char *path, const char *text) {
  int fd = open(path, O_WRONLY);
  if (fd < 0) return -1;
  ssize_t n = write(fd, text, strlen(text));
  close(fd);
  return n == (ssize_t)strlen(text) ? 0 : -1;
}

static int set(const char *dir, const char *file, long value) {
  char path[700], text[32];
  snprintf(path, sizeof path, "%s/%s", dir, file);
  snprintf(text, sizeof text, "%ld", value);
  return write_file(path, text);
}

struct stat3 {
  long long periods, throttled, throttled_ns;
};

static struct stat3 read_stat(void) {
  char path[700], key[64];
  long long value;
  struct stat3 s = {0, 0, 0};
  snprintf(path, sizeof path, "%s/cpu.stat", group);
  FILE *f = fopen(path, "r");
  if (!f) return s;
  while (fscanf(f, "%63s %lld", key, &value) == 2) {
    if (!strcmp(key, "nr_periods")) s.periods = value;
    if (!strcmp(key, "nr_throttled")) s.throttled = value;
    if (!strcmp(key, "throttled_time")) s.throttled_ns = value;
  }
  fclose(f);
  return s;
}

static long long now_ns(clockid_t clock) {
  struct timespec t;
  clock_gettime(clock, &t);
  return (long long)t.tv_sec * 1000000000LL + t.tv_nsec;
}

static void *spin(void *arg) {
  long long need = *(long long *)arg;
  long long start = now_ns(CLOCK_THREAD_CPUTIME_ID);
  volatile unsigned x = 0;
  while (now_ns(CLOCK_THREAD_CPUTIME_ID) - start < need)
    for (int i = 0; i < 1000; i++) x += i;
  return NULL;
}

// Finds this process's cgroup in the v1 cpu hierarchy.
static int find_parent(void) {
  const char *mount = NULL;
  for (size_t i = 0; i < sizeof MOUNTS / sizeof *MOUNTS; i++) {
    char probe[600];
    snprintf(probe, sizeof probe, "%s/cpu.cfs_quota_us", MOUNTS[i]);
    if (access(probe, F_OK) == 0) mount = MOUNTS[i];
  }
  if (!mount) return -1;
  FILE *f = fopen("/proc/self/cgroup", "r");
  if (!f) return -1;
  char line[600];
  int found = 0;
  while (fgets(line, sizeof line, f)) {
    char *controllers = strchr(line, ':');
    char *path = controllers ? strchr(controllers + 1, ':') : NULL;
    if (!path) continue;
    *path++ = 0;
    path[strcspn(path, "\n")] = 0;
    controllers++;
    if (!strcmp(controllers, "cpu") || !strcmp(controllers, "cpu,cpuacct") ||
        !strcmp(controllers, "cpuacct,cpu")) {
      snprintf(parent, sizeof parent, "%s%s", mount,
               strcmp(path, "/") ? path : "");
      found = 1;
    }
  }
  fclose(f);
  return found ? 0 : -1;
}

static void leave(void) {
  char path[600], pid[32];
  snprintf(path, sizeof path, "%s/cgroup.procs", parent);
  snprintf(pid, sizeof pid, "%d", (int)getpid());
  write_file(path, pid);
  rmdir(group);
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 1;
  if (rounds < 1) rounds = 1;
  errno = ENOENT;
  if (find_parent() != 0) unavailable("find cgroup v1 cpu controller");
  snprintf(group, sizeof group, "%s/anvaya-throttle-%d", parent, (int)getpid());
  if (mkdir(group, 0755) != 0) unavailable("mkdir cgroup");
  char procs[700], pid[32];
  snprintf(procs, sizeof procs, "%s/cgroup.procs", group);
  snprintf(pid, sizeof pid, "%d", (int)getpid());
  if (write_file(procs, pid) != 0) {
    int saved = errno;
    rmdir(group);
    errno = saved;
    unavailable("join cgroup");
  }
  for (int r = 1; r <= rounds; r++)
    for (size_t c = 0; c < sizeof CASES / sizeof *CASES; c++) {
      const struct cs *k = &CASES[c];
      // Lift the quota before changing the period, which must not fall
      // below an existing quota's ratio rules; then set the case's quota.
      if (set(group, "cpu.cfs_quota_us", -1) != 0 ||
          set(group, "cpu.cfs_period_us", k->period_ms * 1000L) != 0 ||
          set(group, "cpu.cfs_quota_us",
              k->quota_ms < 0 ? -1 : k->quota_ms * 1000L) != 0) {
        int saved = errno;
        leave();
        errno = saved;
        unavailable("set quota");
      }
      long long share = (long long)k->work_ms * 1000000LL / k->threads;
      pthread_t t[8];
      struct stat3 before = read_stat();
      long long start = now_ns(CLOCK_MONOTONIC);
      for (int i = 0; i < k->threads; i++)
        pthread_create(&t[i], NULL, spin, &share);
      for (int i = 0; i < k->threads; i++) pthread_join(t[i], NULL);
      long long wall = now_ns(CLOCK_MONOTONIC) - start;
      struct stat3 after = read_stat();
      printf("case,%s,%d,%d,%d,%d,%d,%lld,%lld,%lld,%lld\n", k->name,
             k->threads, k->quota_ms, k->period_ms, k->work_ms, r,
             wall / 1000, after.periods - before.periods,
             after.throttled - before.throttled,
             (after.throttled_ns - before.throttled_ns) / 1000);
      fflush(stdout);
      // Let the period timer go idle so the next case starts fresh.
      usleep(300000);
    }
  leave();
  return 0;
}
