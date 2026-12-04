//#region src/migrator.utils.d.ts
interface MigrationMeta {
  sql: string[];
  folderMillis: number;
  hash: string;
  bps: boolean;
  name: string;
}
declare function formatToMillis(dateStr: string): number;
declare function getMigrationsToRun(params: {
  localMigrations: MigrationMeta[];
  dbMigrations: {
    id: number;
    hash: string;
    created_at: string;
    name: string | null;
  }[];
}): MigrationMeta[];
/** Reads migrations bundled as an object of `<tag>: <sql>` */
declare function readMigrationsFromRecord(migrations: Record<string, string>): MigrationMeta[];
//#endregion
export { MigrationMeta, formatToMillis, getMigrationsToRun, readMigrationsFromRecord };