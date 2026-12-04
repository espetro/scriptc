import { asyncMigrationRunner } from "../runtime/async.js";
//#region src/up-migrations/pg.ts
/**
* The migrator's view of an async database. `mode` is how it runs statements atomically:
* batch - neon http, execute - xata http (no transactions: one by one), transaction - all others
*/
function pgMigrationRunner(db, mode = "transaction") {
	return asyncMigrationRunner({
		execute: (query) => db.execute(query),
		objects: (query) => db.session.objects(query),
		transaction: (transaction) => db.transaction(transaction)
	}, mode === "batch" ? async (statements) => {
		const database = db;
		await database.batch(statements.map((s) => database.execute(s)));
	} : mode === "execute" ? async (statements) => {
		for (const statement of statements) await db.session.execute(statement);
	} : void 0);
}
//#endregion
export { pgMigrationRunner };
