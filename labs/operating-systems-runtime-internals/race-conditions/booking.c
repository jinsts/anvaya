// booking.c: two threads try to book the last seat at the same moment, many
// times over. Each trial resets seats to 1, releases both threads together
// through a barrier, and each thread runs check-then-act: if it reads at
// least one seat left, it writes back one fewer and counts a booking. Every
// shared access is a relaxed atomic load or store, so the program has no
// data race in C's sense; the check and the act are still two steps. Three
// variants rotate in blocks of 1,000 trials: "adjacent" acts right after the
// check; "work" spins through 2,000 empty loop iterations between them, as a
// real booking would do some work; "locked" does the same work but holds a
// mutex around check, work and act. It prints, per variant and round:
//
//   variant,round,trials,oversold,singleBooking
//
// where oversold counts trials in which both threads booked the one seat.
// Usage: ./booking <trials per variant per round> <rounds>
#define _GNU_SOURCE
#include <pthread.h>
#include <sched.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>

static atomic_int seats;
static atomic_int booked[2];
static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static pthread_barrier_t start, finish;
enum { ADJACENT, WORK, LOCKED, VARIANTS };
static const char *names[VARIANTS] = {"adjacent", "work", "locked"};
static int trials, variant;
static atomic_int stop;

static void book(int me) {
  if (variant == LOCKED) pthread_mutex_lock(&lock);
  int left = atomic_load_explicit(&seats, memory_order_relaxed);
  if (left >= 1) {
    if (variant != ADJACENT)
      for (volatile int i = 0; i < 2000; i++) {
      }
    atomic_store_explicit(&seats, left - 1, memory_order_relaxed);
    atomic_store_explicit(&booked[me], 1, memory_order_relaxed);
  }
  if (variant == LOCKED) pthread_mutex_unlock(&lock);
}

static void *worker(void *arg) {
  int me = (int)(long)arg;
  cpu_set_t set;
  CPU_ZERO(&set);
  CPU_SET(me, &set);
  pthread_setaffinity_np(pthread_self(), sizeof set, &set);
  for (;;) {
    pthread_barrier_wait(&start);
    if (atomic_load(&stop)) return NULL;
    book(me);
    pthread_barrier_wait(&finish);
  }
}

int main(int argc, char **argv) {
  trials = argc > 1 ? atoi(argv[1]) : 0;
  int rounds = argc > 2 ? atoi(argv[2]) : 0;
  if (trials < 1000 || trials % 1000 != 0 || rounds < 1) {
    fputs("usage: booking <trials, a multiple of 1000> <rounds>\n", stderr);
    return 2;
  }
  pthread_barrier_init(&start, NULL, 3);
  pthread_barrier_init(&finish, NULL, 3);
  pthread_t threads[2];
  for (long i = 0; i < 2; i++)
    if (pthread_create(&threads[i], NULL, worker, (void *)i) != 0) return 1;
  for (int r = 0; r < rounds; r++) {
    long oversold[VARIANTS] = {0}, single[VARIANTS] = {0};
    for (int block = 0; block < VARIANTS * trials / 1000; block++) {
      variant = (block + r) % VARIANTS;
      for (int t = 0; t < 1000; t++) {
        atomic_store(&seats, 1);
        atomic_store(&booked[0], 0);
        atomic_store(&booked[1], 0);
        pthread_barrier_wait(&start);
        pthread_barrier_wait(&finish);
        int n = atomic_load(&booked[0]) + atomic_load(&booked[1]);
        int s = atomic_load(&seats);
        if (n == 2) oversold[variant]++;
        else if (n == 1 && s == 0) single[variant]++;
        else {
          fprintf(stderr, "impossible trial: %d bookings, %d seats\n", n, s);
          return 1;
        }
      }
    }
    for (int v = 0; v < VARIANTS; v++)
      printf("%s,%d,%d,%ld,%ld\n", names[v], r, trials, oversold[v], single[v]);
    fflush(stdout);
  }
  atomic_store(&stop, 1);
  pthread_barrier_wait(&start);
  for (int i = 0; i < 2; i++) pthread_join(threads[i], NULL);
  return 0;
}
