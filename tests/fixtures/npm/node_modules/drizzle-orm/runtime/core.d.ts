import { Query } from "../sql/sql.js";
import { SpanName } from "../tracing.js";
//#region src/runtime/core.d.ts
/** Set of operations required to execute drizzle query in a runtime variant (sync, async, Effect) */
interface QueryRuntime {
  /** Defer `body` execution; `body` may return a plain value or the runtime's own (Promise, Effect) */
  suspend(body: () => unknown): unknown;
  /** Chained execution: executes `next` with `first`'s returned data after `first` succeeds */
  chain(first: unknown, next: (value: any) => unknown): unknown;
  /**
   * Run `body` without waiting for it if possible in runtime
   *
   * Used to avoid stalling queries while logger runs
   */
  detach(body: () => unknown): unknown;
  /** Runs `run` (the driver call); it's failure, thrown or returned, fails with `onError`'s error instead */
  attempt(run: () => unknown, onError: (error: unknown) => unknown): unknown;
  /** Runs `body` in a tracing span */
  readonly span?: (name: SpanName, attributes: Record<string, string> | undefined, body: () => unknown) => unknown;
  /** Error wrapper */
  queryError(query: string, params: unknown[] | undefined, cause: unknown): unknown;
}
declare const tracedSpan: NonNullable<QueryRuntime['span']>;
/** Runs `body` in `runtime`'s tracing span, or just runs it on an untraced runtime */
declare function withSpan(runtime: QueryRuntime, name: SpanName, attributes: Record<string, string> | undefined, body: () => unknown): unknown;
/** Runtime-agnostic abstraction of query logger for {@link executePreparedQuery} */
interface PreparedQueryLogger {
  logQuery(query: string, params: unknown[]): unknown;
}
/** Runtime-agnostic query execution flow */
declare function executePreparedQuery(runtime: QueryRuntime, query: Query, logger: PreparedQueryLogger, paramsInErrors: boolean | undefined, placeholderValues: Record<string, unknown> | undefined, run: (params: unknown[]) => unknown, mapRows: ((rows: any) => unknown) | undefined): unknown;
type QueryProgram<A> = Generator<unknown, A, any>;
/** Waits for `value` in a {@link QueryProgram}: a plain value or Promise for async and sync runtimes, an Effect for the Effect one */
declare function perform<A>(value: unknown): QueryProgram<A>;
/** Runs the program `body` creates on `runtime`, returning what the runtime runs */
declare function runProgram<A>(runtime: QueryRuntime, body: () => QueryProgram<A>): unknown;
//#endregion
export { PreparedQueryLogger, QueryProgram, QueryRuntime, executePreparedQuery, perform, runProgram, tracedSpan, withSpan };