import { entityKind } from "../entity.js";
import { NoopLogger } from "../logger.js";
import { PgAsyncPreparedQuery, PgAsyncSession } from "../pg-core/async/session.js";
import { pgRawTextTypeParser } from "../pg-core/codecs.js";
import { types } from "@neondatabase/serverless";
//#region src/neon-http/session.ts
/**
* Per-query `types` returning `pgRawTextOids` as text for codecs to decode, other types through the client's default
* parsers. Applied to queries decoded by codecs (queries with a mapper, but not `call` ones), proxy servers apply them
* to such queries as well.
* Typed as `{}` to be spread into query options: `@neondatabase/serverless` reads per-query `types` since `0.10`, but only
* declares it since `1.0`
*/
const neonHttpRawTextTypes = { types: { getTypeParser: pgRawTextTypeParser((typeId, format) => types.getTypeParser(typeId, format)) } };
var NeonHttpSession = class extends PgAsyncSession {
	relations;
	options;
	static [entityKind] = "NeonHttpSession";
	logger;
	/** @internal */
	client;
	constructor(client, dialect, relations, options = {}) {
		super(dialect);
		this.relations = relations;
		this.options = options;
		this.client = client;
		this.logger = options.logger ?? new NoopLogger();
	}
	prepareQuery(query, mode, _name, mapper) {
		const executor = (params) => {
			const q = this.client.query ?? this.client;
			if (mode === "raw") return (async () => q(query.sql, params, {
				arrayMode: false,
				fullResults: true,
				authToken: this.options.authToken
			}))();
			return q(query.sql, params, {
				arrayMode: mode === "arrays",
				fullResults: true,
				authToken: this.options.authToken,
				...mapper && mode !== "call" ? neonHttpRawTextTypes : void 0
			}).then((it) => it.rows);
		};
		return new PgAsyncPreparedQuery(executor, query, mapper, mode, this.logger, this.options.paramsInErrors);
	}
	async batch(queries) {
		const preparedQueries = [];
		const builtQueries = [];
		const q = this.client.query ?? this.client;
		for (const query of queries) {
			const preparedQuery = query._prepare();
			const builtQuery = preparedQuery.getQuery();
			preparedQueries.push(preparedQuery);
			builtQueries.push(q(builtQuery.sql, builtQuery.params, {
				fullResults: true,
				arrayMode: preparedQuery.mode === "arrays",
				...preparedQuery.mode === "arrays" && preparedQuery.mapper ? neonHttpRawTextTypes : void 0
			}));
		}
		return (await this.client.transaction(builtQueries, {
			authToken: this.options.authToken,
			fullResults: true,
			arrayMode: true
		})).map((result, i) => preparedQueries[i].mapper ? preparedQueries[i].mapper(result.rows) : result);
	}
	async transaction(_transaction, _config = {}) {
		throw new Error("No transactions support in neon-http driver");
	}
};
//#endregion
export { NeonHttpSession, neonHttpRawTextTypes };
