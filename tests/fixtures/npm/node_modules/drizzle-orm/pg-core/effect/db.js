import { PgDatabase } from "../db.js";
import { PgEffectDeleteBase } from "./delete.js";
import { PgEffectRefreshMaterializedView } from "./refresh-materialized-view.js";
import { PgEffectRelationalQuery } from "./query.js";
import { PgEffectUpdateBase } from "./update.js";
import { PgEffectRaw } from "./raw.js";
import { PgEffectCountBuilder } from "./count.js";
import { PgEffectSelectBase } from "./select.js";
import { PgEffectInsertBase } from "./insert.js";
import { entityKind } from "../../entity.js";
//#region src/pg-core/effect/db.ts
const pgEffectBuilders = {
	select: PgEffectSelectBase,
	insert: PgEffectInsertBase,
	update: PgEffectUpdateBase,
	delete: PgEffectDeleteBase,
	count: PgEffectCountBuilder,
	raw: PgEffectRaw,
	refreshMaterializedView: PgEffectRefreshMaterializedView,
	relationalQuery: PgEffectRelationalQuery
};
var PgEffectDatabase = class extends PgDatabase {
	static [entityKind] = "EffectPgDatabase";
	constructor(dialect, session, relations, parseRqbJson = false) {
		super(pgEffectBuilders, dialect, session, relations, parseRqbJson);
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
export { PgEffectDatabase, withReplicas };
