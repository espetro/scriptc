// process.type is Electron's process kind: Node has no such member, so
// reading it is undefined in every process — the environment detection
// bundlers emit (`typeof process.type !== "undefined"`) takes the
// non-Electron path.
console.log("type", typeof process.type, process.type === undefined);
if (typeof process.type === "undefined") {
  console.log("not-electron");
} else {
  console.log("electron", process.type);
}

// The optional-chain spellings bundlers emit for the same detection
// (Emscripten's environment probe): the process object is never nullish
// where these run, so the chains read the same undefined.
var nodeDetect = globalThis.process?.versions?.node && globalThis.process?.type != "renderer";
console.log("chain", typeof nodeDetect, nodeDetect ? "node" : "other");
console.log("optional-type", globalThis.process?.type);
