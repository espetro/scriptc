import { sql } from "../sql/sql.js";
import { asyncMigrationRunner } from "../runtime/async.js";
//#region src/up-migrations/sqlite.ts
function sqliteSyncMigrationRunner(session, atomically) {
	return {
		execute: (query) => session.run(query),
		objects: (query) => session.objects(query),
		atomically: atomically ?? ((statements) => {
			session.run(sql`BEGIN`);
			try {
				for (const statement of statements) session.run(statement);
				session.run(sql`COMMIT`);
			} catch (e) {
				try {
					session.run(sql`ROLLBACK`);
				} catch {}
				throw e;
			}
		})
	};
}
function sqliteAsyncMigrationRunner(db, atomically) {
	return asyncMigrationRunner({
		execute: (query) => db.session.run(query),
		objects: (query) => db.session.objects(query),
		transaction: (transaction) => db.session.transaction((tx) => transaction({ execute: (query) => tx.run(query) }))
	}, atomically);
}
//#endregion
export { sqliteAsyncMigrationRunner, sqliteSyncMigrationRunner };
