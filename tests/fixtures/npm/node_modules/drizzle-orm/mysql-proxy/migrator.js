import { readMigrationFiles } from "../migrator.js";
import { runAsyncProgram } from "../runtime/async.js";
import { migrate as migrate$1 } from "../up-migrations/mysql-program.js";
import { arrayRowsToObjects, proxyMigrationRunner } from "../up-migrations/utils.js";
//#region src/mysql-proxy/migrator.ts
function migrate(db, callback, config) {
	const migrations = readMigrationFiles(config);
	const runner = proxyMigrationRunner(db.dialect, callback, {
		execute: (query) => db.session.execute(query),
		objects: async (query, columns) => arrayRowsToObjects(await db.session.arrays(query), columns)
	});
	return runAsyncProgram(() => migrate$1(migrations, runner, config));
}
//#endregion
export { migrate };
