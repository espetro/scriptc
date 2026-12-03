import { PostgresClient } from "./session.js";
import { PostgresDatabase } from "./driver-core.js";
import { AnyRelations, EmptyRelations } from "../relations.js";
import { PGliteLike, Pool } from "#postgres/pglite";
import { PGliteOptions } from "@electric-sql/pglite";
import { DrizzlePgConfig } from "../pg-core/utils.js";
export * from "#postgres/pglite";
//#region src/postgres/pglite.d.ts
/** A PGlite instance to run on, or the options of one to create: it's data directory, or PGlite's options */
type PostgresPgliteConnection = PGliteLike | string | (PGliteOptions & {
  dataDir?: string;
});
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
declare function drizzle<TRelations extends AnyRelations = EmptyRelations, TClient extends PostgresClient = Pool>(...params: [] | [string] | [string, DrizzlePgConfig<TRelations>] | [DrizzlePgConfig<TRelations> & ({
  client: TClient;
} | {
  connection?: PostgresPgliteConnection;
})]): PostgresDatabase<TRelations> & {
  $client: PostgresClient extends TClient ? Pool : TClient;
};
declare namespace drizzle {
  function mock<TRelations extends AnyRelations = EmptyRelations>(config?: DrizzlePgConfig<TRelations>): PostgresDatabase<TRelations> & {
    $client: '$client is not available on drizzle.mock()';
  };
}
//#endregion
export { PostgresPgliteConnection, drizzle };