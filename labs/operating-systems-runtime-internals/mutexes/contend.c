// contend.c: what a pthread mutex costs as more threads want it. In each
// run, T threads (1, 2, 4 or 8, in an order that rotates every round) each
// lock one shared mutex, add 1 to a shared counter and unlock, N times. The
// threads start together at a barrier. The run checks the counter equals T × N and reads the process's voluntary and
// involuntary context switches from getrusage before and after. It prints
// one line per run:
//
//   threads,round,lockPairs,nsPerPair,voluntary,involuntary
//
// where nsPerPair is the run's wall-clock time divided by all T × N
// lock-unlock pairs. Usage: ./contend <N per thread> <rounds> [threads]
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <sys/resource.h>
#include <time.h>

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static pthread_barrier_t go;
static long counter, per_thread;

static void *worker(void *arg) {
  (void)arg;
  pthread_barrier_wait(&go);
  for (long i = 0; i < per_thread; i++) {
    pthread_mutex_lock(&lock);
    counter++;
    pthread_mutex_unlock(&lock);
  }
  return NULL;
}

static double now(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec * 1e9 + t.tv_nsec;
}

static void run(int threads, int round) {
  pthread_t ids[8];
  struct rusage before, after;
  counter = 0;
  pthread_barrier_init(&go, NULL, threads);
  getrusage(RUSAGE_SELF, &before);
  double start = now();
  for (int t = 0; t < threads; t++)
    if (pthread_create(&ids[t], NULL, worker, NULL) != 0) exit(1);
  for (int t = 0; t < threads; t++) pthread_join(ids[t], NULL);
  pthread_barrier_destroy(&go);
  double elapsed = now() - start;
  getrusage(RUSAGE_SELF, &after);
  long pairs = threads * per_thread;
  if (counter != pairs) {
    fprintf(stderr, "counter %ld, expected %ld\n", counter, pairs);
    exit(1);
  }
  printf("%d,%d,%ld,%.1f,%ld,%ld\n", threads, round, pairs, elapsed / pairs,
         after.ru_nvcsw - before.ru_nvcsw, after.ru_nivcsw - before.ru_nivcsw);
  fflush(stdout);
}

int main(int argc, char **argv) {
  per_thread = argc > 1 ? atol(argv[1]) : 0;
  int rounds = argc > 2 ? atoi(argv[2]) : 0;
  int only = argc > 3 ? atoi(argv[3]) : 0;
  if (per_thread < 1 || rounds < 1) {
    fputs("usage: contend <lock pairs per thread> <rounds> [threads]\n", stderr);
    return 2;
  }
  const int counts[] = {1, 2, 4, 8};
  for (int r = 0; r < rounds; r++)
    for (int k = 0; k < 4; k++) {
      int threads = counts[(k + r) % 4];
      if (!only || threads == only) run(threads, r);
    }
  return 0;
}
