import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/singlestore-core/expressions.ts
function concat(...values) {
	return sql`concat(${sql.join(values.map((value) => sql`${value}`), sql`, `)})`;
}
function substring(column, { from, for: _for }) {
	return _for === void 0 ? sql`substring(${column} from ${from})` : sql`substring(${column} from ${from} for ${_for})`;
}
function dotProduct(column, value) {
	return sql`${column} <*> ${JSON.stringify(value)}`;
}
function euclideanDistance(column, value) {
	return sql`${column} <-> ${JSON.stringify(value)}`;
}
//#endregion
export { concat, dotProduct, euclideanDistance, substring };
