import { entityKind } from "../../entity.js";
import { Query } from "../../sql/sql.js";
import { Logger } from "../../logger.js";
import { MySqlDialect } from "../../mysql-core/dialect.js";
import { AnyRelations } from "../../relations.js";
import { MySqlAsyncPreparedQuery, MySqlAsyncSession, MySqlAsyncTransaction } from "../../mysql-core/async/session.js";
import { SQL as SQL$1 } from "bun";
import { MySqlPreparedQueryConfig, MySqlQueryResultHKT, MySqlTransactionConfig } from "../../mysql-core/session.js";
//#region src/bun-sql/mysql/session.d.ts
interface BunMySqlSessionOptions {
  logger?: Logger;
  paramsInErrors?: boolean;
}
declare class BunMySqlSession<TSQL extends SQL$1, TRelations extends AnyRelations> extends MySqlAsyncSession<MySqlQueryResultHKT, TRelations> {
  readonly client: TSQL;
  private relations;
  readonly options: BunMySqlSessionOptions;
  static readonly [entityKind]: string;
  private logger;
  constructor(client: TSQL, dialect: MySqlDialect, relations: TRelations, options: BunMySqlSessionOptions);
  prepareQuery<T extends MySqlPreparedQueryConfig>(query: Query, mode: 'arrays' | 'objects' | 'raw', mapper?: (response: Record<string, unknown>[] | unknown[][] | {
    insertId: number;
    affectedRows: number;
  }) => any): MySqlAsyncPreparedQuery<T>;
  transaction<T>(transaction: (tx: BunMySqlTransaction<TRelations>) => Promise<T>, config?: MySqlTransactionConfig): Promise<T>;
}
declare class BunMySqlTransaction<TRelations extends AnyRelations> extends MySqlAsyncTransaction<BunMySqlQueryResultHKT, TRelations> {
  static readonly [entityKind]: string;
  transaction<T>(transaction: (tx: BunMySqlTransaction<TRelations>) => Promise<T>): Promise<T>;
}
type BunMySqlRawExecuteResult = (Record<string, unknown>[] & Record<string, unknown>) | (Record<string, unknown>[] & Record<string, unknown>)[];
interface BunMySqlQueryResultHKT extends MySqlQueryResultHKT {
  type: [this['row']] extends [never] ? [] & Record<string, unknown> : [this['row']] extends ['unknown'] ? BunMySqlRawExecuteResult : this['row'][] & Record<string, unknown>;
}
//#endregion
export { BunMySqlQueryResultHKT, BunMySqlRawExecuteResult, BunMySqlSession, BunMySqlSessionOptions, BunMySqlTransaction };