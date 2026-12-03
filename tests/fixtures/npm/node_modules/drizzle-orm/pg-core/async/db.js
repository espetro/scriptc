import { PgDatabase } from "../db.js";
import { PgAsyncCountBuilder } from "./count.js";
import { PgAsyncDeleteBase } from "./delete.js";
import { PgAsyncInsertBase } from "./insert.js";
import { PgAsyncRelationalQuery } from "./query.js";
import { PgAsyncRaw } from "./raw.js";
import { PgAsyncRefreshMaterializedView } from "./refresh-materialized-view.js";
import { PgAsyncSelectBase } from "./select.js";
import { PgAsyncUpdateBase } from "./update.js";
import { entityKind } from "../../entity.js";
//#region src/pg-core/async/db.ts
const pgAsyncBuilders = {
	select: PgAsyncSelectBase,
	insert: PgAsyncInsertBase,
	update: PgAsyncUpdateBase,
	delete: PgAsyncDeleteBase,
	count: PgAsyncCountBuilder,
	raw: PgAsyncRaw,
	refreshMaterializedView: PgAsyncRefreshMaterializedView,
	relationalQuery: PgAsyncRelationalQuery
};
/** Transactionless definition -  branches out into `PostgreSQL` & `DSQL` variants */
var BasePgAsyncDatabase = class extends PgDatabase {
	static [entityKind] = "BasePgAsyncDatabase";
	constructor(dialect, session, relations, parseRqbJson = false, tagged = false) {
		super(pgAsyncBuilders, dialect, session, relations, parseRqbJson, tagged);
	}
};
var PgAsyncDatabase = class extends BasePgAsyncDatabase {
	static [entityKind] = "PgAsyncDatabase";
	constructor(dialect, session, relations, parseRqbJson = false, tagged = false) {
		super(dialect, session, relations, parseRqbJson, tagged);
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
export { BasePgAsyncDatabase, PgAsyncDatabase, withReplicas };
