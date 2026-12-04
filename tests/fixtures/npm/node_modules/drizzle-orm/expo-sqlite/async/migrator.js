import { migrateAsync } from "../../sqlite-core/async/session.js";
import { readMigrationsFromRecord } from "../../migrator.utils.js";
import { useMigrationsState } from "../../up-migrations/react.js";
//#region src/expo-sqlite/async/migrator.ts
async function migrate(db, config) {
	const migrations = readMigrationsFromRecord(config.migrations);
	return migrateAsync(migrations, db);
}
const useMigrations = (db, migrations) => useMigrationsState(() => migrate(db, migrations));
//#endregion
export { migrate, useMigrations };
