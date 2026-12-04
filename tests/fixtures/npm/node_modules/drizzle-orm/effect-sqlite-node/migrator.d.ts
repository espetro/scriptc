import { EffectDrizzleQueryError, MigratorInitError } from "../effect-core/errors.js";
import { EffectSQLiteNodeDatabase } from "./driver.js";
import { MigrationConfig } from "../migrator.js";
import { AnyRelations } from "../relations.js";
//#region src/effect-sqlite-node/migrator.d.ts
declare function migrate<TRelations extends AnyRelations>(db: EffectSQLiteNodeDatabase<TRelations>, config: MigrationConfig): import("effect/Effect").Effect<undefined, MigratorInitError | import("effect/sql/SqlError").SqlError | EffectDrizzleQueryError, never>;
//#endregion
export { migrate };