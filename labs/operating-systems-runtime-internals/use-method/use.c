// use.c: the CPU's utilization and saturation on this host under three
// loads, read the way the USE method's Linux checklist reads them. For each
// phase it starts N threads that spin, waits a moment, then over one window
// samples:
//
//   utilization  busy share of all CPUs, from /proc/stat's "cpu" line
//                (everything but idle and iowait)
//   runnable     the average of /proc/stat's procs_running, sampled every
//                20 ms (it counts running and waiting threads, and this
//                program's own sampling thread)
//   pressure     the share of the window in which some task waited for a
//                CPU, from /proc/pressure/cpu's "some" total
//
//   use [window ms]
//
// Prints:
//
//   cpus,<online CPUs>
//   phase,<busy threads>,<utilization %>,<runnable x100>,<pressure %>
//
// with pressure -1 where /proc/pressure/cpu is missing. CPU errors, the
// third USE metric, have no counter here and are not printed.
#define _GNU_SOURCE
#include <pthread.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>
#include <unistd.h>

static atomic_int stop;

static void *spin(void *arg) {
  (void)arg;
  volatile unsigned x = 0;
  while (!atomic_load_explicit(&stop, memory_order_relaxed)) x++;
  return NULL;
}

static void cpu_times(unsigned long long *busy, unsigned long long *total) {
  unsigned long long v[10] = {0};
  FILE *f = fopen("/proc/stat", "r");
  if (!f) exit(1);
  if (fscanf(f, "cpu %llu %llu %llu %llu %llu %llu %llu %llu %llu %llu", &v[0],
             &v[1], &v[2], &v[3], &v[4], &v[5], &v[6], &v[7], &v[8],
             &v[9]) < 8)
    exit(1);
  fclose(f);
  // user nice system idle iowait irq softirq steal guest guest_nice; guest
  // time is already counted in user and nice.
  *total = v[0] + v[1] + v[2] + v[3] + v[4] + v[5] + v[6] + v[7];
  *busy = *total - v[3] - v[4];
}

static long procs_running(void) {
  char line[256];
  long n = -1;
  FILE *f = fopen("/proc/stat", "r");
  if (!f) return -1;
  while (fgets(line, sizeof line, f))
    if (sscanf(line, "procs_running %ld", &n) == 1) break;
  fclose(f);
  return n;
}

static long long pressure_us(void) {
  FILE *f = fopen("/proc/pressure/cpu", "r");
  if (!f) return -1;
  long long total = -1;
  char line[256];
  while (fgets(line, sizeof line, f))
    if (!strncmp(line, "some ", 5)) {
      char *t = strstr(line, "total=");
      if (t) total = atoll(t + 6);
    }
  fclose(f);
  return total;
}

static void sleep_ms(long ms) {
  struct timespec t = {ms / 1000, (ms % 1000) * 1000000L};
  nanosleep(&t, NULL);
}

int main(int argc, char **argv) {
  long window = argc > 1 ? atol(argv[1]) : 1000;
  if (window < 100) window = 100;
  long cpus = sysconf(_SC_NPROCESSORS_ONLN);
  printf("cpus,%ld\n", cpus);
  const int loads[] = {0, (int)(cpus / 2), (int)(cpus * 2)};
  for (size_t p = 0; p < sizeof loads / sizeof *loads; p++) {
    int n = loads[p];
    pthread_t *t = calloc((size_t)(n ? n : 1), sizeof *t);
    atomic_store(&stop, 0);
    for (int i = 0; i < n; i++) pthread_create(&t[i], NULL, spin, NULL);
    sleep_ms(200);
    unsigned long long b0, t0, b1, t1;
    long long p0 = pressure_us();
    cpu_times(&b0, &t0);
    long samples = 0, sum = 0;
    for (long ms = 0; ms < window; ms += 20) {
      sum += procs_running();
      samples++;
      sleep_ms(20);
    }
    cpu_times(&b1, &t1);
    long long p1 = pressure_us();
    atomic_store(&stop, 1);
    for (int i = 0; i < n; i++) pthread_join(t[i], NULL);
    free(t);
    double util = t1 > t0 ? 100.0 * (double)(b1 - b0) / (double)(t1 - t0) : 0;
    long pressure = p0 < 0 || p1 < 0 ? -1 : (long)((p1 - p0) / (window * 10));
    if (pressure > 100) pressure = 100; // the window is timed loosely
    printf("phase,%d,%.0f,%ld,%ld\n", n, util, sum * 100 / samples, pressure);
    fflush(stdout);
    sleep_ms(500);
  }
  return 0;
}
