import { readMigrationFiles } from "../migrator.js";
import { runAsyncProgram } from "../runtime/async.js";
import { migrate as migrate$1 } from "../up-migrations/sqlite-program.js";
import { sqliteAsyncMigrationRunner } from "../up-migrations/sqlite.js";
//#region src/libsql/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	const runner = sqliteAsyncMigrationRunner(db, (statements) => db.session.migrate(statements.map((statement) => db.run(statement))));
	return runAsyncProgram(() => migrate$1(migrations, runner, config));
}
//#endregion
export { migrate };
