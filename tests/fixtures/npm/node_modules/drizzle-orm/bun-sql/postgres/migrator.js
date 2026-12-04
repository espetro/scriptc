import { readMigrationFiles } from "../../migrator.js";
import { migrate as migrate$1 } from "../../pg-core/async/session.js";
//#region src/bun-sql/postgres/migrator.ts
async function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	return await migrate$1(migrations, db, config);
}
//#endregion
export { migrate };
