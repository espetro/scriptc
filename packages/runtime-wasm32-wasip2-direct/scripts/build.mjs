import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
/* WASI 0.2 (component model, direct emission). The compiler is wasi-sdk's
 * clang — zig's bundled wasi-libc is Preview 1 only, so the p1 pack's
 * zig-cc driver cannot target wasm32-wasip2 at all. SCRIPTC_WASI_SDK (or
 * the default /opt/wasi-sdk layout) names the sdk root.
 *
 * Omission deltas from the Preview 1 pack:
 * - scr_net.c/scr_http.c compile IN: the wasip2 sysroot ships the socket
 *   surface (sys/socket.h over wasi:sockets) and poll(2) over wasi:io/poll,
 *   both probe-validated end-to-end under wasmtime. The matching poller
 *   backend is scr_loop_waspoll.c.
 * - dgram/dns/tls/fetch stay out for this increment: UDP and the mbedTLS
 *   port are unprobed, and https without mbedTLS is a lie. cleartext
 *   net+http only, honestly gated compiler-side.
 * - the wasi-emulated-* libraries are Preview-1-only artifacts; the p2
 *   sysroot does not ship them. */
const wasiSdk = process.env.SCRIPTC_WASI_SDK ?? "/opt/wasi-sdk";
process.env.SCRIPTC_RUNTIME_PACK_ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
process.env.SCRIPTC_RUNTIME_PACK_CONFIG = JSON.stringify({
  platform: "wasi",
  runtimeDefines: ["_GNU_SOURCE", "_WASI_EMULATED_SIGNAL", "_WASI_EMULATED_PROCESS_CLOCKS"],
  omitRuntimeSources: ["scr_child.c"],
  omitOptionalSources: [
    "scr_loop_kqueue.c",
    "scr_loop_epoll.c",
    "scr_loop_wsapoll.c",
    "scr_dgram.c",
    "scr_dns_promises.c",
    "scr_dns_resolve.c",
    "scr_watch.c",
    "scr_tls_ca.c",
    "scr_tls.c",
    "scr_cipher.c",
    "scr_ecdh.c",
    "scr_dh.c",
    "scr_pki.c",
    "scr_webcrypto_pki.c",
    "scr_ed25519.c",
    "scr_tls_x509.c",
    "scr_webcrypto_aes.c",
    "scr_wasm.c",
    "scr_fetch.c",
  ],
  omitArchives: ["mbedtls"],
  compiler: `${wasiSdk}/bin/clang`,
  compilerArgs: [],
  archiver: `${wasiSdk}/bin/llvm-ar`,
  archiverArgs: [],
  target: {
    name: "wasm32-wasip2-direct",
    llvm_triple: "wasm32-unknown-wasip2",
    architecture: "wasm32",
    object_format: "wasm",
    minimum_os: "WASI 0.2",
  },
  targetArgs: ["--target=wasm32-wasip2", `--sysroot=${wasiSdk}/share/wasi-sysroot`],
  compileFlags: [],
  systemLibraries: [
    { name: "wasi-emulated-signal", predicate: true },
    { name: "wasi-emulated-process-clocks", predicate: true },
    { name: "wasi-emulated-getpid", predicate: true },
    { name: "wasi-emulated-mman", predicate: true },
  ],
});
await import("../../runtime-pack-common/scripts/build.mjs");
