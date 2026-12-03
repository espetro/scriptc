//#region src/up-migrations/utils.ts
const GET_VERSION_FOR = {
	mysql: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	pg: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	effect: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	mssql: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	cockroach: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	singlestore: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	},
	sqlite: (columns) => {
		if (columns.includes("name")) return 1;
		return 0;
	}
};
/** Gives the rows of an array-mode query as objects of `columns` */
const arrayRowsToObjects = (rows, columns) => rows.map((row) => {
	const object = {};
	for (let i = 0; i < columns.length; ++i) object[columns[i]] = row[i];
	return object;
});
function proxyMigrationRunner(dialect, callback, queries) {
	return {
		execute: queries.execute,
		objects: queries.objects,
		atomically: (statements) => callback(statements.map((statement) => dialect.sqlToQuery(statement.inlineParams()).sql))
	};
}
//#endregion
export { GET_VERSION_FOR, arrayRowsToObjects, proxyMigrationRunner };
