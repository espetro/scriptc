/* The WASI backend of the platform readiness contract (scr_platform.h):
 * poll(2) for fd readiness, deadline-checked timers. This is the LIVE
 * wasi poller behind scr_net.c and scr_dgram.c on wasm32-wasi* targets
 * (native-toolchain.ts links it alongside the other backends whenever
 * those units compile; each TU is empty off its platform).
 *
 * Design notes:
 * - wasi-libc has no kernel-aggregating readiness object: no epoll, no
 *   kqueue, no eventfd — its poll(2) is itself a userspace emulation over
 *   wasi:io/poll subscriptions. Two consequences shape this backend:
 *
 *   1. scrp_poller_fd returns -1. There is no fd that turns readable when
 *      an arbitrary watched socket does, and no userspace trick can
 *      manufacture one: poll(2) is the multiplexing primitive, not an
 *      object it multiplexes. The loop core's documented fallback caps
 *      the idle sleep at SCR_SIGNAL_POLL_MS (50ms), so socket events are
 *      observed at the next turn's drain with up to ~50ms of additional
 *      latency. That is correct-but-degraded BY DESIGN for this first
 *      increment; the proper fix is a deliberate core-seam extension
 *      letting a backend contribute its full interest set to the core's
 *      own poll(2) sleep (wasi-libc poll handles arbitrary fd sets fine),
 *      not a fake aggregation object.
 *
 *   2. Timers need no kernel object either: scrp_drain deadline-checks
 *      the heap directly. Timer delivery inherits the same 50ms bound,
 *      which already subsume the unit idle-timers' granularity here.
 *
 * - Everything else — the fd -> (mask, udata) interest table, the
 *   deadline min-heap with its open-addressed key index, first-armed-
 *   first-fire tie order — mirrors scr_loop_epoll.c verbatim, because the
 *   contract's semantics are the same regardless of how readiness is
 *   observed: EOF/error reports as READABLE (plus WRITABLE when write
 *   interest is armed) and the units learn the truth from read()==0 /
 *   errno, exactly as on epoll and kqueue.
 * - Units must scrp_forget a watched fd before close(2). poll holds no
 *   kernel state, so a missed forget cannot corrupt kernel tables the
 *   way it can under epoll — but fd-number reuse would re-key interest
 *   onto the wrong object exactly as there, so the obligation stands.
 */
#if defined(__wasi__)

#include "scr_platform.h"

#include <math.h>
#include <poll.h>
#include <stdint.h>
#include <stdlib.h>
#include <string.h>
#include <time.h>

typedef struct {
  int fd;        /* watched fd */
  unsigned mask; /* SCRP_READABLE|SCRP_WRITABLE */
  void *udata;   /* delivery tag */
} ScrpEntry;

typedef struct {
  double deadline; /* CLOCK_MONOTONIC milliseconds */
  uint64_t seq;    /* arm order: equal deadlines fire first-armed first */
  void *key;
  void *udata;
} ScrpTimer;

typedef struct {
  void *key;
  size_t idx; /* the key's heap index */
} ScrpKeySlot;

struct ScrPoller {
  ScrpEntry *entries;
  size_t n, cap;
  size_t *slot_of_fd; /* fd -> entry index + 1 (0: unwatched) */
  size_t fd_cap;
  ScrpTimer *heap;
  size_t nt, heap_cap;
  ScrpKeySlot *key_slots; /* open addressing over keys (key NULL: empty) */
  size_t key_cap;       /* power of two */
  uint64_t seq;
};

static ScrpEntry *scrp_find_fd(ScrPoller *p, int fd) {
  if (fd < 0 || (size_t)fd >= p->fd_cap || p->slot_of_fd[fd] == 0) return NULL;
  return &p->entries[p->slot_of_fd[fd] - 1];
}

static void scrp_remove(ScrPoller *p, ScrpEntry *e) {
  size_t i = (size_t)(e - p->entries);
  p->slot_of_fd[e->fd] = 0;
  p->n--;
  if (i != p->n) {
    p->entries[i] = p->entries[p->n];
    p->slot_of_fd[p->entries[i].fd] = i + 1;
  }
}

static bool scrp_push(ScrPoller *p, ScrpEntry e) {
  if ((size_t)e.fd >= p->fd_cap) {
    size_t cap = p->fd_cap == 0 ? 64 : p->fd_cap;
    while (cap <= (size_t)e.fd) cap *= 2;
    size_t *grown = realloc(p->slot_of_fd, cap * sizeof *grown);
    if (grown == NULL) return false;
    memset(grown + p->fd_cap, 0, (cap - p->fd_cap) * sizeof *grown);
    p->slot_of_fd = grown;
    p->fd_cap = cap;
  }
  if (p->n == p->cap) {
    size_t cap = p->cap == 0 ? 16 : p->cap * 2;
    ScrpEntry *grown = realloc(p->entries, cap * sizeof *grown);
    if (grown == NULL) return false;
    p->entries = grown;
    p->cap = cap;
  }
  p->entries[p->n++] = e;
  p->slot_of_fd[e.fd] = p->n;
  return true;
}

/* ── the timer heap (verbatim shape from scr_loop_epoll.c) ── */

static double scrp_now_ms(void) {
  struct timespec ts;
  clock_gettime(CLOCK_MONOTONIC, &ts);
  return (double)ts.tv_sec * 1000.0 + (double)ts.tv_nsec / 1e6;
}

static size_t scrp_key_hash(const ScrPoller *p, const void *key) {
  uintptr_t h = (uintptr_t)key;
  h ^= h >> 17;
  h *= (uintptr_t)0x9E3779B97F4A7C15ull;
  h ^= h >> 29;
  return (size_t)h & (p->key_cap - 1);
}

static size_t scrp_key_probe(const ScrPoller *p, const void *key) {
  size_t i = scrp_key_hash(p, key);
  while (p->key_slots[i].key != NULL && p->key_slots[i].key != key)
    i = (i + 1) & (p->key_cap - 1);
  return i;
}

static ScrpKeySlot *scrp_key_find(const ScrPoller *p, const void *key) {
  if (p->key_cap == 0) return NULL;
  size_t i = scrp_key_probe(p, key);
  return p->key_slots[i].key != NULL ? &p->key_slots[i] : NULL;
}

static void scrp_key_erase(ScrPoller *p, size_t i) {
  size_t mask = p->key_cap - 1;
  p->key_slots[i].key = NULL;
  for (size_t j = (i + 1) & mask; p->key_slots[j].key != NULL; j = (j + 1) & mask) {
    size_t home = scrp_key_hash(p, p->key_slots[j].key);
    if (((j - home) & mask) >= ((j - i) & mask)) {
      p->key_slots[i] = p->key_slots[j];
      p->key_slots[j].key = NULL;
      i = j;
    }
  }
}

static bool scrp_key_grow(ScrPoller *p) {
  size_t cap = p->key_cap == 0 ? 64 : p->key_cap * 2;
  ScrpKeySlot *slots = calloc(cap, sizeof *slots);
  if (slots == NULL) return false;
  free(p->key_slots);
  p->key_slots = slots;
  p->key_cap = cap;
  for (size_t h = 0; h < p->nt; h++)
    p->key_slots[scrp_key_probe(p, p->heap[h].key)] = (ScrpKeySlot){p->heap[h].key, h};
  return true;
}

static bool scrp_timer_less(const ScrpTimer *a, const ScrpTimer *b) {
  return a->deadline < b->deadline || (a->deadline == b->deadline && a->seq < b->seq);
}

static void scrp_heap_put(ScrPoller *p, size_t i, ScrpTimer t) {
  p->heap[i] = t;
  scrp_key_find(p, t.key)->idx = i;
}

static void scrp_heap_fix(ScrPoller *p, size_t i) {
  ScrpTimer t = p->heap[i];
  while (i > 0) {
    size_t parent = (i - 1) / 2;
    if (!scrp_timer_less(&t, &p->heap[parent])) break;
    scrp_heap_put(p, i, p->heap[parent]);
    i = parent;
  }
  for (;;) {
    size_t child = 2 * i + 1;
    if (child >= p->nt) break;
    if (child + 1 < p->nt && scrp_timer_less(&p->heap[child + 1], &p->heap[child])) child++;
    if (!scrp_timer_less(&p->heap[child], &t)) break;
    scrp_heap_put(p, i, p->heap[child]);
    i = child;
  }
  scrp_heap_put(p, i, t);
}

static void scrp_heap_remove(ScrPoller *p, size_t i) {
  scrp_key_erase(p, scrp_key_probe(p, p->heap[i].key));
  p->nt--;
  if (i == p->nt) return;
  p->heap[i] = p->heap[p->nt];
  scrp_heap_fix(p, i);
}

ScrPoller *scrp_poller_new(void) {
  ScrPoller *p = calloc(1, sizeof *p);
  return p; /* no kernel objects to allocate: failure is only calloc's */
}

void scrp_poller_free(ScrPoller *p) {
  if (p == NULL) return;
  free(p->entries);
  free(p->slot_of_fd);
  free(p->heap);
  free(p->key_slots);
  free(p);
}

/* No aggregating fd exists on WASI — see the design note at the top. The
 * loop core falls back to its capped sleep, which is what bounds socket
 * and unit-timer latency at ~50ms in this increment. */
int scrp_poller_fd(const ScrPoller *p) {
  (void)p;
  return -1;
}

static bool scrp_watch(ScrPoller *p, int fd, void *udata, bool on, unsigned bit) {
  ScrpEntry *e = scrp_find_fd(p, fd);
  unsigned mask = e != NULL ? e->mask : 0u;
  unsigned next = on ? (mask | bit) : (mask & ~bit);
  if (e == NULL) {
    if (next == 0) return true; /* unwatch of an unwatched fd: no-op */
    return scrp_push(p, (ScrpEntry){fd, next, udata});
  }
  if (next == 0) {
    scrp_remove(p, e);
    return true;
  }
  e->mask = next;
  e->udata = udata; /* last registration wins, both directions */
  return true;
}

bool scrp_watch_read(ScrPoller *p, int fd, void *udata, bool on) {
  return scrp_watch(p, fd, udata, on, SCRP_READABLE);
}

bool scrp_watch_write(ScrPoller *p, int fd, void *udata, bool on) {
  return scrp_watch(p, fd, udata, on, SCRP_WRITABLE);
}

void scrp_forget(ScrPoller *p, int fd) {
  ScrpEntry *e = scrp_find_fd(p, fd);
  if (e == NULL) return;
  scrp_remove(p, e);
}

bool scrp_timer_arm(ScrPoller *p, void *key, double ms, void *udata) {
  if (!(ms >= 0)) ms = 0;
  ScrpTimer t = {scrp_now_ms() + ms, p->seq++, key, udata};
  ScrpKeySlot *slot = scrp_key_find(p, key);
  if (slot != NULL) {
    size_t i = slot->idx;
    p->heap[i] = t;
    scrp_heap_fix(p, i);
    return true;
  }
  if (p->nt == p->heap_cap) {
    size_t cap = p->heap_cap == 0 ? 16 : p->heap_cap * 2;
    ScrpTimer *grown = realloc(p->heap, cap * sizeof *grown);
    if (grown == NULL) return false;
    p->heap = grown;
    p->heap_cap = cap;
  }
  if ((p->nt + 1) * 2 > p->key_cap && !scrp_key_grow(p)) return false;
  p->heap[p->nt] = t;
  p->key_slots[scrp_key_probe(p, key)] = (ScrpKeySlot){key, p->nt};
  p->nt++;
  scrp_heap_fix(p, p->nt - 1);
  return true;
}

void scrp_timer_cancel(ScrPoller *p, void *key) {
  ScrpKeySlot *slot = scrp_key_find(p, key);
  if (slot == NULL) return; /* unarmed or already fired: no-op */
  scrp_heap_remove(p, slot->idx);
}

int scrp_drain(ScrPoller *p, ScrPollerEvent *out, int max) {
  if (max <= 0) return 0;
  int filled = 0;
  if (p->n > 0) {
    /* Zero-timeout readiness harvest over the interest table. The table
     * is compact by construction, so the pollfd array copies it 1:1 —
     * poll(2) cost here is exactly the epoll backend's epoll_wait cost
     * shape, plus wasi-libc's per-fd subscription setup. */
    struct pollfd *pfds = malloc(p->n * sizeof *pfds);
    if (pfds != NULL) {
      for (size_t i = 0; i < p->n; i++) {
        short ev = 0;
        if ((p->entries[i].mask & SCRP_READABLE) != 0) ev |= POLLIN;
        if ((p->entries[i].mask & SCRP_WRITABLE) != 0) ev |= POLLOUT;
        pfds[i].fd = p->entries[i].fd;
        pfds[i].events = ev;
        pfds[i].revents = 0;
      }
      int nready = poll(pfds, (nfds_t)p->n, 0);
      if (nready > 0) {
        for (size_t i = 0; i < p->n && filled < max; i++) {
          short re = pfds[i].revents;
          if (re == 0) continue;
          ScrpEntry *e = scrp_find_fd(p, pfds[i].fd);
          if (e == NULL) continue; /* raced with forget */
          unsigned got = 0;
          if ((re & (POLLIN | POLLHUP | POLLERR | POLLNVAL)) != 0) got |= SCRP_READABLE;
          if ((re & POLLOUT) != 0 ||
              ((re & (POLLHUP | POLLERR)) != 0 && (e->mask & SCRP_WRITABLE) != 0))
            got |= SCRP_WRITABLE;
          got &= e->mask | SCRP_READABLE; /* EOF/err always reads; writes only if armed */
          if (got == 0) continue;
          out[filled].udata = e->udata;
          out[filled++].events = got;
        }
      }
      free(pfds);
    }
  }
  /* Expired one-shot timers, delivered (and disarmed) one per event slot,
   * first-armed first on ties — the epoll backend's exact semantics, with
   * the deadline scan replacing its timerfd wake. */
  double now = scrp_now_ms();
  while (p->nt > 0 && filled < max && p->heap[0].deadline <= now) {
    out[filled].udata = p->heap[0].udata;
    out[filled++].events = SCRP_TIMER;
    scrp_heap_remove(p, 0);
  }
  return filled;
}

#else /* !__wasi__ */

/* Empty TU off-WASI: the platform backends carry the POSIX/Windows
 * implementations; linking all of them everywhere is harmless. */
typedef int scr_loop_waspoll_unused;

#endif
