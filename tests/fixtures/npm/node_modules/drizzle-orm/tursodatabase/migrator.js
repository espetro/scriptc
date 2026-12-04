import { migrateAsync } from "../sqlite-core/async/session.js";
import { readMigrationFiles } from "../migrator.js";
//#region src/tursodatabase/migrator.ts
async function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	return migrateAsync(migrations, db, config);
}
//#endregion
export { migrate };
