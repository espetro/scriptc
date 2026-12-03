import { GET_VERSION_FOR } from "./utils.js";
import { sql } from "../sql/sql.js";
import { getMigrationsToRun } from "../migrator.utils.js";
import { perform } from "../runtime/core.js";
//#region src/up-migrations/singlestore-program.ts
/**
* Upgrade from version 0 to version 1:
* 1. Read all existing DB migrations
* 2. Sort localMigrations ASC by millis and if the same - sort by name
* 3. Match each DB row to a local migration
* If multiple migrations share the same second, use hash matching as a tiebreaker
* Not implemented for now -> If hash matching fails, fall back to serial id ordering
* 5. Create extra column and backfill names for matched migrations
*/
function* upToV1(migrationsTable, runner, localMigrations) {
	const table = sql`${sql.identifier(migrationsTable)}`;
	const dbRows = yield* perform(runner.objects(sql`SELECT id, hash, created_at FROM ${table} ORDER BY id ASC`, [
		"id",
		"hash",
		"created_at"
	]));
	localMigrations.sort((a, b) => a.folderMillis !== b.folderMillis ? a.folderMillis - b.folderMillis : (a.name ?? "").localeCompare(b.name ?? ""));
	const byMillis = /* @__PURE__ */ new Map();
	const byHash = /* @__PURE__ */ new Map();
	for (const lm of localMigrations) {
		if (!byMillis.has(lm.folderMillis)) byMillis.set(lm.folderMillis, []);
		byMillis.get(lm.folderMillis).push(lm);
		byHash.set(lm.hash, lm);
	}
	const toApply = [];
	const unmatchedIds = [];
	for (const dbRow of dbRows) {
		const stringified = String(dbRow.created_at);
		const millis = Number(stringified.substring(0, stringified.length - 3) + "000");
		const candidates = byMillis.get(millis);
		let matched;
		if (candidates && candidates.length === 1) matched = candidates[0];
		else if (candidates && candidates.length > 1) matched = candidates.find((c) => c.hash === dbRow.hash);
		else matched = byHash.get(dbRow.hash);
		if (matched) toApply.push({
			id: dbRow.id,
			name: matched.name
		});
		else unmatchedIds.push(dbRow.id);
	}
	if (unmatchedIds.length > 0) throw Error(`While upgrading your database migrations table we found ${unmatchedIds.length} migrations (ids: ${unmatchedIds.join(", ")}) in the database that do not match any local migration. This means that some migrations were applied to the database but are missing from the local environment`);
	const statements = [sql`ALTER TABLE ${table} ADD ${sql.identifier("name")} text`, sql`ALTER TABLE ${table} ADD ${sql.identifier("applied_at")} TIMESTAMP DEFAULT CURRENT_TIMESTAMP`];
	for (const { id, name } of toApply) statements.push(sql`UPDATE ${table} SET ${sql.identifier("name")} = ${name}, ${sql.identifier("applied_at")} = NULL WHERE ${sql.identifier("id")} = ${id}`);
	yield* perform(runner.atomically(statements));
}
/**
* Detects the current version of the migrations table schema and upgrades it if needed.
*
* Version 0: Original schema (id, hash, created_at)
* Version 1: Extended schema (id, hash, created_at, name, applied_at)
*/
function* upgradeIfNeeded(migrationsTable, runner, localMigrations) {
	if ((yield* perform(runner.objects(sql`SELECT 1 FROM information_schema.tables
			WHERE table_name = ${migrationsTable}
			AND table_schema = DATABASE()`, ["1"]))).length === 0) return { newDb: true };
	const rows = yield* perform(runner.objects(sql`SELECT column_name as \`column_name\`
			FROM information_schema.columns
			WHERE table_name = ${migrationsTable}
			AND table_schema = DATABASE()
			ORDER BY ordinal_position`, ["column_name"]));
	if (GET_VERSION_FOR.singlestore(rows.map((r) => r.column_name)) < 1) yield* upToV1(migrationsTable, runner, localMigrations);
	return { newDb: false };
}
/**
* Applies the migrations that the database doesn't have yet, in one transaction (or the driver's equivalent). With
* `init`, records the single local migration as applied, or gives the reason it can't
*/
function* migrate(migrations, runner, config) {
	const migrationsTable = config.migrationsTable ?? "__drizzle_migrations";
	const table = sql.identifier(migrationsTable);
	const record = (migration) => sql`insert into ${table} (\`hash\`, \`created_at\`, \`name\`) values(${migration.hash}, ${migration.folderMillis}, ${migration.name})`;
	const { newDb } = yield* upgradeIfNeeded(migrationsTable, runner, migrations);
	if (newDb) yield* perform(runner.execute(sql`
				CREATE TABLE IF NOT EXISTS ${table} (
					id SERIAL PRIMARY KEY,
					hash TEXT NOT NULL,
					created_at BIGINT,
					name TEXT,
					applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
				)
			`));
	const dbMigrations = yield* perform(runner.objects(sql`select id, hash, created_at, name from ${table}`, [
		"id",
		"hash",
		"created_at",
		"name"
	]));
	if (config.init) {
		if (dbMigrations.length) return { exitCode: "databaseMigrations" };
		if (migrations.length > 1) return { exitCode: "localMigrations" };
		const [migration] = migrations;
		if (!migration) return;
		yield* perform(runner.atomically([record(migration)]));
		return;
	}
	const statements = [];
	for (const migration of getMigrationsToRun({
		localMigrations: migrations,
		dbMigrations
	})) {
		for (const statement of migration.sql) statements.push(sql.raw(statement));
		statements.push(record(migration));
	}
	if (statements.length) yield* perform(runner.atomically(statements));
}
//#endregion
export { migrate, upgradeIfNeeded };
