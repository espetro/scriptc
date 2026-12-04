import { entityKind } from "../entity.js";
import { Assume } from "../utils.js";
import { Query } from "../sql/sql.js";
import { Logger } from "../logger.js";
import { AnyRelations } from "../relations.js";
import { PgDialect } from "../pg-core/dialect.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { PgQueryResultHKT, PgTransactionConfig, PreparedQueryConfig } from "../pg-core/session.js";
import pg, { Client, CustomTypesConfig, PoolClient, QueryResult, QueryResultRow } from "pg";
//#region src/node-postgres/session.d.ts
declare const nodePgRawTextTypes: CustomTypesConfig;
type NodePgClient = pg.Pool | PoolClient | Client;
interface NodePgSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class NodePgSession<TRelations extends AnyRelations> extends PgAsyncSession<NodePgQueryResultHKT, TRelations> {
  private client;
  private relations;
  private options;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: NodePgClient, dialect: PgDialect, relations: TRelations, options?: NodePgSessionOptions);
  prepareQuery<T extends PreparedQueryConfig = PreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw' | 'call', name: string | boolean, mapper: ((rows: any[]) => any) | undefined): PgAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: NodePgTransaction<TRelations>) => Promise<T>, config?: PgTransactionConfig | undefined): Promise<T>;
}
declare class NodePgTransaction<TRelations extends AnyRelations> extends PgAsyncTransaction<NodePgQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: NodePgTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type NodePgRawExecuteResult = QueryResult<Record<string, unknown>> | QueryResult<Record<string, unknown>>[];
interface NodePgQueryResultHKT extends PgQueryResultHKT {
  type: [this['row']] extends [never] ? QueryResult<never> : [this['row']] extends ['unknown'] ? NodePgRawExecuteResult : QueryResult<Assume<this['row'], QueryResultRow>>;
}
//#endregion
export { NodePgClient, NodePgQueryResultHKT, NodePgRawExecuteResult, NodePgSession, NodePgSessionOptions, NodePgTransaction, nodePgRawTextTypes };