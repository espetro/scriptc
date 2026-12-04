import { EffectDrizzleQueryError, MigratorInitError } from "../effect-core/errors.js";
import { EffectMysql2Database } from "./driver.js";
import { MigrationConfig } from "../migrator.js";
import { AnyRelations } from "../relations.js";
//#region src/effect-mysql2/migrator.d.ts
declare function migrate<TRelations extends AnyRelations>(db: EffectMysql2Database<TRelations>, config: MigrationConfig): import("effect/Effect").Effect<undefined, MigratorInitError | import("effect/sql/SqlError").SqlError | EffectDrizzleQueryError, never>;
//#endregion
export { migrate };