// buffer.c: a bounded queue guarded by one mutex and two condition
// variables, with one producer and three consumers. The producer puts the
// numbers 1 to N, waiting on "not full" while the queue holds CAPACITY items;
// each consumer takes items, waiting on "not empty" while the queue is empty,
// until it takes a stop marker. Every wait sits in a while loop, and each
// time a consumer returns from pthread_cond_wait to find the queue still
// empty it counts an "empty wakeup": with an if instead of a while, that
// consumer would have taken from an empty queue. The run checks that every
// number was taken exactly once. It prints one line per round:
//
//   round,items,capacity,emptyWakeups,consumerWaits,producerWaits
//
// Usage: ./buffer <items> <rounds>
#define _GNU_SOURCE
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>

enum { CAPACITY = 4, CONSUMERS = 3, STOP = -1 };

static pthread_mutex_t lock = PTHREAD_MUTEX_INITIALIZER;
static pthread_cond_t not_empty = PTHREAD_COND_INITIALIZER;
static pthread_cond_t not_full = PTHREAD_COND_INITIALIZER;
static long queue[CAPACITY];
static int head, count;
static long items, empty_wakeups, consumer_waits, producer_waits;
static char *seen;

static void put(long value) {
  pthread_mutex_lock(&lock);
  while (count == CAPACITY) {
    producer_waits++;
    pthread_cond_wait(&not_full, &lock);
  }
  queue[(head + count) % CAPACITY] = value;
  count++;
  pthread_cond_signal(&not_empty);
  pthread_mutex_unlock(&lock);
}

static long take(void) {
  pthread_mutex_lock(&lock);
  int waited = 0;
  while (count == 0) {
    if (waited) empty_wakeups++;
    consumer_waits++;
    pthread_cond_wait(&not_empty, &lock);
    waited = 1;
  }
  long value = queue[head];
  head = (head + 1) % CAPACITY;
  count--;
  pthread_cond_signal(&not_full);
  pthread_mutex_unlock(&lock);
  return value;
}

static void *consumer(void *arg) {
  (void)arg;
  for (;;) {
    long v = take();
    if (v == STOP) return NULL;
    if (v < 1 || v > items || seen[v]) {
      fprintf(stderr, "bad or repeated item %ld\n", v);
      exit(1);
    }
    seen[v] = 1;
  }
}

int main(int argc, char **argv) {
  items = argc > 1 ? atol(argv[1]) : 0;
  int rounds = argc > 2 ? atoi(argv[2]) : 0;
  if (items < 1 || rounds < 1) {
    fputs("usage: buffer <items> <rounds>\n", stderr);
    return 2;
  }
  for (int r = 0; r < rounds; r++) {
    seen = calloc(items + 1, 1);
    head = count = 0;
    empty_wakeups = consumer_waits = producer_waits = 0;
    pthread_t ids[CONSUMERS];
    for (int c = 0; c < CONSUMERS; c++)
      if (pthread_create(&ids[c], NULL, consumer, NULL) != 0) return 1;
    for (long v = 1; v <= items; v++) put(v);
    for (int c = 0; c < CONSUMERS; c++) put(STOP);
    for (int c = 0; c < CONSUMERS; c++) pthread_join(ids[c], NULL);
    for (long v = 1; v <= items; v++)
      if (!seen[v]) {
        fprintf(stderr, "item %ld never taken\n", v);
        return 1;
      }
    free(seen);
    printf("%d,%ld,%d,%ld,%ld,%ld\n", r, items, CAPACITY, empty_wakeups,
           consumer_waits, producer_waits);
    fflush(stdout);
  }
  return 0;
}
