import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/pg-core/expressions.ts
function concat(column, value) {
	return sql`${column} || ${value}`;
}
function substring(column, options) {
	if (options.similar !== void 0) return sql`substring(${column} similar ${options.similar} escape ${options.escape})`;
	if (options.fromPattern !== void 0) return sql`substring(${column} from ${options.fromPattern})`;
	const chunks = [sql`substring(`, column];
	if (options.from !== void 0) chunks.push(sql` from (${options.from})::integer`);
	if (options.for !== void 0) chunks.push(sql` for (${options.for})::integer`);
	chunks.push(sql`)`);
	return sql.join(chunks);
}
//#endregion
export { concat, substring };
