import { QueryProgram, QueryRuntime } from "./core.js";
//#region src/runtime/sync.d.ts
declare const syncQueryRuntime: QueryRuntime;
declare const runSyncProgram: <A>(body: () => QueryProgram<A>) => A;
//#endregion
export { runSyncProgram, syncQueryRuntime };