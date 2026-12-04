import { entityKind } from "../../entity.js";
//#region src/mysql-core/query-builders/runnable.d.ts
declare abstract class MySqlRunnableQuery {
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  abstract _prepare(): {
    execute(placeholderValues?: Record<string, unknown>): unknown;
  };
  prepare(): unknown;
  execute(placeholderValues?: Record<string, unknown>): unknown;
}
//#endregion
export { MySqlRunnableQuery };