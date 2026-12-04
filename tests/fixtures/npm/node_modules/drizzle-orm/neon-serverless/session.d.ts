import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { Client, CustomTypesConfig, Pool, PoolClient, QueryResult, QueryResultRow } from "@neondatabase/serverless";
import { PgQueryResultHKT, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
//#region src/neon-serverless/session.d.ts
declare const neonServerlessRawTextTypes: CustomTypesConfig;
type NeonClient = Pool | PoolClient | Client;
interface NeonSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class NeonSession<TRelations extends AnyRelations> extends PgAsyncSession<NeonQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: NeonClient, dialect: PgDialect, relations: TRelations, options?: NeonSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: NeonTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig): Promise<T>;
}
declare class NeonTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<NeonQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: NeonTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type NeonRawExecuteResult = QueryResult<Record<string, unknown>> | QueryResult<Record<string, unknown>>[];
interface NeonQueryResultHKT extends PgQueryResultHKT {
  type: [this['row']] extends [never] ? QueryResult<never> : [this['row']] extends ['unknown'] ? NeonRawExecuteResult : QueryResult<Assume<this['row'], QueryResultRow>>;
}
//#endregion
export { NeonClient, NeonQueryResultHKT, NeonRawExecuteResult, NeonSession, NeonSessionOptions, NeonTransaction, neonServerlessRawTextTypes };