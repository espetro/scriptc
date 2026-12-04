import { entityKind } from "../../entity.js";
import { SQL, sql } from "../../sql/sql.js";
//#region src/pg-core/query-builders/count.ts
var PgCountBuilder = class PgCountBuilder extends SQL {
	countConfig;
	static [entityKind] = "PgCountBuilder";
	dialect;
	session;
	static buildCount(source, filters, parens) {
		const where = sql` where ${filters}`.if(filters);
		const query = sql`select count(*) from ${source}${where}`;
		return parens ? sql`(${query})` : query;
	}
	constructor(countConfig) {
		super(PgCountBuilder.buildCount(countConfig.source, countConfig.filters, true).queryChunks);
		this.countConfig = countConfig;
		this.dialect = countConfig.dialect;
		this.session = countConfig.session;
		this.mapWith((e) => {
			if (typeof e === "number") return e;
			return Number(e ?? 0);
		});
	}
	executableSql;
	build() {
		if (!this.executableSql) {
			const { source, filters } = this.countConfig;
			this.executableSql = PgCountBuilder.buildCount(source, filters);
		}
		return this.dialect.sqlToQuery(this.executableSql);
	}
	/**
	* Runs the query and returns a Promise of the result, with values for any `sql.placeholder()` it contains.
	*
	* Eager: the query is sent as soon as `execute` is called, whether or not the Promise is awaited. The builder
	* itself is lazy: awaiting it runs it the same way, and passing it to a batch runs it there instead.
	*/
	execute(placeholderValues) {
		return this._prepare().execute(placeholderValues);
	}
	/**
	* Prepares the count on the session, for both runtimes: run on it's own, or as an item of a driver's `batch`
	*
	* @internal
	*/
	_prepare() {
		return this.session.prepareQuery(this.build(), "arrays", false, (rows) => {
			const v = rows[0]?.[0];
			if (typeof v === "number") return v;
			return v ? Number(v) : 0;
		});
	}
};
//#endregion
export { PgCountBuilder };
