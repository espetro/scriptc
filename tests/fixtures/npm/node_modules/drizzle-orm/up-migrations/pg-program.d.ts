import { MigrationRunner, UpgradeResult } from "./utils.js";
import { SQL } from "../sql/sql.js";
import { MigrationConfig, MigrationMeta, MigratorInitFailResponse } from "../migrator.js";
import { QueryProgram } from "../runtime/core.js";
//#region src/up-migrations/pg-program.d.ts
/**
 * Detects the current version of the migrations table schema and upgrades it if needed.
 *
 * Version 0: Original schema (id, hash, created_at)
 * Version 1: Extended schema (id, hash, created_at, name, applied_at)
 */
declare function upgradeIfNeeded(migrationsSchema: string, migrationsTable: string, runner: MigrationRunner, localMigrations: MigrationMeta[],
/** How statements reference the table: qualified with `migrationsSchema` by default */
table?: SQL): QueryProgram<UpgradeResult>;
/**
 * Applies the migrations that the database doesn't have yet, in one transaction (or the driver's equivalent). With
 * `init`, records the single local migration as applied, or gives the reason it can't.
 *
 * `schemaless`: the table is referenced unqualified, from the session's `search_path`, and no schema is created; the
 * upgrade looks for it in `public` (`xata-http`)
 */
declare function migrate(migrations: MigrationMeta[], runner: MigrationRunner, config: string | Omit<MigrationConfig, 'migrationsFolder'>, schemaless?: boolean): QueryProgram<void | MigratorInitFailResponse>;
//#endregion
export { migrate, upgradeIfNeeded };