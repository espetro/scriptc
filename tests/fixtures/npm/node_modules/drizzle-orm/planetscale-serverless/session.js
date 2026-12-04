import { entityKind } from "../entity.js";
import { sql } from "../sql/sql.js";
import { NoopLogger } from "../logger.js";
import { MySqlAsyncPreparedQuery, MySqlAsyncSession, MySqlAsyncTransaction } from "../mysql-core/async/session.js";
import { cast } from "@planetscale/database";
//#region src/planetscale-serverless/session.ts
const rawTextFieldTypes = /* @__PURE__ */ new Set([
	"INT64",
	"UINT64",
	"DECIMAL",
	"DATE",
	"DATETIME",
	"TIMESTAMP",
	"TIME"
]);
/**
* Per-query `cast` returning `rawTextFieldTypes` as text for codecs to decode, other fields through the given `cast`.
* Applied to queries decoded by codecs (queries with a mapper), proxy servers apply it to such queries as well
* @param clientCast - the client's own `cast`, the driver's default `cast` if omitted
*/
const makePlanetscaleRawTextCast = (clientCast = cast) => (field, value) => rawTextFieldTypes.has(field.type) ? value : clientCast(field, value);
var PlanetscaleSession = class PlanetscaleSession extends MySqlAsyncSession {
	baseClient;
	relations;
	options;
	static [entityKind] = "PlanetscaleSession";
	logger;
	client;
	rawTextCast;
	constructor(baseClient, dialect, tx, relations, options = {}) {
		super(dialect);
		this.baseClient = baseClient;
		this.relations = relations;
		this.options = options;
		this.client = tx ?? baseClient;
		this.logger = options.logger ?? new NoopLogger();
		this.rawTextCast = makePlanetscaleRawTextCast(baseClient.config.cast ?? cast);
	}
	prepareQuery(query, mode, mapper) {
		const { client } = this;
		const queryConfig = {
			as: mode === "arrays" ? "array" : "object",
			...mapper ? { cast: this.rawTextCast } : void 0
		};
		const executor = async (params = []) => {
			const raw = client.execute(query.sql, params, queryConfig);
			if (mode !== "raw") return raw.then(({ rows }) => rows);
			if (!mapper) return raw;
			return raw.then(({ insertId, rowsAffected }) => ({
				insertId: Number.parseFloat(insertId),
				affectedRows: rowsAffected
			}));
		};
		return new MySqlAsyncPreparedQuery(executor, void 0, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	transaction(transaction) {
		return this.baseClient.transaction((pstx) => {
			const session = new PlanetscaleSession(this.baseClient, this.dialect, pstx, this.relations, this.options);
			return transaction(new PlanetScaleTransaction(this.dialect, session, this.relations));
		});
	}
};
var PlanetScaleTransaction = class PlanetScaleTransaction extends MySqlAsyncTransaction {
	static [entityKind] = "PlanetScaleTransaction";
	constructor(dialect, session, relations, nestedIndex = 0) {
		super(dialect, session, relations, nestedIndex);
	}
	async transaction(transaction) {
		const savepointName = `sp${this.nestedIndex + 1}`;
		const tx = new PlanetScaleTransaction(this.dialect, this.session, this.relations, this.nestedIndex + 1);
		await tx.execute(sql.raw(`savepoint ${savepointName}`));
		try {
			const result = await transaction(tx);
			await tx.execute(sql.raw(`release savepoint ${savepointName}`));
			return result;
		} catch (err) {
			await tx.execute(sql.raw(`rollback to savepoint ${savepointName}`)).catch(() => {});
			throw err;
		}
	}
};
//#endregion
export { PlanetScaleTransaction, PlanetscaleSession, makePlanetscaleRawTextCast };
