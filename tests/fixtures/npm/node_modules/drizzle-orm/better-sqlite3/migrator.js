import { migrateSync } from "../sqlite-core/async/session.js";
import { readMigrationFiles } from "../migrator.js";
//#region src/better-sqlite3/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	return migrateSync(migrations, db.session, config);
}
//#endregion
export { migrate };
