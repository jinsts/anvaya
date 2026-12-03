// oom.c: what a memory limit does to two kinds of memory. For each case it
// makes a child of its own cgroup in the cgroup v1 "memory" controller with
// memory.limit_in_bytes set to 64 MiB, and forks a child that joins it:
//
//   cache  writes 192 MiB to a file in 1 MiB chunks: page cache, which the
//          kernel can reclaim (write back and drop) to stay under the limit
//   anon   allocates and touches 192 MiB in 8 MiB steps: anonymous memory,
//          which without swap it cannot reclaim
//
// The parent waits for the child and reports how it ended and the cgroup's
// counters. Making a cgroup needs root (or a delegated cgroup); that is why
// this program runs as root. Prints:
//
//   <case>,<what>,<value>
//
// or "unavailable,<step>,<error>" where there is no cgroup v1 memory
// controller or no permission to make a cgroup in it. It removes its cgroups
// and its file before exiting.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/stat.h>
#include <sys/wait.h>
#include <unistd.h>

#define MIB (1024L * 1024L)
static const long LIMIT_MIB = 64, TOTAL_MIB = 192;
static const char *MOUNT = "/sys/fs/cgroup/memory";
static char parent[512];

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

static long long read_number(const char *dir, const char *file, const char *key) {
  char path[700], word[64];
  long long value = -1, v;
  snprintf(path, sizeof path, "%s/%s", dir, file);
  FILE *f = fopen(path, "r");
  if (!f) return -1;
  if (!key) {
    if (fscanf(f, "%lld", &value) != 1) value = -1;
  } else
    while (fscanf(f, "%63s %lld", word, &v) == 2)
      if (!strcmp(word, key)) value = v;
  fclose(f);
  return value;
}

// Finds this process's cgroup in the v1 memory hierarchy.
static int find_parent(void) {
  char probe[600];
  snprintf(probe, sizeof probe, "%s/memory.limit_in_bytes", MOUNT);
  if (access(probe, F_OK) != 0) return -1;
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
    if (!strcmp(controllers + 1, "memory")) {
      snprintf(parent, sizeof parent, "%s%s", MOUNT, strcmp(path, "/") ? path : "");
      found = 1;
    }
  }
  fclose(f);
  return found ? 0 : -1;
}

// The child's work: it reports progress with write(2), unbuffered, so the
// last line survives a kill.
static void cache_work(void) {
  char path[64];
  snprintf(path, sizeof path, "/tmp/anvaya-oom-%d", (int)getpid());
  int fd = open(path, O_WRONLY | O_CREAT | O_TRUNC, 0600);
  if (fd < 0) _exit(2);
  unlink(path);
  static char chunk[1 << 20];
  memset(chunk, 'x', sizeof chunk);
  for (long i = 0; i < TOTAL_MIB; i++)
    if (write(fd, chunk, sizeof chunk) != (ssize_t)sizeof chunk) _exit(3);
  close(fd);
  _exit(0);
}

static void anon_work(void) {
  for (long mib = 8; mib <= TOTAL_MIB; mib += 8) {
    char *p = mmap(NULL, 8 * MIB, PROT_READ | PROT_WRITE,
                   MAP_PRIVATE | MAP_ANONYMOUS, -1, 0);
    if (p == MAP_FAILED) _exit(4);
    for (long i = 0; i < 8 * MIB; i += 4096) p[i] = 1;
    char line[64];
    int n = snprintf(line, sizeof line, "anon,touched mib,%ld\n", mib);
    if (write(STDOUT_FILENO, line, (size_t)n) != n) _exit(5);
  }
  _exit(0);
}

static void run_case(const char *name, void (*work)(void)) {
  char group[700], text[64];
  snprintf(group, sizeof group, "%s/anvaya-oom-%s-%d", parent, name, (int)getpid());
  if (mkdir(group, 0755) != 0) unavailable("mkdir cgroup");
  char path[800];
  snprintf(path, sizeof path, "%s/memory.limit_in_bytes", group);
  snprintf(text, sizeof text, "%ld", LIMIT_MIB * MIB);
  if (write_file(path, text) != 0) {
    int saved = errno;
    rmdir(group);
    errno = saved;
    unavailable("set limit");
  }
  fflush(stdout);
  pid_t child = fork();
  if (child == 0) {
    snprintf(path, sizeof path, "%s/cgroup.procs", group);
    snprintf(text, sizeof text, "%d", (int)getpid());
    if (write_file(path, text) != 0) _exit(1);
    work();
  }
  int status = 0;
  waitpid(child, &status, 0);
  int sig = WIFSIGNALED(status) ? WTERMSIG(status) : 0;
  int code = WIFEXITED(status) ? WEXITSTATUS(status) : 0;
  printf("%s,killed by signal,%d\n", name, sig);
  printf("%s,shell status,%d\n", name, sig ? 128 + sig : code);
  printf("%s,limit mib,%ld\n", name, LIMIT_MIB);
  printf("%s,peak usage mib,%lld\n", name,
         read_number(group, "memory.max_usage_in_bytes", NULL) / MIB);
  printf("%s,times limit hit,%lld\n", name,
         read_number(group, "memory.failcnt", NULL));
  printf("%s,oom kills,%lld\n", name,
         read_number(group, "memory.oom_control", "oom_kill"));
  fflush(stdout);
  rmdir(group);
}

int main(void) {
  errno = ENOENT;
  if (find_parent() != 0) unavailable("find cgroup v1 memory controller");
  run_case("cache", cache_work);
  run_case("anon", anon_work);
  return 0;
}
