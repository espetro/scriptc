import { MigrationRunner, UpgradeResult } from "./utils.js";
import { MigrationConfig, MigrationMeta, MigratorInitFailResponse } from "../migrator.js";
import { QueryProgram } from "../runtime/core.js";
//#region src/up-migrations/singlestore-program.d.ts
/**
 * Detects the current version of the migrations table schema and upgrades it if needed.
 *
 * Version 0: Original schema (id, hash, created_at)
 * Version 1: Extended schema (id, hash, created_at, name, applied_at)
 */
declare function upgradeIfNeeded(migrationsTable: string, runner: MigrationRunner, localMigrations: MigrationMeta[]): QueryProgram<UpgradeResult>;
/**
 * Applies the migrations that the database doesn't have yet, in one transaction (or the driver's equivalent). With
 * `init`, records the single local migration as applied, or gives the reason it can't
 */
declare function migrate(migrations: MigrationMeta[], runner: MigrationRunner, config: Omit<MigrationConfig, 'migrationsSchema'>): QueryProgram<void | MigratorInitFailResponse>;
//#endregion
export { migrate, upgradeIfNeeded };