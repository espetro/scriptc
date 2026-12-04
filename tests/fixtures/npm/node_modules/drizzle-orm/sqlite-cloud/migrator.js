import { sql } from "../sql/sql.js";
import { readMigrationFiles } from "../migrator.js";
import { runAsyncProgram } from "../runtime/async.js";
import { migrate as migrate$1 } from "../up-migrations/sqlite-program.js";
import { sqliteAsyncMigrationRunner } from "../up-migrations/sqlite.js";
//#region src/sqlite-cloud/migrator.ts
function migrate(db, config) {
	const migrations = readMigrationFiles(config);
	const { session } = db;
	const runner = sqliteAsyncMigrationRunner(db, async (statements) => {
		await session.run(sql`BEGIN TRANSACTION`);
		try {
			const script = statements.map((statement) => db.dialect.sqlToQuery(statement.inlineParams()).sql.trim().replace(/;$/, "")).join(";\n");
			await session.run(sql.raw(`${script};`));
			await session.run(sql`COMMIT`);
		} catch (error) {
			await session.run(sql`ROLLBACK`).catch(() => {});
			throw error;
		}
	});
	return runAsyncProgram(() => migrate$1(migrations, runner, config));
}
//#endregion
export { migrate };
