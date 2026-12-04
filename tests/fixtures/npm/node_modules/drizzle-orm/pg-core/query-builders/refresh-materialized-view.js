import { entityKind, is } from "../../entity.js";
import { tracer } from "../../tracing.js";
//#region src/pg-core/query-builders/refresh-materialized-view.ts
var PgRefreshMaterializedView = class {
	session;
	dialect;
	static [entityKind] = "PgRefreshMaterializedView";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	config;
	constructor(view, session, dialect) {
		this.session = session;
		this.dialect = dialect;
		this.config = { view };
	}
	concurrently() {
		if (this.config.withNoData !== void 0) throw new Error("Cannot use concurrently and withNoData together");
		this.config.concurrently = true;
		return this;
	}
	withNoData() {
		if (this.config.concurrently !== void 0) throw new Error("Cannot use concurrently and withNoData together");
		this.config.withNoData = true;
		return this;
	}
	getSQL() {
		return this.dialect.buildRefreshMaterializedViewQuery(this.config);
	}
	toSQL() {
		return this.dialect.sqlToQuery(this.getSQL());
	}
	/**
	* Prepares the query on the session, for both runtimes. The runtime's builder narrows the return type.
	*
	* @internal
	*/
	_prepare(name, generateName = false) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			return this.session.prepareQuery(this.toSQL(), "raw", name ?? generateName, void 0);
		});
	}
};
//#endregion
export { PgRefreshMaterializedView };
