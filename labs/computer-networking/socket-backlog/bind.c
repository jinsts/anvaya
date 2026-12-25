// Can a new server listen on a port that an old one has used? The old server
// leaves something behind on 127.0.0.1, and a new socket tries bind and listen.
#include <arpa/inet.h>
#include <errno.h>
#include <poll.h>
#include <stdio.h>
#include <string.h>
#include <sys/socket.h>
#include <unistd.h>

static struct sockaddr_in at(int port) {
  struct sockaddr_in a = {.sin_family = AF_INET, .sin_port = htons(port)};
  a.sin_addr.s_addr = htonl(INADDR_LOOPBACK);
  return a;
}

// A listening socket with one option set, or a negative errno. Port 0 asks
// for any free port.
static int listener(int port, int option) {
  int s = socket(AF_INET, SOCK_STREAM, 0), on = 1;
  if (option) setsockopt(s, SOL_SOCKET, option, &on, sizeof on);
  struct sockaddr_in a = at(port);
  if (bind(s, (struct sockaddr *)&a, sizeof a) || listen(s, 100)) {
    int error = errno;
    close(s);
    return -error;
  }
  return s;
}

static int port_of(int s) {
  struct sockaddr_in a;
  socklen_t size = sizeof a;
  getsockname(s, (struct sockaddr *)&a, &size);
  return ntohs(a.sin_port);
}

static int client(int port) {
  int s = socket(AF_INET, SOCK_STREAM, 0);
  struct sockaddr_in a = at(port);
  connect(s, (struct sockaddr *)&a, sizeof a);
  return s;
}

enum left { TIME_WAIT, CONNECTION, LISTENER };

static const char *attempt(enum left left, int old_option, int new_option) {
  int old = listener(0, old_option), port = port_of(old), served = -1, c = -1;
  char byte;
  if (left != LISTENER) {
    c = client(port);
    served = accept(old, NULL, NULL);
    close(old);
  }
  if (left == TIME_WAIT) {
    // The server closes first, and then the client.
    close(served);
    while (read(c, &byte, 1) > 0) {}
    close(c);
    usleep(10000);
  }
  int s = listener(port, new_option);
  if (s >= 0) close(s);
  if (left == CONNECTION) close(c), close(served);
  if (left == LISTENER) close(old);
  return s >= 0 ? "listens" : s == -EADDRINUSE ? "EADDRINUSE" : strerror(-s);
}

// Two listeners share a port. Does each get some of 64 connections?
static void share(void) {
  int first = listener(0, SO_REUSEPORT), port = port_of(first);
  int second = listener(port, SO_REUSEPORT), got[2] = {0, 0};
  for (int i = 0; i < 64; i++) {
    int c = client(port);
    struct pollfd both[2] = {{first, POLLIN, 0}, {second, POLLIN, 0}};
    poll(both, 2, 1000);
    int which = both[0].revents ? 0 : 1;
    close(accept(both[which].fd, NULL, NULL));
    close(c);
    got[which]++;
  }
  printf("64 connections: %s\n",
         got[0] && got[1] ? "each listener got some" : "one got them all");
}

int main(void) {
  const char *left[] = {"TIME-WAIT", "open connection", "listening socket"};
  const struct { const char *name; int old, new; } options[] = {
      {"none", 0, 0},
      {"new SO_REUSEADDR", 0, SO_REUSEADDR},
      {"both SO_REUSEADDR", SO_REUSEADDR, SO_REUSEADDR},
      {"both SO_REUSEPORT", SO_REUSEPORT, SO_REUSEPORT},
  };
  for (int l = 0; l < 3; l++)
    for (int o = 0; o < 4; o++)
      printf("%s, %s: %s\n", left[l], options[o].name,
             attempt(l, options[o].old, options[o].new));
  share();
}
