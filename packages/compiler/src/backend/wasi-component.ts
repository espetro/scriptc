/* The WASI 0.2 component wrap for the wasm32-wasip2 target.

A WASI preview1 core module imports the preview1 host functions directly;
a component imports the `wasi:*@0.2.x` interfaces instead. The bytecode
alliance ships an adapter module with each wasmtime release that translates
between the two, and `wasm-tools component new --adapt` wraps the core
module with it into a component that validates against the 0.2 world. The
wrap is a pure function of the core module and the adapter bytes, so it
runs after every link: cache hits and cold builds both produce the core
module first and wrap it here.

The adapter is pinned by wasmtime release and sha256, fetched once into the
scriptc cache and verified before use, the same contract the runtime packs
follow. `wasm-tools` is an external binary: SCRIPTC_WASM_TOOLS overrides the
lookup, otherwise the PATH binary must be present. */
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { createWriteStream, readFileSync } from "node:fs";
import { chmod, mkdir, rename, stat } from "node:fs/promises";
import { get } from "node:https";
import { homedir } from "node:os";
import { join } from "node:path";

export const WASI_ADAPTER_WASMTIME_VERSION = "50.0.0";
export const WASI_TOOLS_VERSION = "1.262.0";

const ADAPTERS = {
  command: {
    file: "wasi_snapshot_preview1.command.wasm",
    sha256: "b3de00ac47528237211c6404b4a7e4235a67878665dc3e8853071908c3127a85",
  },
  reactor: {
    file: "wasi_snapshot_preview1.reactor.wasm",
    sha256: "73b01f85e42e99c890efbbf619cd765e04e5809da36d976b87fc64abd87f5812",
  },
} as const;

export type WasiAdapterKind = keyof typeof ADAPTERS;

function adapterUrl(kind: WasiAdapterKind): string {
  return `https://github.com/bytecodealliance/wasmtime/releases/download/v${WASI_ADAPTER_WASMTIME_VERSION}/${ADAPTERS[kind].file}`;
}

function adapterCacheRoot(env: NodeJS.ProcessEnv): string {
  return env["SCRIPTC_WASI_ADAPTER_CACHE"] ?? join(homedir(), ".cache", "scriptc", "wasi-adapters");
}

function sha256Of(path: string): string {
  // Read once; the files are tens of kilobytes.
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

/** The verified local path of the pinned preview1 adapter, fetching it when
 * the cache does not already hold exactly those bytes. A file whose hash
 * does not match the pin is never used, whether it came from the cache or
 * the network. SCRIPTC_WASI_ADAPTER_<KIND> overrides the path entirely, for
 * air-gapped or mirrored environments, and is hash-checked the same way. */
export async function wasiAdapterPath(
  kind: WasiAdapterKind,
  env: NodeJS.ProcessEnv = process.env,
): Promise<string> {
  const expected = ADAPTERS[kind].sha256;
  const override = env[`SCRIPTC_WASI_ADAPTER_${kind.toUpperCase()}`];
  if (override !== undefined) {
    try {
      if (sha256Of(override) === expected) return override;
    } catch {
      // fall through to the diagnostic
    }
    throw new Error(
      `SCRIPTC_WASI_ADAPTER_${kind.toUpperCase()} does not hold the pinned wasmtime v${WASI_ADAPTER_WASMTIME_VERSION} ${kind} adapter (sha256 ${expected})`,
    );
  }
  const dir = adapterCacheRoot(env);
  const cached = join(dir, `${WASI_ADAPTER_WASMTIME_VERSION}-${ADAPTERS[kind].file}`);
  try {
    if ((await stat(cached)).isFile() && sha256Of(cached) === expected) return cached;
  } catch {
    // not cached yet
  }
  await mkdir(dir, { recursive: true });
  const tmp = join(dir, `.${ADAPTERS[kind].file}.download`);
  await new Promise<void>((resolvePromise, rejectPromise) => {
    const request = get(adapterUrl(kind), (response) => {
      if (response.statusCode === 302 || response.statusCode === 301) {
        const location = response.headers.location;
        if (location === undefined) {
          rejectPromise(new Error(`adapter download redirected without a location`));
          return;
        }
        get(location, (inner) => {
          const out = createWriteStream(tmp);
          inner.pipe(out);
          out.on("finish", () => out.close(() => resolvePromise()));
          out.on("error", rejectPromise);
        }).on("error", rejectPromise);
        return;
      }
      if (response.statusCode !== 200) {
        rejectPromise(new Error(`adapter download answered HTTP ${response.statusCode}`));
        return;
      }
      const out = createWriteStream(tmp);
      response.pipe(out);
      out.on("finish", () => out.close(() => resolvePromise()));
      out.on("error", rejectPromise);
    });
    request.on("error", rejectPromise);
  });
  if (sha256Of(tmp) !== expected)
    throw new Error(
      `the ${kind} adapter downloaded from ${adapterUrl(kind)} does not match the pinned sha256 ${expected}; refusing to wrap with it`,
    );
  await chmod(tmp, 0o644);
  await rename(tmp, cached);
  return cached;
}

/** The wasm-tools binary the wrap runs. SCRIPTC_WASM_TOOLS names it
 * directly; otherwise it must be on PATH. The diagnostic names the pinned
 * version because the component encoding is a tool version, and a much
 * older one can emit a component current wasmtime rejects. */
export function wasmToolsBinary(env: NodeJS.ProcessEnv = process.env): string {
  const override = env["SCRIPTC_WASM_TOOLS"];
  if (override !== undefined) return override;
  const probe = spawnSync("wasm-tools", ["--version"], { encoding: "utf8" });
  if (probe.error !== undefined || probe.status !== 0)
    throw new Error(
      `the wasm32-wasip2 target needs wasm-tools to wrap the core module into a component, and none is on PATH; install it from https://github.com/bytecodealliance/wasm-tools/releases/tag/v${WASI_TOOLS_VERSION} or point SCRIPTC_WASM_TOOLS at one`,
    );
  return "wasm-tools";
}

/** Wrap a linked WASI preview1 core module at `corePath` into a WASI 0.2
 * component, in place. `kind` is the command/reactor adapter matching the
 * module shape: command for executables, reactor for --lib. */
export async function wrapWasiComponent(
  corePath: string,
  kind: WasiAdapterKind,
  env: NodeJS.ProcessEnv = process.env,
): Promise<void> {
  const adapter = await wasiAdapterPath(kind, env);
  const tools = wasmToolsBinary(env);
  const wrapped = `${corePath}.component`;
  const result = spawnSync(
    tools,
    // The name binding is explicit: wasm-tools otherwise derives the import
    // namespace from the adapter file stem, which the cache versioning
    // prefix would break.
    ["component", "new", corePath, "--adapt", `wasi_snapshot_preview1=${adapter}`, "-o", wrapped],
    { encoding: "utf8" },
  );
  if (result.error !== undefined) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `wasm-tools component new failed for ${corePath}: ${(result.stderr ?? result.stdout ?? "").trim()}`,
    );
  await rename(wrapped, corePath);
}

/* ── wasi-sdk resolution for the direct-emission targets ─────────────
 * The direct wasip2/wasip3 targets compile and link with wasi-sdk's clang:
 * its sysroot implements libc over the typed component-model imports and
 * its driver links through wasm-component-ld into a component directly.
 * zig cannot serve these targets at all (it does not know the wasip1/2/3
 * triples as of 0.16). Resolution order: SCRIPTC_WASI_SDK names an
 * unpacked sdk root (the directory holding bin/clang), otherwise the
 * pinned release tarball downloads once into the scriptc cache. */

export const WASI_SDK_VERSION = "34.0";
export const WASI_SDK_RELEASE = "wasi-sdk-34";

interface WasiSdkArtifact {
  readonly file: string;
  readonly sha256: string;
}

const WASI_SDK_ARTIFACTS: Record<string, WasiSdkArtifact> = {
  "linux-x64": {
    file: `wasi-sdk-${WASI_SDK_VERSION}-x86_64-linux.tar.gz`,
    // recorded at vendoring time; verified on every use
    sha256: "",
  },
};

function sdkPlatformKey(env: NodeJS.ProcessEnv = process.env): string {
  const platform = env["SCRIPTC_HOST_PLATFORM"] ?? process.platform;
  const arch = env["SCRIPTC_HOST_ARCH"] ?? process.arch;
  return `${platform === "linux" ? "linux" : platform === "darwin" ? "darwin" : platform}-${arch === "x64" ? "x64" : arch}`;
}

/** The unpacked wasi-sdk root, or null when this platform has no pin yet.
 * The pin list is per-platform because each tarball hashes separately;
 * platforms without a pin fall back to the SCRIPTC_WASI_SDK override, and
 * the diagnostic says so. */
export async function wasiSdkRoot(env: NodeJS.ProcessEnv = process.env): Promise<string> {
  const override = env["SCRIPTC_WASI_SDK"];
  if (override !== undefined) return override;
  const key = sdkPlatformKey(env);
  const artifact = WASI_SDK_ARTIFACTS[key];
  if (artifact === undefined || artifact.sha256 === "")
    throw new Error(
      `the wasm32-wasip2/wasip3 direct targets need wasi-sdk ${WASI_SDK_VERSION}; no pin exists for this host (${key}) yet, so unpack a release from https://github.com/WebAssembly/wasi-sdk/releases/tag/wasi-sdk-34 and point SCRIPTC_WASI_SDK at it`,
    );
  // download-and-verify lands with the first platform pin
  throw new Error("wasi-sdk auto-download not yet wired; set SCRIPTC_WASI_SDK");
}
