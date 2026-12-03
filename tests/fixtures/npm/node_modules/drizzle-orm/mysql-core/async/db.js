import { MySqlDatabase } from "../db.js";
import { MySqlAsyncCountBuilder } from "./count.js";
import { MySqlAsyncDeleteBase } from "./delete.js";
import { MySqlAsyncInsertBase } from "./insert.js";
import { MySqlAsyncRelationalQuery } from "./query.js";
import { MySqlAsyncRaw } from "./raw.js";
import { MySqlAsyncSelectBase } from "./select.js";
import { MySqlAsyncUpdateBase } from "./update.js";
import { entityKind } from "../../entity.js";
//#region src/mysql-core/async/db.ts
const mysqlAsyncBuilders = {
	select: MySqlAsyncSelectBase,
	insert: MySqlAsyncInsertBase,
	update: MySqlAsyncUpdateBase,
	delete: MySqlAsyncDeleteBase,
	count: MySqlAsyncCountBuilder,
	raw: MySqlAsyncRaw,
	relationalQuery: MySqlAsyncRelationalQuery
};
var MySqlAsyncDatabase = class extends MySqlDatabase {
	static [entityKind] = "MySqlDatabase";
	constructor(dialect, session, relations) {
		super(mysqlAsyncBuilders, dialect, session, relations);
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
export { MySqlAsyncDatabase, withReplicas };
