import { migrateAsync } from "../sqlite-core/async/session.js";
import { readMigrationsFromRecord } from "../migrator.utils.js";
import { useMigrationsState } from "../up-migrations/react.js";
//#region src/op-sqlite/migrator.ts
async function migrate(db, config) {
	const migrations = readMigrationsFromRecord(config.migrations);
	return await migrateAsync(migrations, db);
}
const useMigrations = (db, migrations) => useMigrationsState(() => migrate(db, migrations));
//#endregion
export { migrate, useMigrations };
