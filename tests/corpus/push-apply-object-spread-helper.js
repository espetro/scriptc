// The objectSpread2 helper every bundler emits: ownKeys appends symbol
// keys to the string keys with `t.push.apply(t, o)`, and objectSpread
// copies them onto the target. Untyped JavaScript end to end.
function ownKeys(e, r) {
  var t = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var o = Object.getOwnPropertySymbols(e);
    r && (o = o.filter(function (r) {
      return Object.getOwnPropertyDescriptor(e, r).enumerable;
    })), t.push.apply(t, o);
  }
  return t;
}
var sym = Symbol("s");
var obj = { a: 1 };
obj[sym] = 2;
console.log("keys", ownKeys(obj, true).length);
console.log("nonenum", ownKeys(obj, false).length);
