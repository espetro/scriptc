import { entityKind } from "../entity.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { MySqlDialect } from "../mysql-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { MySqlAsyncPreparedQuery, MySqlAsyncSession, MySqlAsyncTransaction } from "../mysql-core/async/session.js";
import { Cast, Client, Connection, ExecutedQuery, Transaction } from "@planetscale/database";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT } from "../mysql-core/session.js";
//#region src/planetscale-serverless/session.d.ts
/**
 * Per-query `cast` returning `rawTextFieldTypes` as text for codecs to decode, other fields through the given `cast`.
 * Applied to queries decoded by codecs (queries with a mapper), proxy servers apply it to such queries as well
 * @param clientCast - the client's own `cast`, the driver's default `cast` if omitted
 */
declare const makePlanetscaleRawTextCast: (clientCast?: Cast) => Cast;
interface PlanetscaleSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class PlanetscaleSession<TRelations extends AnyRelations> extends MySqlAsyncSession<MySqlQueryResultHKT, TRelations> {
  private baseClient;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  private client;
  private rawTextCast;
  constructor(baseClient: Client | Connection, dialect: MySqlDialect, tx: Transaction | undefined, relations: TRelations, options?: PlanetscaleSessionOptions);
  prepareQuery<T extends MySqlPreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (response: Record<string, unknown>[] | unknown[][] | {
    insertId: number;
    affectedRows: number;
  }) => any): MySqlAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: PlanetScaleTransaction<TRelations>) => Promise<T>): Promise<T>;
}
declare class PlanetScaleTransaction<TRelations extends AnyRelations> extends MySqlAsyncTransaction<PlanetscaleQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  constructor(dialect: MySqlDialect, session: MySqlAsyncSession, relations: TRelations, nestedIndex?: number);
  transaction<T>(transaction: (tx: PlanetScaleTransaction<TRelations>) => Promise<T>): Promise<T>;
}
interface PlanetscaleQueryResultHKT extends MySqlQueryResultHKT {
  type: [this['row']] extends [never] ? ExecutedQuery<never> : [this['row']] extends ['unknown'] ? ExecutedQuery : ExecutedQuery<this['row']>;
}
//#endregion
export { PlanetScaleTransaction, PlanetscaleQueryResultHKT, PlanetscaleSession, PlanetscaleSessionOptions, makePlanetscaleRawTextCast };