import { MySqlDatabase } from "../db.js";
import { MySqlEffectDeleteBase } from "./delete.js";
import { MySqlEffectRelationalQuery } from "./query.js";
import { MySqlEffectUpdateBase } from "./update.js";
import { MySqlEffectRaw } from "./raw.js";
import { MySqlEffectCountBuilder } from "./count.js";
import { MySqlEffectSelectBase } from "./select.js";
import { MySqlEffectInsertBase } from "./insert.js";
import { entityKind } from "../../entity.js";
//#region src/mysql-core/effect/db.ts
const mysqlEffectBuilders = {
	select: MySqlEffectSelectBase,
	insert: MySqlEffectInsertBase,
	update: MySqlEffectUpdateBase,
	delete: MySqlEffectDeleteBase,
	count: MySqlEffectCountBuilder,
	raw: MySqlEffectRaw,
	relationalQuery: MySqlEffectRelationalQuery
};
var MySqlEffectDatabase = class extends MySqlDatabase {
	static [entityKind] = "MySqlEffectDatabase";
	constructor(dialect, session, relations) {
		super(mysqlEffectBuilders, dialect, session, relations);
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
export { MySqlEffectDatabase, withReplicas };
