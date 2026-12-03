// ring.c: one batch of reads through io_uring, with the raw system calls
// (no liburing). It sets up a ring of 8 submission entries, writes a 16 KiB
// file, queues four reads of it and a no-op, submits all five with one
// io_uring_enter call that waits for five completions, and reads the
// completion queue. It also fills the submission queue to show it holds 8.
// It prints:
//
//   setup,<sq entries>,<cq entries>
//   enter,<calls>,<submitted>
//   completion,<position>,<user data>,<result>
//   sq-full,<entries queued before the queue was full>
//
// or "unavailable,<error>" if this kernel refuses io_uring. The completion
// order is whatever the kernel produced, which io_uring does not promise.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <linux/io_uring.h>
#include <stdatomic.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/mman.h>
#include <sys/syscall.h>
#include <unistd.h>

enum { ENTRIES = 8, BLOCK = 4096, READS = 4 };

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static struct io_uring_params p;
static _Atomic unsigned *sq_head, *sq_tail;
static unsigned sq_mask, *sq_array, queued;
static struct io_uring_sqe *sqes;
static int fd;
static char buffers[READS][BLOCK];

// Queues one entry at the submission queue's tail; returns 0 if the queue is
// full. A read takes block `index` of the file into buffer `index`.
static int push(int op, unsigned long long user_data, int index) {
  unsigned tail = atomic_load_explicit(sq_tail, memory_order_relaxed);
  unsigned head = atomic_load_explicit(sq_head, memory_order_acquire);
  if (tail - head >= p.sq_entries) return 0;
  struct io_uring_sqe *e = &sqes[tail & sq_mask];
  memset(e, 0, sizeof *e);
  e->opcode = (unsigned char)op;
  e->user_data = user_data;
  if (op == IORING_OP_READ) {
    e->fd = fd;
    e->addr = (unsigned long long)(unsigned long)buffers[index];
    e->len = index == READS - 1 ? 100 : BLOCK;
    e->off = (unsigned long long)index * BLOCK;
  }
  sq_array[tail & sq_mask] = tail & sq_mask;
  atomic_store_explicit(sq_tail, tail + 1, memory_order_release);
  queued++;
  return 1;
}

int main(void) {
  memset(&p, 0, sizeof p);
  int ring = (int)syscall(SYS_io_uring_setup, ENTRIES, &p);
  if (ring < 0) {
    printf("unavailable,%s\n", strerror(errno));
    return 0;
  }
  printf("setup,%u,%u\n", p.sq_entries, p.cq_entries);

  size_t sq_size = p.sq_off.array + p.sq_entries * sizeof(unsigned);
  size_t cq_size = p.cq_off.cqes + p.cq_entries * sizeof(struct io_uring_cqe);
  char *sq = mmap(NULL, sq_size, PROT_READ | PROT_WRITE, MAP_SHARED | MAP_POPULATE,
                  ring, IORING_OFF_SQ_RING);
  char *cq = mmap(NULL, cq_size, PROT_READ | PROT_WRITE, MAP_SHARED | MAP_POPULATE,
                  ring, IORING_OFF_CQ_RING);
  sqes =
      mmap(NULL, p.sq_entries * sizeof(struct io_uring_sqe),
           PROT_READ | PROT_WRITE, MAP_SHARED | MAP_POPULATE, ring,
           IORING_OFF_SQES);
  if (sq == MAP_FAILED || cq == MAP_FAILED || sqes == MAP_FAILED) fail("mmap");
  sq_head = (_Atomic unsigned *)(sq + p.sq_off.head);
  sq_tail = (_Atomic unsigned *)(sq + p.sq_off.tail);
  sq_mask = *(unsigned *)(sq + p.sq_off.ring_mask);
  sq_array = (unsigned *)(sq + p.sq_off.array);
  _Atomic unsigned *cq_head = (_Atomic unsigned *)(cq + p.cq_off.head);
  _Atomic unsigned *cq_tail = (_Atomic unsigned *)(cq + p.cq_off.tail);
  unsigned cq_mask = *(unsigned *)(cq + p.cq_off.ring_mask);
  struct io_uring_cqe *cqes = (struct io_uring_cqe *)(cq + p.cq_off.cqes);

  fd = open("ring.dat", O_RDWR | O_CREAT | O_TRUNC, 0600);
  if (fd < 0) fail("open");
  static char data[READS * BLOCK];
  for (int i = 0; i < READS * BLOCK; i++) data[i] = (char)('a' + i / BLOCK);
  if (write(fd, data, sizeof data) != (ssize_t)sizeof data) fail("write");

  for (int i = 0; i < READS; i++) push(IORING_OP_READ, (unsigned long long)i + 1, i);
  push(IORING_OP_NOP, 5, 0);
  int calls = 0;
  int submitted = (int)syscall(SYS_io_uring_enter, ring, queued, queued,
                               IORING_ENTER_GETEVENTS, NULL, 0);
  calls++;
  if (submitted < 0) fail("io_uring_enter");
  printf("enter,%d,%d\n", calls, submitted);

  unsigned head = atomic_load_explicit(cq_head, memory_order_relaxed);
  unsigned tail = atomic_load_explicit(cq_tail, memory_order_acquire);
  int position = 0;
  for (; head != tail; head++) {
    struct io_uring_cqe *c = &cqes[head & cq_mask];
    printf("completion,%d,%llu,%d\n", ++position,
           (unsigned long long)c->user_data, c->res);
    if (c->user_data >= 1 && c->user_data <= READS && c->res > 0 &&
        buffers[c->user_data - 1][0] != (char)('a' + c->user_data - 1))
      fail("wrong data");
  }
  atomic_store_explicit(cq_head, head, memory_order_release);

  // Fill the submission queue without submitting.
  queued = 0;
  while (push(IORING_OP_NOP, 100, 0)) {
  }
  printf("sq-full,%u\n", queued);
  unlink("ring.dat");
  return 0;
}
