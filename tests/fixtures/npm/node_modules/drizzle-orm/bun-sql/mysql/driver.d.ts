import { BunMySqlQueryResultHKT } from "./session.js";
import { entityKind } from "../../entity.js";
import { AnyRelations, EmptyRelations } from "../../relations.js";
import { MySqlAsyncDatabase } from "../../mysql-core/async/db.js";
import { SQL } from "bun";
import { DrizzleMySqlConfig } from "../../mysql-core/utils.js";
//#region src/bun-sql/mysql/driver.d.ts
declare class BunMySqlDatabase<TRelations extends AnyRelations = EmptyRelations> extends MySqlAsyncDatabase<BunMySqlQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
}
/**
 * Driver quirks:
 * - `float` values are rounded to 6 significant digits in queries without bound parameters, which Bun sends through
 *   MySQL's text protocol; queries with parameters use prepared statements, which keep the full value
 * - `datetime`, `timestamp` in `string` mode lose microseconds
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends SQL = SQL>(...params: [string] | [string, DrizzleMySqlConfig<TRelations>] | [(DrizzleMySqlConfig<TRelations> & ({
  connection: string | ({
    url?: string;
  } & SQL.Options);
} | {
  client: TClient;
}))]): BunMySqlDatabase<TRelations> & {
  $client: TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzleMySqlConfig<TRelations>): BunMySqlDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { BunMySqlDatabase, drizzle };