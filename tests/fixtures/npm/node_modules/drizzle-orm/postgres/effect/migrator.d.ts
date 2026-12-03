import { EffectDrizzleQueryError, MigratorInitError } from "../../effect-core/errors.js";
import { EffectPostgresDatabase } from "./driver.js";
import { MigrationConfig } from "../../migrator.js";
import { AnyRelations } from "../../relations.js";
//#region src/postgres/effect/migrator.d.ts
declare function migrate<TRelations extends AnyRelations>(db: EffectPostgresDatabase<TRelations>, config: MigrationConfig): import("effect/Effect").Effect<undefined, MigratorInitError | import("effect/sql/SqlError").SqlError | EffectDrizzleQueryError, never>;
//#endregion
export { migrate };