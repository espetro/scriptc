import { readMigrationFiles } from "../migrator.js";
import { runAsyncProgram } from "../runtime/async.js";
import { proxyMigrationRunner } from "../up-migrations/utils.js";
import { migrate as migrate$1 } from "../up-migrations/pg-program.js";
//#region src/pg-proxy/migrator.ts
function migrate(db, callback, config) {
	const migrations = readMigrationFiles(config);
	const runner = proxyMigrationRunner(db.dialect, callback, {
		execute: (query) => db.session.execute(query),
		objects: (query) => db.session.objects(query)
	});
	return runAsyncProgram(() => migrate$1(migrations, runner, config));
}
//#endregion
export { migrate };
