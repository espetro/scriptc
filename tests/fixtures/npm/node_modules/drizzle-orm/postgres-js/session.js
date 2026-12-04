import { entityKind } from "../entity.js";
import { decodeUtf8 } from "../utils.js";
import { NoopLogger } from "../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession, PgAsyncTransaction } from "../pg-core/async/session.js";
import { pgRawTextOids } from "../pg-core/codecs.js";
//#region src/postgres-js/session.ts
/**
* `postgres.js` has no per-query parser options, so queries decoded by codecs (queries with a mapper, but not `call`
* ones) are executed in `raw` mode and decoded here: `pgRawTextOids` stay text for codecs to decode, other columns go
* through the client's own parsers and value transform exactly as `postgres.js` applies them in non-raw modes. Proxy
* servers apply it to such queries as well
* @param mode - `objects` keys rows by column names
*/
function decodePostgresJsRawRows(client, rows, mode = "arrays") {
	const columns = rows.columns;
	const valueFrom = client.options?.transform?.value?.from;
	const decoders = columns.map((column) => {
		if (pgRawTextOids.has(column.type)) return (value) => value === null ? null : decodeUtf8(value);
		const { parser } = column;
		const parse = !parser ? (value) => decodeUtf8(value) : parser.array === true ? (value) => parser(decodeUtf8(value.subarray(1))) : (value) => parser(decodeUtf8(value));
		return valueFrom ? (value) => valueFrom(value === null ? null : parse(value), column) : (value) => value === null ? null : parse(value);
	});
	const { length } = rows;
	if (mode === "objects") {
		const out = new Array(length);
		for (let i = 0; i < length; ++i) {
			const row = rows[i];
			const decoded = {};
			for (let j = 0; j < row.length; ++j) decoded[columns[j].name] = decoders[j](row[j]);
			out[i] = decoded;
		}
		return out;
	}
	const out = new Array(length);
	for (let i = 0; i < length; ++i) {
		const row = rows[i];
		const decoded = new Array(row.length);
		for (let j = 0; j < row.length; ++j) decoded[j] = decoders[j](row[j]);
		out[i] = decoded;
	}
	return out;
}
var PostgresJsSession = class PostgresJsSession extends PgAsyncSession {
	client;
	relations;
	options;
	static [entityKind] = "PostgresJsSession";
	logger;
	constructor(client, dialect, relations, options = {}) {
		super(dialect);
		this.client = client;
		this.relations = relations;
		this.options = options;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, name, mapper) {
		const executor = async (params) => {
			if (mapper && mode !== "call") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).raw().then((rows) => decodePostgresJsRawRows(this.client, rows, mode === "objects" ? "objects" : "arrays"));
			if (mode === "objects" || mode === "call") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).then((rows) => Object.values(rows));
			if (mode === "raw") return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false });
			return this.client.unsafe(query.sql, params ?? [], { prepare: name !== false }).values().then((rows) => Object.values(rows));
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	transaction(transaction, config) {
		return this.client.begin(async (client) => {
			const session = new PostgresJsSession(client, this.dialect, this.relations, this.options);
			const tx = new PostgresJsTransaction(this.dialect, session, this.relations);
			if (config) await tx.setTransaction(config);
			return transaction(tx);
		});
	}
};
var PostgresJsTransaction = class PostgresJsTransaction extends PgAsyncTransaction {
	session;
	static [entityKind] = "PostgresJsTransaction";
	constructor(dialect, session, relations, nestedIndex = 0) {
		super(dialect, session, relations, nestedIndex, false);
		this.session = session;
	}
	transaction(transaction) {
		return this.session.client.savepoint((client) => {
			const session = new PostgresJsSession(client, this.dialect, this._.relations, this.session.options);
			return transaction(new PostgresJsTransaction(this.dialect, session, this._.relations));
		});
	}
};
//#endregion
export { PostgresJsSession, PostgresJsTransaction, decodePostgresJsRawRows };
