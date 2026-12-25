// What each call returns while two ends of a connection close it, and what
// becomes of an answer that a server sends before it has read the request.
#include <arpa/inet.h>
#include <errno.h>
#include <pthread.h>
#include <signal.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <sys/socket.h>
#include <unistd.h>

static int listener;
static struct sockaddr_in address;
static char data[8000000];

static const char *name(int error) {
  switch (error) {
  case EAGAIN: return "waits";
  case EPIPE: return "EPIPE";
  case ECONNRESET: return "ECONNRESET";
  default: return strerror(error);
  }
}

static int dial(void) {
  int fd = socket(AF_INET, SOCK_STREAM, 0);
  if (connect(fd, (struct sockaddr *)&address, sizeof address)) abort();
  return fd;
}

// Makes the calls of one script, such as "client write 5".
static void play(const char *title, const char **steps) {
  int client = dial(), server = accept(listener, NULL, NULL);
  printf("# %s\n", title);
  for (; *steps; steps++) {
    int fd = (*steps)[0] == 'c' ? client : server;
    const char *call = *steps + strlen("client ");
    long result;
    if (*call == 'w')
      // Without this flag, EPIPE comes with a signal that ends the program.
      result = send(fd, data, (size_t)atoi(call + 6), MSG_NOSIGNAL);
    else if (*call == 'r')
      result = recv(fd, data, sizeof data, MSG_DONTWAIT);
    else if (*call == 's')
      result = shutdown(fd, SHUT_WR);
    else
      result = close(fd);
    printf("%s: ", *steps);
    if (result < 0) printf("%s\n", name(errno));
    else if (*call == 's' || *call == 'c') printf("ok\n");
    else if (result == 0) printf("end\n");
    else printf("%ld\n", result);
    usleep(1000); // what it sent arrives before the next step
  }
}

enum mode { ALL_READ, UNREAD, DRAIN };

// Answers after the first read. Then it closes, or it first ends only its own
// direction and reads what the client still sends.
static void *answer(void *argument) {
  enum mode mode = *(enum mode *)argument;
  static char request[65536];
  int fd = accept(listener, NULL, NULL);
  if (recv(fd, request, sizeof request, 0) <= 0) abort();
  if (send(fd, "too large", 9, MSG_NOSIGNAL) != 9) abort();
  // Waits until more has arrived, so that it surely closes with unread data.
  if (mode == UNREAD && recv(fd, request, 1, MSG_PEEK) != 1) abort();
  if (mode == DRAIN) {
    shutdown(fd, SHUT_WR);
    while (recv(fd, request, sizeof request, 0) > 0) {}
  }
  close(fd);
  return NULL;
}

static void upload(size_t size, enum mode mode) {
  pthread_t thread;
  pthread_create(&thread, NULL, answer, &mode);
  int fd = dial();
  size_t sent = 0;
  ssize_t n = 0;
  while (sent < size && (n = send(fd, data, size - sent, MSG_NOSIGNAL)) > 0)
    sent += (size_t)n;
  printf("%zu bytes, server %s: ", size, mode == DRAIN ? "drains" : "closes");
  if (sent < size) printf("write fails with %s", name(errno));
  else printf("write succeeds");
  n = recv(fd, data, 9, MSG_WAITALL);
  if (n < 0) printf(", read fails with %s\n", name(errno));
  else printf(", then read returns the %zd bytes of the answer\n", n);
  shutdown(fd, SHUT_WR);
  pthread_join(thread, NULL);
  close(fd);
}

int main(void) {
  socklen_t size = sizeof address;
  address.sin_family = AF_INET;
  address.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  listener = socket(AF_INET, SOCK_STREAM, 0);
  if (bind(listener, (struct sockaddr *)&address, size)) abort();
  if (listen(listener, 5)) abort();
  getsockname(listener, (struct sockaddr *)&address, &size);

  play("half-close", (const char *[]){
      "client write 100", "client shutdown", "server read", "server read",
      "server write 300", "server close", "client read", "client read",
      "client close", NULL});
  play("write after close", (const char *[]){
      "server close", "client write 100", "client write 100", "client read",
      NULL});
  play("unread data", (const char *[]){
      "client write 100", "server write 9", "server close",
      "client write 100", "client read", "client read", NULL});
  printf("# early answer\n");
  upload(1000, ALL_READ);
  upload(sizeof data, UNREAD);
  upload(sizeof data, DRAIN);
}
