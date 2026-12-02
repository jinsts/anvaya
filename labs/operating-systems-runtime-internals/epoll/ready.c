// ready.c: level- and edge-triggered readiness on a pipe. Each run writes
// 10 KiB into a fresh non-blocking pipe at once, then loops: epoll_wait with
// a 50 ms timeout, and for each report a handler that reads at most 1 KiB
// (or, in the drain variant, reads until EAGAIN). It stops when epoll_wait
// times out with nothing ready, and prints how many times the descriptor was
// reported, the bytes read and the bytes left in the pipe:
//
//   mode,reports,bytesRead,bytesLeft
//
// It also shows a read on an empty non-blocking pipe. Every count follows
// from epoll's rules, not from timing, so the output is the same on every
// run.
#define _GNU_SOURCE
#include <errno.h>
#include <fcntl.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/epoll.h>
#include <sys/ioctl.h>
#include <unistd.h>

enum { TOTAL = 10 * 1024, CHUNK = 1024 };

static void fail(const char *what) {
  perror(what);
  exit(1);
}

static void run(const char *name, unsigned flags, int drain) {
  int p[2];
  if (pipe2(p, O_NONBLOCK) != 0) fail("pipe2");
  static char data[TOTAL];
  memset(data, 'x', sizeof data);
  if (write(p[1], data, TOTAL) != TOTAL) fail("write");
  int ep = epoll_create1(0);
  if (ep < 0) fail("epoll_create1");
  struct epoll_event ev = {.events = EPOLLIN | flags, .data.fd = p[0]};
  if (epoll_ctl(ep, EPOLL_CTL_ADD, p[0], &ev) != 0) fail("epoll_ctl");
  int reports = 0;
  long got = 0;
  char buf[CHUNK];
  for (;;) {
    struct epoll_event out;
    int n = epoll_wait(ep, &out, 1, 50);
    if (n < 0) fail("epoll_wait");
    if (n == 0) break;
    reports++;
    do {
      ssize_t r = read(p[0], buf, sizeof buf);
      if (r < 0 && errno == EAGAIN) break;
      if (r < 0) fail("read");
      got += r;
    } while (drain);
    if (reports > 100) break;
  }
  int left = 0;
  if (ioctl(p[0], FIONREAD, &left) != 0) fail("FIONREAD");
  printf("%s,%d,%ld,%d\n", name, reports, got, left);
  close(ep);
  close(p[0]);
  close(p[1]);
}

int main(void) {
  int p[2];
  if (pipe2(p, O_NONBLOCK) != 0) fail("pipe2");
  char c;
  ssize_t r = read(p[0], &c, 1);
  printf("read on an empty non-blocking pipe: %zd, %s\n", r,
         r < 0 && errno == EAGAIN ? "EAGAIN" : strerror(errno));
  close(p[0]);
  close(p[1]);
  run("level", 0, 0);
  run("edge", EPOLLET, 0);
  run("edge-drain", EPOLLET, 1);
  return 0;
}
