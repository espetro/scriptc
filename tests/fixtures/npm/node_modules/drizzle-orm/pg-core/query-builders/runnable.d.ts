import { entityKind } from "../../entity.js";
import { QueryRuntime } from "../../runtime/core.js";
//#region src/pg-core/query-builders/runnable.d.ts
declare abstract class PgRunnableQuery {
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  protected abstract session: {
    readonly runtime: QueryRuntime;
  } | undefined;
  abstract _prepare(name?: string, generateName?: boolean): {
    execute(placeholderValues?: Record<string, unknown>): unknown;
  };
  prepare(name?: string): unknown;
  execute(placeholderValues?: Record<string, unknown>): unknown;
}
//#endregion
export { PgRunnableQuery };