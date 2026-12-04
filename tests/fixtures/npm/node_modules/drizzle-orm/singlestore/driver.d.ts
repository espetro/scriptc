import { SingleStoreDriverClient, SingleStoreDriverPreparedQueryHKT, SingleStoreDriverQueryResultHKT, SingleStoreDriverSession } from "./session.js";
import { entityKind } from "../entity.js";
import { Logger } from "../logger.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { Connection, Pool } from "mysql2/promise";
import { Connection as Connection$1, Pool as Pool$1, PoolOptions as PoolOptions$1 } from "mysql2";
import { SingleStoreDatabase, SingleStoreDatabase as SingleStoreDatabase$1 } from "../singlestore-core/db.js";
import { SingleStoreDialect } from "../singlestore-core/dialect.js";
import { DrizzleSingleStoreConfig } from "../singlestore-core/utils.js";
//#region src/singlestore/driver.d.ts
interface SingleStoreDriverOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class SingleStoreDriverDriver {
  private client;
  private dialect;
  private options;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(client: SingleStoreDriverClient, dialect: SingleStoreDialect, options?: SingleStoreDriverOptions);
  createSession(relations: AnyRelations): SingleStoreDriverSession<AnyRelations>;
}
declare class SingleStoreDriverDatabase<TRelations extends AnyRelations = EmptyRelations> extends SingleStoreDatabase$1<SingleStoreDriverQueryResultHKT, SingleStoreDriverPreparedQueryHKT, TRelations> {
  static readonly [entityKind]: string;
}
type SingleStoreDriverDrizzleConfig<TRelations extends AnyRelations = EmptyRelations> = DrizzleSingleStoreConfig<TRelations>;
type AnySingleStoreDriverConnection = Pool | Connection | Pool$1 | Connection$1;
/**
 * Driver quirks:
 * - `float` values are rounded to 6 significant digits by MySQL's text protocol
 */
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends AnySingleStoreDriverConnection = Pool$1>(...params: [string] | [string, SingleStoreDriverDrizzleConfig<TRelations>] | [(SingleStoreDriverDrizzleConfig<TRelations> & ({
  connection: string | PoolOptions$1;
} | {
  client: TClient;
}))]): SingleStoreDriverDatabase<TRelations> & {
  $client: AnySingleStoreDriverConnection extends TClient ? Pool$1 : TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: SingleStoreDriverDrizzleConfig<TRelations>): SingleStoreDriverDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { AnySingleStoreDriverConnection, SingleStoreDatabase, SingleStoreDriverDatabase, SingleStoreDriverDriver, SingleStoreDriverDrizzleConfig, SingleStoreDriverOptions, drizzle };