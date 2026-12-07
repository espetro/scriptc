// The oxc/Babel transpiled optional-chain shape over process.env: the
// environment object captured into a reassigned variable, null-checked at
// every hop, then element-read — the pattern transpiled bundles spell for
// `globalThis.process?.env["NODE_ENV"]`.
var _p;
var dev =
  ((_p = globalThis.process) === null || _p === void 0 ? void 0 : (_p = _p.env) === null || _p === void 0 ? void 0 : _p["NODE_ENV"]) !==
  "production";
console.log("dev", dev);
// A variable holding process then re-holding env reads through the one object.
var q = globalThis.process;
q = q.env;
console.log("typeof", typeof q);
console.log("has-path", q.PATH !== undefined ? "yes" : "no");
console.log("missing", q.DEFINITELY_MISSING_ENV_VAR_XYZ);
// Writes through the object are live.
var w = globalThis.process;
w.env.TRANSPILED_CHAIN_TEST = "written";
console.log("writeback", process.env.TRANSPILED_CHAIN_TEST);
