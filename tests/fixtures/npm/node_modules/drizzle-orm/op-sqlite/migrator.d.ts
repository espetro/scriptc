import { MigratorInitFailResponse } from "../migrator.js";
import { OPSQLiteDatabase } from "./driver.js";
import { MigrationsState } from "../up-migrations/react.js";
import { AnyRelations } from "../relations.js";
//#region src/op-sqlite/migrator.d.ts
interface MigrationConfig {
  migrations: Record<string, string>;
}
declare function migrate<TRelations extends AnyRelations>(db: OPSQLiteDatabase<TRelations>, config: MigrationConfig): Promise<void | MigratorInitFailResponse>;
declare const useMigrations: (db: OPSQLiteDatabase<any>, migrations: {
  migrations: Record<string, string>;
}) => MigrationsState;
//#endregion
export { migrate, useMigrations };