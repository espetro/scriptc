import { LibSQLDatabase } from "./driver-core.js";
import "./driver.js";
import { MigrationConfig, MigratorInitFailResponse } from "../migrator.js";
import { AnyRelations } from "../relations.js";
//#region src/libsql/migrator.d.ts
declare function migrate<TRelations extends AnyRelations>(db: LibSQLDatabase<TRelations>, config: MigrationConfig): Promise<void | MigratorInitFailResponse>;
//#endregion
export { migrate };