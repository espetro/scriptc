import { migrateAsync } from "../../sqlite-core/async/session.js";
import { readMigrationFiles } from "../../migrator.js";
//#region src/bun-sql/sqlite/migrator.ts
async function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	return await migrateAsync(migrations, db, config);
}
//#endregion
export { migrate };
