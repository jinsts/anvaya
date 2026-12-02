// overcommit.c: what the kernel's overcommit check grants. It asks mmap for
// one private writable anonymous region of twice the machine's RAM, then for
// four regions of three quarters of the RAM each, and touches none of them.
// It prints the overcommit mode, the RAM, whether the large request was
// granted, how many of the four were, the bytes it holds reserved and its
// resident bytes from /proc/self/statm:
//
//   mode,ramBytes,twiceRam,granted,reservedBytes,residentBytes
//
// It writes nothing to the regions, so it never uses the memory it reserves.
#define _GNU_SOURCE
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>
#include <unistd.h>

static long read_long(const char *path) {
  FILE *f = fopen(path, "r");
  long value;
  if (!f || fscanf(f, "%ld", &value) != 1) {
    perror(path);
    exit(1);
  }
  fclose(f);
  return value;
}

int main(void) {
  long page = sysconf(_SC_PAGESIZE);
  long ram = sysconf(_SC_PHYS_PAGES) * page;
  long mode = read_long("/proc/sys/vm/overcommit_memory");
  const int prot = PROT_READ | PROT_WRITE;
  const int flags = MAP_PRIVATE | MAP_ANONYMOUS;
  void *big = mmap(NULL, 2 * (size_t)ram, prot, flags, -1, 0);
  long reserved = 0;
  if (big != MAP_FAILED) reserved += 2 * ram;
  int granted = 0;
  size_t part = (size_t)ram / 4 * 3;
  for (int i = 0; i < 4; i++)
    if (mmap(NULL, part, prot, flags, -1, 0) != MAP_FAILED) {
      granted++;
      reserved += (long)part;
    }
  FILE *f = fopen("/proc/self/statm", "r");
  long size, resident;
  if (!f || fscanf(f, "%ld %ld", &size, &resident) != 2) {
    perror("statm");
    return 1;
  }
  printf("%ld,%ld,%s,%d,%ld,%ld\n", mode, ram,
         big == MAP_FAILED ? "refused" : "granted", granted, reserved,
         resident * page);
  return 0;
}
