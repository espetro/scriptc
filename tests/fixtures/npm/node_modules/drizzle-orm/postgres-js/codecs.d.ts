import { Sql } from "postgres";
//#region src/postgres-js/codecs.d.ts
/** JSON param marker exists only on client and isn't importable outside of it */
declare const postgresJsCodecs: (client: Sql) => import("../pg-core/codecs.js").PgCodecs;
//#endregion
export { postgresJsCodecs };