import { PgCodecs } from "../../pg-core/codecs.js";
//#region src/postgres/aurora/codecs.d.ts
/** Variant of {@link postgresCodecs} for AWS Data API, which formats values itself with no per-query alternative */
declare const postgresAuroraCodecs: PgCodecs;
//#endregion
export { postgresAuroraCodecs };