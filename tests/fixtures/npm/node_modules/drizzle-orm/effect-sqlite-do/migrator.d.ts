import { EffectDrizzleQueryError, MigratorInitError } from "../effect-core/errors.js";
import { EffectSQLiteDoDatabase } from "./driver.js";
import { AnyRelations } from "../relations.js";
//#region src/effect-sqlite-do/migrator.d.ts
interface MigrationConfig {
  migrations: Record<string, string>;
  migrationsTable?: string;
}
declare function migrate<TRelations extends AnyRelations>(db: EffectSQLiteDoDatabase<TRelations>, config: MigrationConfig): import("effect/Effect").Effect<undefined, MigratorInitError | import("effect/sql/SqlError").SqlError | EffectDrizzleQueryError, never>;
//#endregion
export { migrate };