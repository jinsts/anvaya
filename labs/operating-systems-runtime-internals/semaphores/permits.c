// permits.c: a counting semaphore and two kinds of reader-writer lock.
//
// Part 1: six threads each enter a section guarded by a semaphore of two
// permits 2,000 times; the section counts how many threads are inside and
// keeps the largest count seen.
//
// Part 2: three reader threads take a pthread read-write lock over and over,
// overlapping one another, while one writer asks for it once, 20 ms after
// they start. The readers stop by themselves after 300 ms. Each run counts
// the reads that finished while the writer waited, and whether the writer got
// the lock only after the readers had stopped. It runs once with glibc's
// default kind, which prefers readers, and once with
// PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP, alternating each round.
//
// It prints:
//   semaphore,round,permits,threads,entries,maxInside
//   rwlock,round,kind,readsWhileWriterWaited,writerAfterReadersStopped
//
// Usage: ./permits <rounds>
#define _GNU_SOURCE
#include <pthread.h>
#include <semaphore.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <time.h>

enum { THREADS = 6, PERMITS = 2, ENTRIES = 2000, READERS = 3 };

static sem_t sem;
static atomic_int inside, max_inside;

static void spin(int n) {
  for (volatile int i = 0; i < n; i++) {
  }
}

static void *entrant(void *arg) {
  (void)arg;
  for (int i = 0; i < ENTRIES; i++) {
    sem_wait(&sem);
    int now = atomic_fetch_add(&inside, 1) + 1;
    int seen = atomic_load(&max_inside);
    while (now > seen && !atomic_compare_exchange_weak(&max_inside, &seen, now)) {
    }
    spin(200);
    atomic_fetch_sub(&inside, 1);
    sem_post(&sem);
  }
  return NULL;
}

static pthread_rwlock_t rw;
static atomic_int stop_readers, writer_waiting, writer_done;
static atomic_long reads_while_waiting;

static double ms(void) {
  struct timespec t;
  clock_gettime(CLOCK_MONOTONIC, &t);
  return t.tv_sec * 1e3 + t.tv_nsec / 1e6;
}

static void *reader(void *arg) {
  double end = *(double *)arg;
  while (ms() < end && !atomic_load(&writer_done)) {
    pthread_rwlock_rdlock(&rw);
    spin(20000);
    pthread_rwlock_unlock(&rw);
    if (atomic_load(&writer_waiting)) atomic_fetch_add(&reads_while_waiting, 1);
  }
  atomic_store(&stop_readers, 1);
  return NULL;
}

static int rwlock_run(int kind) {
  pthread_rwlockattr_t attr;
  pthread_rwlockattr_init(&attr);
  pthread_rwlockattr_setkind_np(&attr, kind);
  pthread_rwlock_init(&rw, &attr);
  atomic_store(&stop_readers, 0);
  atomic_store(&writer_waiting, 0);
  atomic_store(&writer_done, 0);
  atomic_store(&reads_while_waiting, 0);
  double start = ms(), end = start + 300;
  pthread_t ids[READERS];
  for (int i = 0; i < READERS; i++)
    if (pthread_create(&ids[i], NULL, reader, &end) != 0) exit(1);
  while (ms() < start + 20) {
  }
  atomic_store(&writer_waiting, 1);
  pthread_rwlock_wrlock(&rw);
  int after_stop = atomic_load(&stop_readers);
  atomic_store(&writer_waiting, 0);
  atomic_store(&writer_done, 1);
  pthread_rwlock_unlock(&rw);
  for (int i = 0; i < READERS; i++) pthread_join(ids[i], NULL);
  pthread_rwlock_destroy(&rw);
  pthread_rwlockattr_destroy(&attr);
  return after_stop;
}

int main(int argc, char **argv) {
  int rounds = argc > 1 ? atoi(argv[1]) : 0;
  if (rounds < 1) {
    fputs("usage: permits <rounds>\n", stderr);
    return 2;
  }
  for (int r = 0; r < rounds; r++) {
    sem_init(&sem, 0, PERMITS);
    atomic_store(&inside, 0);
    atomic_store(&max_inside, 0);
    pthread_t ids[THREADS];
    for (int t = 0; t < THREADS; t++)
      if (pthread_create(&ids[t], NULL, entrant, NULL) != 0) return 1;
    for (int t = 0; t < THREADS; t++) pthread_join(ids[t], NULL);
    sem_destroy(&sem);
    printf("semaphore,%d,%d,%d,%d,%d\n", r, PERMITS, THREADS,
           THREADS * ENTRIES, atomic_load(&max_inside));
    const int kinds[2] = {PTHREAD_RWLOCK_PREFER_READER_NP,
                          PTHREAD_RWLOCK_PREFER_WRITER_NONRECURSIVE_NP};
    const char *names[2] = {"prefer-reader", "prefer-writer"};
    for (int k = 0; k < 2; k++) {
      int kind = (k + r) % 2;
      int after = rwlock_run(kinds[kind]);
      printf("rwlock,%d,%s,%ld,%d\n", r, names[kind],
             atomic_load(&reads_while_waiting), after);
    }
    fflush(stdout);
  }
  return 0;
}
