import { entityKind } from "../entity.js";
import * as Effect from "effect/Effect";
import { SafeIntegers } from "effect/sql/SqlClient";
import { SQLiteEffectPreparedQuery, SQLiteEffectSession, SQLiteEffectTransaction } from "../sqlite-core/effect/session.js";
//#region src/effect-sqlite-bun/session.ts
var EffectSQLiteBunSession = class extends SQLiteEffectSession {
	client;
	relations;
	options;
	static [entityKind] = "EffectSQLiteBunSession";
	constructor(client, dialect, relations, options) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
	}
	prepareQuery(query, mode, _prepare, executeMethod, mapper) {
		const withSafeIntegers = mapper ? (effect) => Effect.provideService(effect, SafeIntegers, true) : (effect) => effect;
		return new SQLiteEffectPreparedQuery(executeMethod, {
			all: (params) => {
				const q = this.client.unsafe(query.sql, params);
				if (mode === "arrays") return withSafeIntegers(q.values);
				return withSafeIntegers(q.withoutTransform);
			},
			get: (params) => {
				const q = this.client.unsafe(query.sql, params);
				if (mode === "arrays") return withSafeIntegers(q.values.pipe(Effect.map((e) => e[0])));
				return withSafeIntegers(q.withoutTransform.pipe(Effect.map((e) => e[0])));
			},
			run: (params) => this.client.unsafe(query.sql, params).raw
		}, query, mapper, mode, this.options.logger, this.options.paramsInErrors);
	}
	transaction(transaction) {
		const { dialect, relations } = this;
		return this.client.withTransaction(Effect.gen({ self: this }, function* () {
			return yield* transaction(new EffectSQLiteBunTransaction(dialect, this, relations));
		}));
	}
};
var EffectSQLiteBunTransaction = class extends SQLiteEffectTransaction {
	static [entityKind] = "EffectSQLiteBunTransaction";
	transaction(transaction) {
		return this.session.transaction(transaction);
	}
};
//#endregion
export { EffectSQLiteBunSession, EffectSQLiteBunTransaction };
