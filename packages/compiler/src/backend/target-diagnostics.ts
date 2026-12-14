import { everyModuleNode, everyStmtList } from "../ir/traverse.js";
import type { LlvmUnsupportedError } from "./llvm/emitter.js";
import { SingleOwnerError } from "./llvm/single-owner.js";
import { iceDiag, type ScrDiagnostic } from "../diagnostics/diagnostic.js";
import { type IrModule, type SrcLoc } from "../ir/ir.js";
import type { IrLibFn } from "../ir/builtin-signatures.js";
import {
  DH_LIB_FNS,
  PKI_LIB_FNS,
  moduleUsesFetch,
  moduleUsesWebCryptoAsymmetric,
} from "../ir/runtime-features.js";

/** Reflection tables expose methods that the program never calls. On WASI,
 * keep their host-only implementations as explicit runtime refusals. Typed
 * calls, escaped callables, constructors, and exported roots still retain
 * the ordinary target diagnostic. ABI types remain checked by the gate. */
export function fenceSpeculativeWasiFunctions(mod: IrModule): void {
  if (!mod.functions.some((fn) => fn.speculativeDispatch)) return;
  const functions = new Map(mod.functions.map((fn) => [fn.name, fn]));
  const classes = new Map((mod.classes ?? []).map((info) => [info.name, info]));
  const descends = (name: string, base: string): boolean => {
    for (
      let info = classes.get(name);
      info;
      info = info.base ? classes.get(info.base) : undefined
    ) {
      if (info.name === base) return true;
    }
    return false;
  };
  const mandatory = new Set<string>();
  const queue = [mod.entry, ...(mod.lib?.exports.map((entry) => entry.fnName) ?? [])];
  for (let i = 0; i < queue.length; i++) {
    const name = queue[i]!;
    if (mandatory.has(name)) continue;
    mandatory.add(name);
    const fn = functions.get(name);
    if (!fn || fn.speculativeDispatch) continue;
    everyStmtList(fn.body, {
      stmt: () => true,
      expr: (expr) => {
        if (expr.kind === "call") queue.push(expr.callee);
        if (expr.kind === "closure") queue.push(expr.fnName);
        if (expr.kind === "new") queue.push(`%${expr.className}.constructor`);
        if (expr.kind === "newValue" && expr.callee.type.kind === "classval") {
          const base = expr.callee.type.className;
          for (const info of classes.values())
            if (descends(info.name, base)) queue.push(`%${info.name}.constructor`);
        }
        if (expr.kind === "virtualCall") {
          for (const info of classes.values())
            if (descends(info.name, expr.className)) queue.push(`%${info.name}.${expr.method}`);
        }
        return true;
      },
    });
  }
  for (const fn of mod.functions) {
    if (mandatory.has(fn.name) || fn.speculativeDispatch) continue;
    const unavailable = moduleWasiUnavailableSurface({
      irVersion: mod.irVersion,
      sourceFile: mod.sourceFile,
      functions: [fn],
      classes: [],
      records: [],
      unions: [],
      globals: [],
      entry: fn.name,
    });
    if (!unavailable) continue;
    fn.body = [
      {
        kind: "runtimeFence",
        code: "SC3002",
        message: `wasm32-wasi target does not support ${unavailable.surface}`,
        loc: unavailable.loc,
      },
    ];
    const parameters = new Set(
      [...fn.params, ...(fn.captures ?? []), ...(fn.classCaptures ?? [])].map(
        (param) => param.localId,
      ),
    );
    fn.locals = fn.locals.filter((local) => parameters.has(local.id));
  }
}

/** The LLVM backend's tier refusal as a diagnostic. SC3xxx = backend
 * coverage (the program is fine — this backend doesn't compile it yet);
 * the parenthesized kind tag is machine-readable for the differential
 * harness's histogram, and the text after it names the type and the
 * function. A refusal is reported at the source span of the IR node whose
 * emission raised it. One that reaches here without a span was raised
 * outside every statement, function and global, which is a compiler bug:
 * it reports as an internal error, never as a refusal at the entry file's
 * first byte. */
export function llvmRefusalDiag(err: LlvmUnsupportedError, entryPath: string): ScrDiagnostic {
  if (err.loc === undefined)
    return iceDiag(
      `the LLVM backend refused a construct without a source position: ${err.describe()}`,
      { file: entryPath, start: 0, end: 0 },
    );
  return {
    // A marked SingleOwner class the emission's proof rejected is a broken
    // contract, not a construct this backend does not lower.
    code: err instanceof SingleOwnerError ? "SC7010" : "SC3001",
    message: err.describe(),
    loc: err.loc,
    ...(err.hint === undefined ? {} : { hint: err.hint }),
  };
}

/** The diagnostics of a refusal and of the further sites it carries
 * (LlvmUnsupportedError.also), in order. */
export function llvmRefusalDiags(err: LlvmUnsupportedError, entryPath: string): ScrDiagnostic[] {
  return [err, ...err.also].map((refusal) => llvmRefusalDiag(refusal, entryPath));
}

/** A valid program surface that the selected execution target cannot host.
 * SC3xxx stays the backend/target-coverage family: source semantics are
 * valid, but this target deliberately refuses them instead of emitting a
 * binary that traps later. */
export function targetRefusalDiag(target: string, surface: string, loc: SrcLoc): ScrDiagnostic {
  return {
    code: "SC3002",
    message: `${target} target does not support ${surface}`,
    loc,
  };
}

/** node:os and process host facts WASI Preview 1 has no interface for. */
const WASI_UNAVAILABLE_HOST_FACTS: ReadonlyMap<IrLibFn, string> = new Map([
  ["os.cpusTake", "CPU enumeration (WASI Preview 1 has no processor API)"],
  ["os.hostname", "the host name (WASI Preview 1 has no host-name API)"],
  ["os.freemem", "system memory statistics (WASI Preview 1 has no memory API)"],
  ["os.loadavg", "system load averages (WASI Preview 1 has no load API)"],
  ["os.uptime", "system uptime (WASI Preview 1 has no boot-time API)"],
  ["os.getPriority", "process scheduling priority (WASI Preview 1 has no priority API)"],
  ["os.setPriority", "process scheduling priority (WASI Preview 1 has no priority API)"],
  ["os.getPriorityChk", "process scheduling priority (WASI Preview 1 has no priority API)"],
  ["os.setPriorityChk", "process scheduling priority (WASI Preview 1 has no priority API)"],
  ["process.memoryUsageTake", "process memory statistics (WASI Preview 1 has no memory API)"],
  ["process.rss", "process memory statistics (WASI Preview 1 has no memory API)"],
  ["process.ppid", "the parent process id (WASI Preview 1 has no process API)"],
]);

export function moduleWasiUnavailableSurface(
  mod: IrModule,
  wasiTarget?: string,
): { surface: string; loc: SrcLoc } | null {
  const entryLoc: SrcLoc = { file: mod.sourceFile, start: 0, end: 0 };
  /* The WASI 0.2 component targets carry the socket surface preview1 lacks:
   * wasi-libc implements BSD sockets over wasi:sockets and poll(2) over
   * wasi:io/poll, and the runtime's scr_loop_waspoll.c backend drives them.
   * What remains refused there is what no WASI version offers (processes,
   * signals, fs notifications) plus what this runtime port has not yet
   * grown: TLS, http2 and fetch ride the mbedtls units that the wasip2
   * pack still omits. UDP and DNS are in. */
  const sockets = wasiTarget === "wasm32-wasip2" ||
    wasiTarget === "wasm32-wasip2-direct" ||
    wasiTarget === "wasm32-wasip3";
  const noProcesses = "child processes (WASI has no process-spawning API on any version)";
  const noSockets = sockets
    ? "encrypted or multiplexed network sockets (the wasm32-wasip2 runtime port covers cleartext TCP, UDP and DNS; TLS, http2 and fetch are not ported yet)"
    : "network sockets (WASI Preview 1 has no socket API)";
  const prefixes: readonly (readonly [string, string])[] = [
    ["cp.", noProcesses],
    ["child.", noProcesses],
    ["spawnRes.", noProcesses],
    ...(sockets
      ? []
      : [
          ["net.", noSockets] as const,
          ["http.", noSockets] as const,
          ["dgram.", noSockets] as const,
          ["dns.", noSockets] as const,
        ]),
    ["http2.", noSockets],
    ["fetch.", noSockets],
    ...(sockets ? [] : [["https.", noSockets] as const, ["tls.", noSockets] as const]),
    ["fs.watch", "filesystem watching (WASI Preview 1 has no notification API)"],
    ["watcher.", "filesystem watching (WASI Preview 1 has no notification API)"],
  ];
  const kinds: ReadonlyMap<string, string> = new Map([
    ["child", noProcesses],
    ["spawnRes", noProcesses],
    ["childStream", noProcesses],
    ["childWriter", noProcesses],
    ...(sockets
      ? []
      : [
          ["netServer", noSockets] as const,
          ["netSocket", noSockets] as const,
          ["httpReq", noSockets] as const,
          ["httpRes", noSockets] as const,
          ["httpClientReq", noSockets] as const,
          ["dgramSocket", noSockets] as const,
          ["secureCtx", noSockets] as const,
        ]),
    ["http2Session", noSockets],
    ["http2Stream", noSockets],
    ["fsWatcher", "filesystem watching (WASI Preview 1 has no notification API)"],
    ["statWatcher", "filesystem watching (WASI Preview 1 has no notification API)"],
  ]);
  let found: { surface: string; loc: SrcLoc } | null = null;
  everyModuleNode(mod, {
    type: (node, loc) => {
      const surface = kinds.get(node.kind);
      if (surface === undefined) return true;
      found = { surface, loc };
      return false;
    },
    stmt: () => true,
    expr: (node) => {
      if (node.kind !== "libCall") return true;
      const loc = node.loc;
      if (
        node.fn === "process.kill" ||
        node.fn === "process.killNum" ||
        node.fn === "process.onSignal" ||
        node.fn === "process.offSignal"
      ) {
        found = { surface: "OS signals (WASI Preview 1 has no signal API)", loc };
        return false;
      }
      if (node.fn.startsWith("wasm.")) {
        found = {
          surface:
            "the WebAssembly API (a wasm32-wasi program cannot load translated modules into its own linear memory yet)",
          loc,
        };
        return false;
      }
      if (node.fn === "crypto.cipherNew") {
        found = {
          surface:
            "symmetric ciphers (the wasm32-wasi runtime does not include the mbedTLS library)",
          loc,
        };
        return false;
      }
      if (
        node.fn === "webcrypto.encrypt" ||
        node.fn === "webcrypto.decrypt" ||
        node.fn === "webcrypto.wrapKey" ||
        node.fn === "webcrypto.unwrapKey" ||
        node.fn === "webcrypto.encapsulateBits" ||
        node.fn === "webcrypto.encapsulateKey" ||
        node.fn === "webcrypto.decapsulateBits" ||
        node.fn === "webcrypto.decapsulateKey"
      ) {
        found = {
          surface:
            "WebCrypto encrypt, decrypt, wrapKey, unwrapKey and ML-KEM encapsulate/decapsulate (the wasm32-wasi runtime does not include the mbedTLS library)",
          loc,
        };
        return false;
      }
      if (node.fn === "crypto.ecdhNew" || node.fn === "crypto.ecdhConvertKey") {
        found = {
          surface: "ECDH (the wasm32-wasi runtime does not include the mbedTLS library)",
          loc,
        };
        return false;
      }
      if (DH_LIB_FNS.has(node.fn)) {
        found = {
          surface:
            node.fn === "crypto.dhNew" || node.fn === "crypto.dhGroupNew"
              ? "DiffieHellman (the wasm32-wasi runtime does not include the mbedTLS library)"
              : "checkPrime and generatePrime (the wasm32-wasi runtime does not include the mbedTLS library)",
          loc,
        };
        return false;
      }
      if (PKI_LIB_FNS.has(node.fn)) {
        found = {
          surface:
            "asymmetric keys and signatures (the wasm32-wasi runtime does not include the mbedTLS library)",
          loc,
        };
        return false;
      }
      if (node.fn === "os.networkInterfaces") {
        found = {
          surface: "network-interface enumeration (WASI Preview 1 has no interface API)",
          loc,
        };
        return false;
      }
      const hostFact = WASI_UNAVAILABLE_HOST_FACTS.get(node.fn);
      if (hostFact !== undefined) {
        found = { surface: hostFact, loc };
        return false;
      }
      for (const [prefix, surface] of prefixes) {
        if (node.fn.startsWith(prefix)) {
          found = { surface, loc };
          return false;
        }
      }
      return true;
    },
  });
  if (found !== null) return found;

  if (moduleUsesFetch(mod)) {
    return { surface: "network-backed fetch (WASI Preview 1 has no socket API)", loc: entryLoc };
  }
  if (moduleUsesWebCryptoAsymmetric(mod)) {
    return {
      surface:
        "WebCrypto's asymmetric algorithms (the wasm32-wasi runtime does not include the mbedTLS library)",
      loc: entryLoc,
    };
  }
  return null;
}
