//#region src/sqlite-core/query-builders/runnable.d.ts
/**
 * `run`, `all`, `get` and `values` of every runtime's builders (implemented by {@link SQLiteRunnableQuery}): typed
 * from what the builder's own `prepare()` returns, so each builder only declares `prepare`
 */
interface SQLiteRunnableMethods {
  prepare(): {
    run: unknown;
    all: unknown;
    get: unknown;
    values: unknown;
    execute: unknown;
  };
  run: ReturnType<this['prepare']>['run'];
  all: ReturnType<this['prepare']>['all'];
  get: ReturnType<this['prepare']>['get'];
  values: ReturnType<this['prepare']>['values'];
}
/** {@link SQLiteRunnableMethods} of the Effect runtime's builders, with `execute` typed the same way */
interface SQLiteEffectRunnableMethods extends SQLiteRunnableMethods {
  execute: ReturnType<this['prepare']>['execute'];
}
//#endregion
export { SQLiteEffectRunnableMethods, SQLiteRunnableMethods };