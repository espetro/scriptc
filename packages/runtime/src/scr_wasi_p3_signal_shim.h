/* Signal shim for the wasm32-wasip3 sysroot: wasi-libc dropped the signal
 * emulation surface there (the header hard-errors), while the preview1/2
 * sysroots and zig's sysroot still ship one. WASI hosts never deliver
 * signals to a guest in any world version, so the emulated surface was
 * always inert — listeners registered and never fired, kill() only
 * meaningfully signals the process itself. This shim reproduces exactly
 * that inertness: the constants and types exist, installation calls are
 * no-ops that report success so registration paths neither fail nor throw,
 * and behavior matches what the emulated preview1 surface already did.
 * Only translation units compiled for wasip3 see this; every other target
 * keeps the real or emulated header. */
#ifndef SCR_WASI_P3_SIGNAL_SHIM_H
#define SCR_WASI_P3_SIGNAL_SHIM_H

typedef int sig_atomic_t;
typedef unsigned char sigset_t; /* matches wasi-libc's placeholder */

#define SIGINT 2
#define SIGQUIT 3
#define SIGILL 4
#define SIGABRT 6
#define SIGFPE 8
#define SIGKILL 9
#define SIGSEGV 11
#define SIGTERM 15
#define SIGHUP 1
#define SIGBREAK 21 /* libuv's emulated number, matching the win32 rows */
#define SIGWINCH 28

#define SIG_DFL ((void (*)(int))0)
#define SIG_IGN ((void (*)(int))1)

struct sigaction {
  void (*sa_handler)(int);
  sigset_t sa_mask;
  int sa_flags;
};

static inline void scr_p3_sigemptyset(sigset_t *set) { *set = 0; }
#define sigemptyset scr_p3_sigemptyset

static inline int scr_p3_sigaction(int sig, const struct sigaction *act, struct sigaction *prev) {
  (void)sig;
  if (prev != NULL) {
    prev->sa_handler = SIG_DFL;
    prev->sa_mask = 0;
    prev->sa_flags = 0;
  }
  (void)act;
  return 0;
}
#define sigaction scr_p3_sigaction

static inline void (*scr_p3_signal(int sig, void (*handler)(int)))(int) {
  (void)sig;
  (void)handler;
  return SIG_DFL;
}
#define signal scr_p3_signal

#endif
