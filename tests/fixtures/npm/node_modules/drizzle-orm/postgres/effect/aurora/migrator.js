import { readMigrationFiles } from "../../../migrator.js";
import { migrate as migrate$1 } from "../../../pg-core/effect/session.js";
//#region src/postgres/effect/aurora/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	return migrate$1(migrations, db.session, config);
}
//#endregion
export { migrate };
