#!/usr/bin/env node
// Rebuilds only the bridge half of a libnode pack against a libnode library
// recovered from an earlier pack. The library inputs are pinned, so a bridge
// source change does not require another Node build; the prior library is
// still verified against the manifest it shipped with before it is reused.
//
//   node packages/libnode-common/scripts/repack-bridge.mjs \
//     --platform linux-x64-gnu --prior <old pack> --headers <include/node>
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { buildPack } from "../build-pack.mjs";
import { cxxRuntimeDependencies, elfRequirements } from "./elf.mjs";
import {
  bridgeHash,
  bridgeSource,
  configureFlagsFor,
  libnodeCacheKey,
  packFileNames,
  platformInfo,
  readPin,
  repoRoot,
} from "./pin.mjs";

function sha256File(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function fail(message) {
  throw new Error(`libnode bridge repack: ${message}`);
}

export function repackBridge({ platform, prior, headers, packageRoot }) {
  const info = platformInfo(platform);
  if (process.platform !== info.os || process.arch !== info.arch) {
    fail(
      `${platform} must repack on ${info.os}/${info.arch}, not ${process.platform}/${process.arch}`,
    );
  }
  const pin = readPin();
  const names = packFileNames(platform, pin.moduleVersion);
  const priorManifestPath = join(prior, "manifest.json");
  const priorLibnode = join(prior, names.libnode);
  const priorLicense = join(prior, "LICENSE");
  if (!existsSync(priorManifestPath)) fail(`${priorManifestPath} is missing`);
  if (!existsSync(priorLibnode)) fail(`${priorLibnode} is missing`);
  if (!existsSync(priorLicense)) fail(`${priorLicense} is missing`);
  if (!existsSync(join(headers, "node.h"))) fail(`${headers} is not an include/node directory`);

  const priorManifest = JSON.parse(readFileSync(priorManifestPath, "utf8"));
  const expect = (field, actual, expected) => {
    if (actual !== expected) fail(`prior manifest ${field} is ${actual}, expected ${expected}`);
  };
  expect("schema", priorManifest.schema, "scriptc.libnode-pack.v1");
  expect("platform", priorManifest.platform, info.os);
  expect("arch", priorManifest.arch, info.arch);
  expect("nodeVersion", priorManifest.nodeVersion, pin.nodeVersion);
  expect("moduleVersion", priorManifest.moduleVersion, pin.moduleVersion);
  expect("libnode", priorManifest.libnode, names.libnode);
  const priorEntry = priorManifest.files?.[names.libnode];
  const actualHash = sha256File(priorLibnode);
  if (priorEntry?.sha256 !== actualHash) {
    fail(
      `${names.libnode} has SHA-256 ${actualHash}, its prior manifest says ${priorEntry?.sha256}`,
    );
  }

  const requirements = info.os === "linux" ? elfRequirements(priorLibnode) : null;
  if (requirements !== null && cxxRuntimeDependencies(requirements).length > 0) {
    fail(`${names.libnode} still needs a shared C++ runtime`);
  }
  const packageJson = JSON.parse(readFileSync(join(packageRoot, "package.json"), "utf8"));
  const manifest = buildPack({
    libnode: priorLibnode,
    headers,
    out: packageRoot,
    license: priorLicense,
    extra: {
      package: packageJson.name,
      version: packageJson.version,
      target: platform,
      license: "LICENSE",
      build: {
        libnodeKey: libnodeCacheKey(platform),
        bridgeHash: bridgeHash(),
        configureFlags: configureFlagsFor(platform, pin),
        icu: pin.icu,
        toolchain: process.env.SCRIPTC_LIBNODE_TOOLCHAIN ?? "default",
        minimumGlibc: requirements?.glibc ?? null,
        libstdcxx: info.os === "linux" ? "static" : null,
      },
    },
  });

  // The bridge's environment knob is a runtime behavior, not part of the C
  // ABI. When the source carries it, prove it survived compilation and stripping.
  const bridgePath = join(packageRoot, manifest.bridge);
  const source = readFileSync(bridgeSource, "utf8");
  if (
    source.includes("SCRIPTC_NODE_MAX_SEMI_SPACE_SIZE") &&
    !readFileSync(bridgePath).includes("SCRIPTC_NODE_MAX_SEMI_SPACE_SIZE")
  ) {
    fail(`${manifest.bridge} does not carry SCRIPTC_NODE_MAX_SEMI_SPACE_SIZE`);
  }
  return manifest;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({
    options: {
      platform: { type: "string" },
      prior: { type: "string" },
      headers: { type: "string" },
      "package-root": { type: "string" },
    },
  });
  if (!values.platform || !values.prior || !values.headers) {
    console.error(
      "usage: repack-bridge.mjs --platform <platform> --prior <old pack> --headers <include/node>",
    );
    process.exit(2);
  }
  const manifest = repackBridge({
    platform: values.platform,
    prior: resolve(values.prior),
    headers: resolve(values.headers),
    packageRoot: resolve(
      values["package-root"] ?? join(repoRoot, "packages", `libnode-${values.platform}`),
    ),
  });
  console.log(`libnode bridge repacked for ${values.platform}: Node ${manifest.nodeVersion}`);
}
