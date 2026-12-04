import { GET_VERSION_FOR } from "./utils.js";
import { sql } from "../sql/sql.js";
import { getMigrationsToRun } from "../migrator.utils.js";
import { perform } from "../runtime/core.js";
//#region src/up-migrations/pg-program.ts
/**
* Upgrade from version 0 to version 1:
* 1. Read all existing DB migrations
* 2. Sort localMigrations ASC by millis and if the same - sort by name
* 3. Match each DB row to a local migration
* If multiple migrations share the same second, use hash matching as a tiebreaker
* Not implemented for now -> If hash matching fails, fall back to serial id ordering
* 5. Create extra column and backfill names for matched migrations
*/
function* upToV1(migrationsSchema, migrationsTable, runner, localMigrations, table) {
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
	const statements = [sql`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${sql.identifier("name")} text`, sql`ALTER TABLE ${table} ADD COLUMN IF NOT EXISTS ${sql.identifier("applied_at")} timestamp with time zone DEFAULT now()`];
	for (const { id, name } of toApply) statements.push(sql`UPDATE ${table} SET ${sql.identifier("name")} = ${name}, ${sql.identifier("applied_at")} = NULL WHERE ${sql.identifier("id")} = ${id}`);
	yield* perform(runner.atomically(statements));
}
/**
* Detects the current version of the migrations table schema and upgrades it if needed.
*
* Version 0: Original schema (id, hash, created_at)
* Version 1: Extended schema (id, hash, created_at, name, applied_at)
*/
function* upgradeIfNeeded(migrationsSchema, migrationsTable, runner, localMigrations, table = sql`${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)}`) {
	if ((yield* perform(runner.objects(sql`SELECT 1 FROM information_schema.tables
			WHERE table_schema = ${migrationsSchema}
			AND table_name = ${migrationsTable}`, ["1"]))).length === 0) return { newDb: true };
	const rows = yield* perform(runner.objects(sql`SELECT
				n.nspname AS "schema",
				c.relname AS "table_name",
				a.attname AS "column_name",
				pg_catalog.format_type(a.atttypid, a.atttypmod) AS "type"
			FROM
				pg_catalog.pg_attribute a
				JOIN pg_catalog.pg_class c ON c.oid = a.attrelid
				JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
			WHERE
				a.attnum > 0
				AND NOT a.attisdropped
				AND n.nspname = ${migrationsSchema}
				AND c.relname = ${migrationsTable}
			ORDER BY a.attnum;`, [
		"schema",
		"table_name",
		"column_name",
		"type"
	]));
	if (GET_VERSION_FOR.pg(rows.map((r) => r.column_name)) < 1) yield* upToV1(migrationsSchema, migrationsTable, runner, localMigrations, table);
	return { newDb: false };
}
/**
* Applies the migrations that the database doesn't have yet, in one transaction (or the driver's equivalent). With
* `init`, records the single local migration as applied, or gives the reason it can't.
*
* `schemaless`: the table is referenced unqualified, from the session's `search_path`, and no schema is created; the
* upgrade looks for it in `public` (`xata-http`)
*/
function* migrate(migrations, runner, config, schemaless) {
	const migrationsTable = typeof config === "string" ? "__drizzle_migrations" : config.migrationsTable ?? "__drizzle_migrations";
	const migrationsSchema = schemaless ? "public" : typeof config === "string" ? "drizzle" : config.migrationsSchema ?? "drizzle";
	const table = schemaless ? sql`${sql.identifier(migrationsTable)}` : sql`${sql.identifier(migrationsSchema)}.${sql.identifier(migrationsTable)}`;
	const record = (migration) => sql`insert into ${table} ("hash", "created_at", "name") values(${migration.hash}, ${migration.folderMillis}, ${migration.name ?? null})`;
	if (!schemaless) yield* perform(runner.execute(sql`CREATE SCHEMA IF NOT EXISTS ${sql.identifier(migrationsSchema)}`));
	const { newDb } = yield* upgradeIfNeeded(migrationsSchema, migrationsTable, runner, migrations, table);
	if (newDb) yield* perform(runner.execute(sql`
				CREATE TABLE IF NOT EXISTS ${table} (
					id SERIAL PRIMARY KEY,
					hash text NOT NULL,
					created_at bigint,
					name text,
					applied_at timestamp with time zone DEFAULT now()
				)
			`));
	const dbMigrations = yield* perform(runner.objects(sql`select id, hash, created_at, name from ${table}`, [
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
