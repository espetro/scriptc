import { MigratorInitFailResponse } from "../migrator.js";
import { ExpoSQLiteDatabase } from "./driver.js";
import { MigrationsState } from "../up-migrations/react.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
//#region src/expo-sqlite/migrator.d.ts
interface MigrationConfig {
  migrations: Record<string, string>;
}
declare function migrate<TRelations extends AnyRelations = EmptyRelations>(db: ExpoSQLiteDatabase<TRelations>, config: MigrationConfig): Promise<void | MigratorInitFailResponse>;
declare const useMigrations: (db: ExpoSQLiteDatabase<any>, migrations: {
  journal: {
    entries: {
      idx: number;
      when: number;
      tag: string;
      breakpoints: boolean;
    }[];
  };
  migrations: Record<string, string>;
}) => MigrationsState;
//#endregion
export { migrate, useMigrations };