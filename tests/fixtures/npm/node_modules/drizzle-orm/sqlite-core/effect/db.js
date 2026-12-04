import { SQLiteDatabase } from "../db.js";
import { entityKind } from "../../entity.js";
import { SQLiteEffectCountBuilder } from "./count.js";
import { SQLiteEffectDeleteBase } from "./delete.js";
import { SQLiteEffectInsertBase } from "./insert.js";
import { SQLiteEffectRelationalQuery } from "./query.js";
import { SQLiteEffectRaw } from "./raw.js";
import { SQLiteEffectSelectBase } from "./select.js";
import { SQLiteEffectUpdateBase } from "./update.js";
//#region src/sqlite-core/effect/db.ts
const sqliteEffectBuilders = {
	select: SQLiteEffectSelectBase,
	insert: SQLiteEffectInsertBase,
	update: SQLiteEffectUpdateBase,
	delete: SQLiteEffectDeleteBase,
	count: SQLiteEffectCountBuilder,
	raw: SQLiteEffectRaw,
	relationalQuery: SQLiteEffectRelationalQuery
};
var SQLiteEffectDatabase = class extends SQLiteDatabase {
	static [entityKind] = "SQLiteEffectDatabase";
	constructor(dialect, session, relations, forbidJsonb) {
		super(sqliteEffectBuilders, void 0, dialect, session, relations, forbidJsonb);
	}
	transaction(transaction) {
		return this.session.transaction(transaction);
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
export { SQLiteEffectDatabase, withReplicas };
