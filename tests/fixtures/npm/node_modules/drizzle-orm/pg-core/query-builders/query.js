import { entityKind, is } from "../../entity.js";
import { tracer } from "../../tracing.js";
//#region src/pg-core/query-builders/query.ts
var RelationalQueryBuilder = class {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	parseJson;
	builder;
	static [entityKind] = "PgRelationalQueryBuilderV2";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(schema, table, tableConfig, dialect, session, parseJson, builder = PgRelationalQuery) {
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.parseJson = parseJson;
		this.builder = builder;
	}
	findMany(config) {
		return new this.builder(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "many", this.parseJson);
	}
	findFirst(config) {
		return new this.builder(this.schema, this.table, this.tableConfig, this.dialect, this.session, config ?? true, "first", this.parseJson);
	}
};
var PgRelationalQuery = class {
	schema;
	table;
	tableConfig;
	dialect;
	session;
	config;
	mode;
	parseJson;
	static [entityKind] = "PgRelationalQueryV2";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	/** @internal */
	mapper;
	/** @internal */
	shape;
	constructor(schema, table, tableConfig, dialect, session, config, mode, parseJson) {
		this.schema = schema;
		this.table = table;
		this.tableConfig = tableConfig;
		this.dialect = dialect;
		this.session = session;
		this.config = config;
		this.mode = mode;
		this.parseJson = parseJson;
	}
	/** @internal */
	_getQuery() {
		return this.dialect.buildRelationalQuery({
			schema: this.schema,
			table: this.table,
			tableConfig: this.tableConfig,
			queryConfig: this.config,
			mode: this.mode
		});
	}
	getSQL() {
		return this._getQuery().sql;
	}
	_toSQL() {
		const query = this._getQuery();
		return {
			query,
			builtQuery: this.dialect.sqlToQuery(query.sql)
		};
	}
	toSQL() {
		return this._toSQL().builtQuery;
	}
	/**
	* Prepares the query on the session, for both runtimes: the session decides what the prepared query's `execute`
	* returns. Rows are mapped by the driver's shape when it has one, by a row mapper otherwise. The runtime's
	* builder narrows the return type.
	*
	* @internal
	*/
	_prepare(name, generateName = false) {
		return tracer.startActiveSpan("drizzle.prepareQuery", () => {
			const { dialect } = this;
			const isFirst = this.mode === "first";
			const { query, builtQuery } = this._toSQL();
			const shape = this.shape ??= dialect.shapeGenerator?.({
				type: "relational",
				fields: query.selection
			}, void 0);
			const mapper = this.mapper ??= shape ? isFirst ? (rows) => rows[0] : void 0 : dialect.mapperGenerators.relationalRows({
				isFirst,
				parseJson: this.parseJson,
				parseJsonIfString: false,
				rootJsonMappers: false,
				selection: query.selection,
				arrayModeRoot: true
			});
			return this.session.prepareQuery(builtQuery, shape ? "objects" : "arrays", name ?? generateName, mapper, shape);
		});
	}
};
//#endregion
export { PgRelationalQuery, RelationalQueryBuilder };
