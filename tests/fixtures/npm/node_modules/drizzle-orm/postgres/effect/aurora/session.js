import { entityKind } from "../../../entity.js";
import * as Effect from "effect/Effect";
import { setTransactionSnapshotSQL } from "../../../pg-core/session.js";
import { PgEffectPreparedQuery, PgEffectSession, PgEffectTransaction } from "../../../pg-core/effect/session.js";
//#region src/postgres/effect/aurora/session.ts
var EffectPostgresAuroraSession = class extends PgEffectSession {
	client;
	relations;
	options;
	static [entityKind] = "EffectPostgresAuroraSession";
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
	}
	prepareQuery(query, mode, _name, mapper, shape) {
		const executor = (params) => {
			const result = mode === "arrays" ? this.client.query(query.sql, params ?? [], {
				mode: "array",
				shape
			}) : this.client.query(query.sql, params ?? [], {
				mode: "object",
				shape
			});
			if (mode === "raw") return result;
			return Effect.map(result, (r) => r.rows);
		};
		return new PgEffectPreparedQuery(executor, query, mapper, mode, this.options.logger, this.options.paramsInErrors);
	}
	transaction(transaction, config) {
		const { dialect, relations } = this;
		return this.client.withTransaction(Effect.gen({ self: this }, function* () {
			const tx = new EffectPostgresAuroraTransaction(dialect, this, relations);
			if (typeof config?.snapshot === "string") yield* this.client.query(dialect.sqlToQuery(setTransactionSnapshotSQL(config.snapshot)).sql, [], { mode: "object" });
			return yield* transaction(tx);
		}), {
			deferrable: config?.deferrable,
			isolation: config?.isolationLevel,
			readOnly: config?.accessMode === "read only"
		});
	}
};
var EffectPostgresAuroraTransaction = class extends PgEffectTransaction {
	static [entityKind] = "EffectPostgresAuroraTransaction";
	transaction(transaction) {
		return this.session.transaction(transaction);
	}
};
//#endregion
export { EffectPostgresAuroraSession, EffectPostgresAuroraTransaction };
