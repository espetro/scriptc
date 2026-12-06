// `arr.push.apply(arr, src)` is the spread push: the transpiled
// object-spread helpers every bundler emits append keys exactly this
// way, so the apply form lowers as the spread it means.

const keys = ["a"];
keys.push.apply(keys, ["b", "c"]);
console.log("plain", keys.length, keys.join(""));

// Self-spread duplicates like the direct form, in order.
const self = ["x"];
self.push.apply(self, self);
console.log("self", self.length, self.join(""));

// The call evaluates to the new length.
const nums = [1];
console.log("length", nums.push.apply(nums, [2, 3]), nums.join(","));

// unshift keeps its own spelling: only push rewrites.
const front = [2];
front.unshift(1);
console.log("unshift", front.join(","));
