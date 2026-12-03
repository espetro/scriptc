import { sql } from "../sql/sql.js";
export * from "../sql/expressions/index.js";
//#region src/cockroach-core/expressions.ts
function concat(column, value) {
	return sql`${column} || ${value}`;
}
function substring(column, options) {
	if (options.fromPattern !== void 0) return options.escape === void 0 ? sql`substring(${column} from ${options.fromPattern})` : sql`substring(${column}, ${options.fromPattern}, ${options.escape})`;
	const chunks = [sql`substring(`, column];
	if (options.from !== void 0) chunks.push(sql` from (${options.from})::int8`);
	if (options.for !== void 0) chunks.push(sql` for ${options.for}`);
	chunks.push(sql`)`);
	return sql.join(chunks);
}
//#endregion
export { concat, substring };
