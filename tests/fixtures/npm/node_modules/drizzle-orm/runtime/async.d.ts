import { QueryProgram, QueryRuntime } from "./core.js";
import { SQL } from "../sql/sql.js";
import { MigrationRunner } from "../up-migrations/utils.js";
//#region src/runtime/async.d.ts
declare const asyncQueryRuntime: QueryRuntime;
declare const tracedAsyncQueryRuntime: QueryRuntime;
declare const runAsyncProgram: <A>(body: () => QueryProgram<A>) => Promise<A>;
interface AsyncMigrationSession {
  execute(query: SQL): unknown;
  objects(query: SQL): unknown;
  transaction(transaction: (tx: {
    execute(query: SQL): unknown;
  }) => Promise<void>): Promise<unknown>;
}
declare function asyncMigrationRunner(session: AsyncMigrationSession, atomically?: MigrationRunner['atomically']): MigrationRunner;
//#endregion
export { AsyncMigrationSession, asyncMigrationRunner, asyncQueryRuntime, runAsyncProgram, tracedAsyncQueryRuntime };