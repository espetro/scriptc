import { migrate as migrate$1 } from "../up-migrations/sqlite-program.js";
import { sqliteSyncMigrationRunner } from "../up-migrations/sqlite.js";
import { readMigrationsFromRecord } from "../migrator.utils.js";
import { runSyncProgram } from "../runtime/sync.js";
//#region src/durable-sqlite/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationsFromRecord(config.migrations);
	const runner = sqliteSyncMigrationRunner(db.session, (statements) => db.transaction((tx) => {
		for (const statement of statements) tx.run(statement);
	}));
	return runSyncProgram(() => migrate$1(migrations, runner, { init: config.init }));
}
//#endregion
export { migrate };
