// ns.c: what a process sees from inside new namespaces, made the way a
// container runtime makes them but without one, and without root: a new user
// namespace (in which the caller's user ID maps to root), and with it new
// PID, UTS (hostname), mount and network namespaces. The child it forks is
// the first process of the new PID namespace. The child mounts a fresh /proc
// in its own mount namespace and reports what it sees; the parent then
// reports what it sees outside. It prints relations, not IDs, so the lines
// do not depend on the machine's numbers:
//
//   inside,<what>,<value>      outside,<what>,<value>
//
// or "unavailable,<call>,<error>" when this kernel or its policy refuses an
// unprivileged user namespace.
#define _GNU_SOURCE
#include <dirent.h>
#include <errno.h>
#include <fcntl.h>
#include <net/if.h>
#include <sched.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mount.h>
#include <sys/utsname.h>
#include <sys/wait.h>
#include <unistd.h>

static int processes_in_proc(void) {
  DIR *d = opendir("/proc");
  if (!d) return -1;
  int n = 0;
  for (struct dirent *e; (e = readdir(d));)
    if (e->d_name[0] >= '1' && e->d_name[0] <= '9') n++;
  closedir(d);
  return n;
}

static int write_file(const char *path, const char *text) {
  int fd = open(path, O_WRONLY);
  if (fd < 0) return -1;
  ssize_t n = write(fd, text, strlen(text));
  close(fd);
  return n == (ssize_t)strlen(text) ? 0 : -1;
}

static void unavailable(const char *call) {
  printf("unavailable,%s,%s\n", call, strerror(errno));
  exit(0);
}

// Runs in a child of main: makes the namespaces, then forks the process
// that is PID 1 inside them and reports what it sees.
static void enter_and_report(void) {
  uid_t outer_uid = getuid();
  gid_t outer_gid = getgid();
  if (unshare(CLONE_NEWUSER) != 0) unavailable("unshare user");
  char map[64];
  snprintf(map, sizeof map, "0 %u 1", (unsigned)outer_uid);
  if (write_file("/proc/self/setgroups", "deny") != 0 ||
      write_file("/proc/self/uid_map", map) != 0)
    unavailable("uid_map");
  snprintf(map, sizeof map, "0 %u 1", (unsigned)outer_gid);
  if (write_file("/proc/self/gid_map", map) != 0) unavailable("gid_map");
  if (unshare(CLONE_NEWPID | CLONE_NEWUTS | CLONE_NEWNS | CLONE_NEWNET) != 0)
    unavailable("unshare pid,uts,mnt,net");
  fflush(stdout);
  pid_t first = fork();
  if (first < 0) unavailable("fork");
  if (first == 0) {
    printf("inside,pid,%d\n", (int)getpid());
    printf("inside,parent pid,%d\n", (int)getppid());
    printf("inside,uid,%d\n", (int)getuid());
    if (sethostname("box", 3) != 0) unavailable("sethostname");
    struct utsname u;
    uname(&u);
    printf("inside,hostname,%s\n", u.nodename);
    if (mount(NULL, "/", NULL, MS_REC | MS_PRIVATE, NULL) != 0)
      unavailable("mount private");
    if (mount("proc", "/proc", "proc", MS_NOSUID | MS_NODEV | MS_NOEXEC,
              NULL) != 0)
      unavailable("mount proc");
    printf("inside,processes in /proc,%d\n", processes_in_proc());
    struct if_nameindex *ifs = if_nameindex();
    printf("inside,network interfaces,");
    for (struct if_nameindex *i = ifs; i && i->if_index; i++)
      printf("%s%s", i == ifs ? "" : " ", i->if_name);
    printf("\n");
    fflush(stdout);
    _exit(0);
  }
  int status;
  waitpid(first, &status, 0);
  fflush(stdout);
  _exit(WIFEXITED(status) ? WEXITSTATUS(status) : 1);
}

int main(void) {
  struct utsname before;
  uname(&before);
  fflush(stdout);
  pid_t helper = fork();
  if (helper < 0) unavailable("fork");
  if (helper == 0) enter_and_report();
  int status;
  waitpid(helper, &status, 0);
  // This process never left its namespaces.
  struct utsname after;
  uname(&after);
  printf("outside,namespace setup exited,%d\n",
         WIFEXITED(status) ? WEXITSTATUS(status) : -1);
  printf("outside,hostname unchanged,%s\n",
         strcmp(before.nodename, after.nodename) == 0 ? "yes" : "no");
  printf("outside,more than one process in /proc,%s\n",
         processes_in_proc() > 1 ? "yes" : "no");
  return 0;
}
