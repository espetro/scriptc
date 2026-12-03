import { EffectDrizzleQueryError, MigratorInitError } from "../../../effect-core/errors.js";
import { EffectPostgresAuroraDatabase } from "./driver.js";
import { MigrationConfig } from "../../../migrator.js";
import { AnyRelations } from "../../../relations.js";
//#region src/postgres/effect/aurora/migrator.d.ts
declare function migrate<TRelations extends AnyRelations>(db: EffectPostgresAuroraDatabase<TRelations>, config: MigrationConfig): import("effect/Effect").Effect<undefined, MigratorInitError | import("effect/sql/SqlError").SqlError | EffectDrizzleQueryError, never>;
//#endregion
export { migrate };