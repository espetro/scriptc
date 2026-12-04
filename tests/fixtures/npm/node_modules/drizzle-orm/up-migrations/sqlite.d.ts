import { MigrationRunner } from "./utils.js";
import { SQLiteAsyncDatabase } from "../sqlite-core/async/db.js";
import { SQLiteAsyncSession } from "../sqlite-core/async/session.js";
import { AnyRelations } from "../relations.js";
//#region src/up-migrations/sqlite.d.ts
declare function sqliteSyncMigrationRunner(session: SQLiteAsyncSession<'sync', unknown, AnyRelations>, atomically?: MigrationRunner['atomically']): MigrationRunner;
declare function sqliteAsyncMigrationRunner(db: SQLiteAsyncDatabase<'async', unknown, AnyRelations>, atomically?: MigrationRunner['atomically']): MigrationRunner;
//#endregion
export { sqliteAsyncMigrationRunner, sqliteSyncMigrationRunner };