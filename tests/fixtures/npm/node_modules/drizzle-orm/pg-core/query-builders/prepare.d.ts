import { SelectedFieldsOrdered } from "./select.types.js";
import { SQL } from "../../sql/sql.js";
import { PgDialect } from "../dialect.js";
import { PgBasePreparedQuery, PgSession } from "../session.js";
//#region src/pg-core/query-builders/prepare.d.ts
/**
 * Prepares an insert, update or delete on the session, for both runtimes: the session decides what the prepared
 * query's `execute` returns. Rows of `returning` are mapped by the driver's shape when it has one, by a row mapper
 * otherwise; without `returning` the driver's raw result comes back
 */
declare function prepareMutation(session: PgSession, dialect: PgDialect, config: {
  returning?: SelectedFieldsOrdered;
  shape?: any;
}, getSQL: () => SQL, nullableObjectPaths: Parameters<PgDialect['mapperGenerators']['rows']>[1], name: string | boolean): PgBasePreparedQuery;
//#endregion
export { prepareMutation };