import { MigrationRunner } from "./utils.js";
import { PgAsyncDatabase } from "../pg-core/async/db.js";
import { PgQueryResultHKT } from "../pg-core/session.js";
//#region src/up-migrations/pg.d.ts
/**
 * The migrator's view of an async database. `mode` is how it runs statements atomically:
 * batch - neon http, execute - xata http (no transactions: one by one), transaction - all others
 */
declare function pgMigrationRunner(db: PgAsyncDatabase<PgQueryResultHKT, any>, mode?: 'transaction' | 'batch' | 'execute'): MigrationRunner;
//#endregion
export { pgMigrationRunner };