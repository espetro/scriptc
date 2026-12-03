import { OPSQLiteRunResult } from "./session.js";
import { entityKind } from "../entity.js";
import { SQLiteAsyncDatabase } from "../sqlite-core/async/db.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { DrizzleSQLiteConfig } from "../sqlite-core/utils.js";
import { DB } from "@op-engineering/op-sqlite";
//#region src/op-sqlite/driver.d.ts
declare class OPSQLiteDatabase<TRelations extends AnyRelations = EmptyRelations> extends SQLiteAsyncDatabase<'async', OPSQLiteRunResult, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Driver quirks:
 * - Integers past the safe integer range are read as numbers: `numeric` columns throw on them
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations>(client: DB, config?: DrizzleSQLiteConfig<TRelations>): OPSQLiteDatabase<TRelations> & {
  $client: DB;
};
//#endregion
export { OPSQLiteDatabase, drizzle };