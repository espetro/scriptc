import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgDialect } from "../pg-core/index.js";
import { PgQueryResultHKT, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import { CustomTypesConfig } from "pg";
import { QueryResult as QueryResult$1, QueryResultRow as QueryResultRow$1, VercelClient, VercelPool, VercelPoolClient } from "@vercel/postgres";
//#region src/vercel-postgres/session.d.ts
declare const vercelPgRawTextTypes: CustomTypesConfig;
type VercelPgClient = VercelPool | VercelClient | VercelPoolClient;
interface VercelPgSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class VercelPgSession<TRelations extends AnyRelations> extends PgAsyncSession<VercelPgQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: VercelPgClient, dialect: PgDialect, relations: TRelations, options?: VercelPgSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: VercelPgTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig | undefined): Promise<T>;
}
declare class VercelPgTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<VercelPgQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: VercelPgTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type VercelPgRawExecuteResult = QueryResult$1<Record<string, unknown>> | QueryResult$1<Record<string, unknown>>[];
interface VercelPgQueryResultHKT extends PgQueryResultHKT {
  type: [this['row']] extends [never] ? QueryResult$1<never> : [this['row']] extends ['unknown'] ? VercelPgRawExecuteResult : QueryResult$1<Assume<this['row'], QueryResultRow$1>>;
}
//#endregion
export { VercelPgClient, VercelPgQueryResultHKT, VercelPgRawExecuteResult, VercelPgSession, VercelPgSessionOptions, VercelPgTransaction, vercelPgRawTextTypes };