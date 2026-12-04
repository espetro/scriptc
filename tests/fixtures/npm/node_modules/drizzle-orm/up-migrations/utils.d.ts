import { Query, SQL } from "../sql/sql.js";
//#region src/up-migrations/utils.d.ts
interface UpgradeResult {
  newDb: boolean;
}
declare const GET_VERSION_FOR: {
  readonly mysql: (columns: string[]) => number;
  readonly pg: (columns: string[]) => number;
  readonly effect: (columns: string[]) => number;
  readonly mssql: (columns: string[]) => number;
  readonly cockroach: (columns: string[]) => number;
  readonly singlestore: (columns: string[]) => number;
  readonly sqlite: (columns: string[]) => number;
};
interface MigrationRunner {
  /** Runs a statement, ignoring it's result */
  execute(query: SQL): unknown;
  /**
   * Gives the rows of a query as objects. `columns` are the selected columns in order, for drivers that query rows as
   * arrays (proxies)
   */
  objects(query: SQL, columns: string[]): unknown;
  /** Runs the statements so that all of them apply or none: in a transaction, or the driver's equivalent */
  atomically(statements: SQL[]): unknown;
}
/** Gives the rows of an array-mode query as objects of `columns` */
declare const arrayRowsToObjects: (rows: unknown[][], columns: string[]) => Record<string, unknown>[];
declare function proxyMigrationRunner(dialect: {
  sqlToQuery(sql: SQL): Query;
}, callback: (migrationQueries: string[]) => Promise<void>, queries: Pick<MigrationRunner, 'execute' | 'objects'>): MigrationRunner;
//#endregion
export { GET_VERSION_FOR, MigrationRunner, UpgradeResult, arrayRowsToObjects, proxyMigrationRunner };