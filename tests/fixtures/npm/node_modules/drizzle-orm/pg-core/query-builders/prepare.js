import { tracer } from "../../tracing.js";
//#region src/pg-core/query-builders/prepare.ts
/**
* Prepares an insert, update or delete on the session, for both runtimes: the session decides what the prepared
* query's `execute` returns. Rows of `returning` are mapped by the driver's shape when it has one, by a row mapper
* otherwise; without `returning` the driver's raw result comes back
*/
function prepareMutation(session, dialect, config, getSQL, nullableObjectPaths, name) {
	const { returning: fields } = config;
	return tracer.startActiveSpan("drizzle.prepareQuery", () => {
		const shape = fields ? config.shape ??= dialect.shapeGenerator?.({
			type: "plain",
			fields
		}, nullableObjectPaths) : void 0;
		const query = dialect.sqlToQuery(getSQL());
		const mapper = shape || !fields ? void 0 : dialect.mapperGenerators.rows(fields, nullableObjectPaths);
		return session.prepareQuery(query, shape ? "objects" : fields ? "arrays" : "raw", name, mapper, shape);
	});
}
//#endregion
export { prepareMutation };
