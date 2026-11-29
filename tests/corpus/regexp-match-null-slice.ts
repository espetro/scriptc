// `string.match()` types its result `RegExpMatchArray | null`; control-flow
// narrowing must make the array's own slice method available after the null
// check. Hono's RegExpRouter family uses this shape when it reads capture
// groups.
function parts(input: string): string[] {
  const match = input.match(/^\/(.+)$/);
  if (!match) return [];
  return match.slice(1);
}
console.log(parts("/x").join(","), parts("none").length);
