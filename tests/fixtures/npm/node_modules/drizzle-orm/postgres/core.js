import { PostgresDatabase, construct } from "./driver-core.js";
//#region src/postgres/core.ts
function drizzle(config) {
	const { client, ...rest } = config;
	return construct(client, rest);
}
//#endregion
export { PostgresDatabase, drizzle };
