import { readMigrationsFromRecord } from "../migrator.utils.js";
import { migrate as migrate$1 } from "../sqlite-core/effect/session.js";
//#region src/effect-sqlite-wasm/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationsFromRecord(config.migrations);
	return migrate$1(migrations, db.session, config);
}
//#endregion
export { migrate };
