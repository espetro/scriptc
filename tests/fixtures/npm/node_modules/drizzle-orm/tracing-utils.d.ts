//#region src/tracing-utils.d.ts
declare function iife<T extends unknown[], U>(fn: (...args: T) => U, ...args: T): U;
//#endregion
export { iife };