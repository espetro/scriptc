import { SQLiteDatabase } from "../db.js";
import { SQLiteAsyncCountBuilder, SQLiteSyncCountBuilder } from "./count.js";
import { SQLiteAsyncRelationalQuery, SQLiteSyncRelationalQuery } from "./query.js";
import { entityKind } from "../../entity.js";
import { SQLiteAsyncDeleteBase } from "./delete.js";
import { SQLiteAsyncInsertBase } from "./insert.js";
import { SQLiteAsyncRaw } from "./raw.js";
import { SQLiteAsyncSelectBase } from "./select.js";
import { SQLiteAsyncUpdateBase } from "./update.js";
//#region src/sqlite-core/async/db.ts
const sqliteAsyncBuilders = {
	select: SQLiteAsyncSelectBase,
	insert: SQLiteAsyncInsertBase,
	update: SQLiteAsyncUpdateBase,
	delete: SQLiteAsyncDeleteBase,
	count: SQLiteAsyncCountBuilder,
	raw: SQLiteAsyncRaw,
	relationalQuery: SQLiteAsyncRelationalQuery
};
/** Sync drivers' builders: their counts and relational queries also run with `.sync()` */
const sqliteSyncBuilders = {
	...sqliteAsyncBuilders,
	count: SQLiteSyncCountBuilder,
	relationalQuery: SQLiteSyncRelationalQuery
};
var SQLiteAsyncDatabase = class extends SQLiteDatabase {
	resultKind;
	static [entityKind] = "BaseSQLiteDatabase";
	constructor(resultKind, dialect, session, relations, forbidJsonb) {
		super(resultKind === "sync" ? sqliteSyncBuilders : sqliteAsyncBuilders, resultKind, dialect, session, relations, forbidJsonb);
		this.resultKind = resultKind;
		this._.resultKind = resultKind;
	}
	/** @internal Sync drivers run raw queries right away */
	wrapRaw(prepared, sequel, builtQuery, method) {
		return this.resultKind === "async" ? super.wrapRaw(prepared, sequel, builtQuery, method) : prepared[method]();
	}
	transaction(transaction, config) {
		return this.session.transaction(transaction, config);
	}
};
const withReplicas = (primary, replicas, getReplica = () => replicas[Math.floor(Math.random() * replicas.length)]) => {
	return Object.create(primary, {
		$replica: { get: () => getReplica(replicas) },
		$primary: { value: primary },
		$replicas: { value: replicas }
	});
};
//#endregion
export { SQLiteAsyncDatabase, withReplicas };
