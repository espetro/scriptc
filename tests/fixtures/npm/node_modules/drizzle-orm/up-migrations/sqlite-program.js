import { GET_VERSION_FOR } from "./utils.js";
import { sql } from "../sql/sql.js";
import { getMigrationsToRun } from "../migrator.utils.js";
import { perform } from "../runtime/core.js";
//#region src/up-migrations/sqlite-program.ts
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
	let unmatched = [];
	for (const dbRow of dbRows) {
		const stringified = String(dbRow.created_at);
		const millis = Number(stringified.substring(0, stringified.length - 3) + "000");
		const candidates = byMillis.get(millis);
		let matched;
		let matchedBy = null;
		if (candidates && candidates.length === 1) {
			matched = candidates[0];
			matchedBy = "millis";
		} else if (candidates && candidates.length > 1) {
			matched = candidates.find((c) => c.hash && dbRow.hash && c.hash === dbRow.hash);
			if (matched) matchedBy = "hash";
		} else {
			matched = byHash.get(dbRow.hash);
			if (matched) matchedBy = "hash";
		}
		if (matched) toApply.push({
			id: dbRow.id,
			name: matched.name,
			hash: dbRow.hash,
			created_at: stringified,
			matchedBy: dbRow.id ? "id" : matchedBy
		});
		else unmatched.push(dbRow);
	}
	if (unmatched.length > 0) throw Error(`While upgrading your database migrations table we found ${unmatched.length} (${unmatched.map((it) => `[id: ${it.id}, created_at: ${it.created_at}]`).join(", ")}) migrations in the database that do not match any local migration. This means that some migrations were applied to the database but are missing from the local environment`);
	const statements = [sql`ALTER TABLE ${table} ADD COLUMN ${sql.identifier("name")} text`, sql`ALTER TABLE ${table} ADD COLUMN ${sql.identifier("applied_at")} TEXT`];
	for (const backfillEntry of toApply) {
		const updateQuery = sql`UPDATE ${table} SET ${sql.identifier("name")} = ${backfillEntry.name}, ${sql.identifier("applied_at")} = NULL WHERE`;
		if (backfillEntry.id) updateQuery.append(sql` ${sql.identifier("id")} = ${backfillEntry.id}`);
		else if (backfillEntry.matchedBy === "millis") updateQuery.append(sql` ${sql.identifier("created_at")} = ${backfillEntry.created_at}`);
		else updateQuery.append(sql` ${sql.identifier("hash")} = ${backfillEntry.hash}`);
		statements.push(updateQuery);
	}
	yield* perform(runner.atomically(statements));
}
/**
* Detects the current version of the migrations table schema and upgrades it if needed.
*
* Version 0: Original schema (id, hash, created_at)
* Version 1: Extended schema (id, hash, created_at, name, applied_at)
*/
function* upgradeIfNeeded(migrationsTable, runner, localMigrations) {
	if ((yield* perform(runner.objects(sql`SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ${migrationsTable}`, ["1"]))).length === 0) return { newDb: true };
	const rows = yield* perform(runner.objects(sql`SELECT name as column_name FROM pragma_table_info(${migrationsTable})`, ["column_name"]));
	if (GET_VERSION_FOR.sqlite(rows.map((r) => r.column_name)) < 1) yield* upToV1(migrationsTable, runner, localMigrations);
	return { newDb: false };
}
/**
* Applies the migrations that the database doesn't have yet, all or none of them. With `init`, records the single
* local migration as applied, or gives the reason it can't
*/
function* migrate(migrations, runner, config) {
	const migrationsTable = typeof config === "object" ? config.migrationsTable ?? "__drizzle_migrations" : "__drizzle_migrations";
	const table = sql.identifier(migrationsTable);
	const record = (migration) => sql`insert into ${table} ("hash", "created_at", "name", "applied_at") values(${migration.hash}, ${migration.folderMillis}, ${migration.name}, ${(/* @__PURE__ */ new Date()).toISOString()})`;
	const { newDb } = yield* upgradeIfNeeded(migrationsTable, runner, migrations);
	if (newDb) yield* perform(runner.execute(sql`
				CREATE TABLE IF NOT EXISTS ${table} (
					id INTEGER PRIMARY KEY,
					hash text NOT NULL,
					created_at numeric,
					name text,
					applied_at TEXT
				)
			`));
	const dbMigrations = yield* perform(runner.objects(sql`SELECT id, hash, created_at, name FROM ${table}`, [
		"id",
		"hash",
		"created_at",
		"name"
	]));
	if (typeof config === "object" && config.init) {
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
