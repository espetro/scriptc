import { entityKind } from "../entity.js";
import { Simplify } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { MySqlDialect } from "../mysql-core/dialect.js";
import { AnyRelations } from "../relations.js";
import { MySqlAsyncPreparedQuery, MySqlAsyncSession, MySqlAsyncTransaction } from "../mysql-core/async/session.js";
import { Connection, Decoders, FullResult, Tx } from "@tidbcloud/serverless";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlTransactionConfig } from "../mysql-core/session.js";
//#region src/tidb-serverless/session.d.ts
/**
 * Per-query `decoders` returning temporal, `decimal`, `bigint` values as text and `json` values parsed for codecs to
 * decode, whatever decoders the client is configured with. Applied to queries decoded by codecs (queries with a mapper),
 * proxy servers apply them to such queries as well
 */
declare const tidbRawTextDecoders: Decoders;
interface TiDBServerlessSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class TiDBServerlessSession<TRelations extends AnyRelations> extends MySqlAsyncSession<TiDBServerlessQueryResultHKT, TRelations> {
  private baseClient;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  private client;
  constructor(baseClient: Connection, dialect: MySqlDialect, tx: Tx | undefined, relations: TRelations, options?: TiDBServerlessSessionOptions);
  prepareQuery<T extends MySqlPreparedQueryConfig = MySqlPreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (response: Record<string, unknown>[] | unknown[][] | {
    insertId: number;
    affectedRows: number;
  }) => any): MySqlAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: TiDBServerlessTransaction<TRelations>) => Promise<T>, config?: MySqlTransactionConfig): Promise<T>;
}
declare class TiDBServerlessTransaction<TRelations extends AnyRelations> extends MySqlAsyncTransaction<TiDBServerlessQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  constructor(dialect: MySqlDialect, session: MySqlAsyncSession, relations: TRelations, nestedIndex?: number);
  transaction<T>(transaction: (tx: TiDBServerlessTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type TiDBServerlessQueryResult<TRow> = Simplify<Omit<FullResult, 'rows'> & {
  rows: TRow[] | null;
}>;
interface TiDBServerlessQueryResultHKT extends MySqlQueryResultHKT {
  type: [this['row']] extends [never] ? TiDBServerlessQueryResult<never> : [this['row']] extends ['unknown'] ? FullResult : TiDBServerlessQueryResult<this['row']>;
}
//#endregion
export { TiDBServerlessQueryResult, TiDBServerlessQueryResultHKT, TiDBServerlessSession, TiDBServerlessSessionOptions, TiDBServerlessTransaction, tidbRawTextDecoders };