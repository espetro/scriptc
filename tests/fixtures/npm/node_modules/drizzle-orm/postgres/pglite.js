import { construct } from "./driver-core.js";
import { createPool } from "#postgres/pglite";
import { PGlite } from "@electric-sql/pglite";
export * from "#postgres/pglite";
//#region src/postgres/pglite.ts
const isPglite = (connection) => typeof connection === "object" && typeof connection.execProtocolRawStream === "function";
const createInstance = (connection) => {
	if (typeof connection !== "object") return new PGlite(connection);
	const { dataDir, ...options } = connection;
	return new PGlite(dataDir, options);
};
/**
* Drizzle Postgres on an in-process PGlite: the wire protocol driver of `drizzle-orm/postgres`, with named statements,
* pipelining, `batch`, `pipeline` and the bulk writes, over a PGlite instance instead of a server
*
* PGlite runs one session, so the pool has one connection, which queries share through pipelining. The instance
* stays the caller's when it is passed in as `connection`: closing the pool leaves it open.
*
* ```ts
* import { drizzle } from 'drizzle-orm/postgres/pglite';
*
* const db = drizzle(); // in memory
* const db = drizzle('./data'); // in a data directory
* const db = drizzle({ connection: await PGlite.create() }); // on an instance of your own
* const db = drizzle({ client: createPool(pg, { prepare: false }) }); // on a pool of `drizzle-orm/postgres/client/pglite`
* ```
*/
function drizzle(...params) {
	if (params[0] === void 0 || typeof params[0] === "string") return construct(createPool(createInstance(params[0])), params[1]);
	const { connection, client, ...config } = params[0];
	if (client) return construct(client, config);
	const instance = connection !== void 0 && isPglite(connection) ? connection : createInstance(connection);
	return construct(createPool(instance), config);
}
(function(_drizzle) {
	function mock(config) {
		return construct({}, config);
	}
	_drizzle.mock = mock;
})(drizzle || (drizzle = {}));
//#endregion
export { drizzle };
