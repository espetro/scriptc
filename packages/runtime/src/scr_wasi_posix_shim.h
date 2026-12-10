/* POSIX surface wasi-libc does not ship: pwd/grp/termios/winsize pieces
 * that zig's musl sysroot provides but the wasi-sdk sysroot omits for
 * every world version. Included only when the real headers are absent
 * (the __has_include guard at each call site), so zig and every native
 * target keep the genuine headers. The semantics match what WASI can
 * actually know: there is no user database, no terminal, no signal
 * delivery — the passwd lookup fails and the file parser fallback in
 * scr_lib.c (already compiled for exactly the static-musl case) produces
 * the empty-or-root entries WASI programs see today, and terminal
 * geometry ioctls fail so columns/rows fall back to their defaults. */
#ifndef SCR_WASI_POSIX_SHIM_H
#define SCR_WASI_POSIX_SHIM_H

#include <sys/types.h>

struct passwd {
  char *pw_name;
  char *pw_passwd;
  uid_t pw_uid;
  gid_t pw_gid;
  char *pw_gecos;
  char *pw_dir;
  char *pw_shell;
};

static inline int scr_shim_getpwuid_r(uid_t uid, struct passwd *out, char *buf, size_t size,
                                      struct passwd **result) {
  (void)uid;
  (void)out;
  (void)buf;
  (void)size;
  *result = NULL;
  return 0;
}
#define getpwuid_r scr_shim_getpwuid_r

struct winsize {
  unsigned short ws_row;
  unsigned short ws_col;
  unsigned short ws_xpixel;
  unsigned short ws_ypixel;
};

#ifndef TIOCGWINSZ
#define TIOCGWINSZ 0x5413
#endif

#endif
