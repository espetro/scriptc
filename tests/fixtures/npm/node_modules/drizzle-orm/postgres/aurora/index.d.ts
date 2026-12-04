import { postgresAuroraCodecs } from "./codecs.js";
import { PostgresAuroraDialect } from "./dialect.js";
import { PostgresAuroraClient, PostgresAuroraQueryResult, PostgresAuroraQueryResultHKT, PostgresAuroraSession, PostgresAuroraSessionOptions, PostgresAuroraTransaction } from "./session.js";
import { PostgresAuroraDatabase, drizzle } from "./driver.js";
import { buildShape, createShapeGenerator } from "../shape.js";
import "./shape.js";
export * from "#postgres/aurora";
export { PostgresAuroraClient, PostgresAuroraDatabase, PostgresAuroraDialect, PostgresAuroraQueryResult, PostgresAuroraQueryResultHKT, PostgresAuroraSession, PostgresAuroraSessionOptions, PostgresAuroraTransaction, buildShape, createShapeGenerator, drizzle, postgresAuroraCodecs };