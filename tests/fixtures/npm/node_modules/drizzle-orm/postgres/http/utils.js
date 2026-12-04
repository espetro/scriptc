import { is } from "../../entity.js";
import { PgBasePreparedQuery } from "../../pg-core/session.js";
//#region src/postgres/http/utils.ts
/**
* The statements of `batch`, `pipeline` or `parallel`, prepared and in the form the HTTP clients send: the async and
* the Effect drivers build them here, the same way. A prepared query is used as is, a builder is prepared
*
* @internal
*/
function buildHttpMulti(queries) {
	const prepared = new Array(queries.length);
	const built = new Array(queries.length);
	for (let i = 0; i < queries.length; ++i) {
		const item = queries[i];
		const preparedQuery = is(item, PgBasePreparedQuery) ? item : item._prepare();
		const builtQuery = preparedQuery.getQuery();
		prepared[i] = preparedQuery;
		built[i] = {
			sql: builtQuery.sql,
			params: builtQuery.params,
			mode: preparedQuery.mode === "arrays" ? "array" : "object",
			shape: preparedQuery.shape
		};
	}
	return {
		prepared,
		built
	};
}
//#endregion
export { buildHttpMulti };
