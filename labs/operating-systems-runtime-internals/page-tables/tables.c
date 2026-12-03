// tables.c: how much page-table memory 512 touched pages cost, by how far
// apart they are. Each round maps a fresh anonymous region, asks the kernel
// not to back it with transparent huge pages, writes one byte in each of 512
// pages spaced 4 KiB, 2 MiB or 1 GiB apart, and reads the process's VmPTE
// line from /proc/self/status before and after. The order of the three
// layouts rotates every round. It prints one line per layout and round:
//
//   spacing,round,pages,pteKbBefore,pteKbAfter
//
// Usage: ./tables <rounds>
#define _GNU_SOURCE
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/mman.h>

enum { PAGES = 512 };
static const size_t KIB4 = 4096, MIB2 = 2u << 20, GIB1 = 1u << 30;

static long vm_pte_kb(void) {
  FILE *f = fopen("/proc/self/status", "r");
  if (!f) {
    perror("status");
    exit(1);
  }
  char line[256];
  long kb = -1;
  while (fgets(line, sizeof line, f))
    if (sscanf(line, "VmPTE: %ld kB", &kb) == 1) break;
  fclose(f);
  if (kb < 0) {
    fputs("no VmPTE line\n", stderr);
    exit(1);
  }
  return kb;
}

// Touches PAGES pages `spacing` bytes apart in a fresh mapping at a fixed
// address 512 GiB-aligned and far from every other mapping, so that no page
// table, page directory or page-directory-pointer table it needs exists yet.
// The 512 bytes are read back and checked.
static void run(size_t spacing, int round) {
  size_t length = spacing * PAGES;
  void *want = (void *)(uintptr_t)0x100000000000; // 16 TiB
  char *base = mmap(want, length, PROT_READ | PROT_WRITE,
                    MAP_PRIVATE | MAP_ANONYMOUS | MAP_NORESERVE |
                        MAP_FIXED_NOREPLACE,
                    -1, 0);
  if (base == MAP_FAILED || base != want) {
    perror("mmap");
    exit(1);
  }
  if (madvise(base, length, MADV_NOHUGEPAGE) != 0) {
    perror("madvise");
    exit(1);
  }
  long before = vm_pte_kb();
  for (size_t i = 0; i < PAGES; i++) base[i * spacing] = (char)(i + 1);
  long after = vm_pte_kb();
  for (size_t i = 0; i < PAGES; i++)
    if (base[i * spacing] != (char)(i + 1)) {
      fputs("a byte read back differs\n", stderr);
      exit(1);
    }
  if (munmap(base, length) != 0) {
    perror("munmap");
    exit(1);
  }
  printf("%zu,%d,%d,%ld,%ld\n", spacing, round, PAGES, before, after);
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 0;
  if (rounds < 1) {
    fputs("usage: tables <rounds>\n", stderr);
    return 2;
  }
  const size_t spacings[] = {KIB4, MIB2, GIB1};
  for (int r = 0; r < rounds; r++)
    for (int k = 0; k < 3; k++) run(spacings[(r + k) % 3], r);
  return 0;
}
