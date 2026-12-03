import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import {
  CompiledQuery,
  Kysely,
  SqliteAdapter,
  SqliteIntrospector,
  SqliteQueryCompiler,
  type DatabaseConnection,
  type Driver,
  type QueryResult,
} from "kysely";

interface DB {
  users: { id: number; name: string };
}

function createDriver() {
  const client = new DatabaseSync(":memory:");
  const connection: DatabaseConnection = {
    async executeQuery<R>(compiledQuery: CompiledQuery): Promise<QueryResult<R>> {
      const stmt = client.prepare(compiledQuery.sql);
      if (/^\s*select\b/i.test(compiledQuery.sql)) {
        return { rows: stmt.all(...(compiledQuery.parameters as SQLInputValue[])) as R[] };
      }
      const result = stmt.run(...(compiledQuery.parameters as SQLInputValue[]));
      return {
        rows: [] as R[],
        numAffectedRows: BigInt(result.changes),
        insertId: BigInt(result.lastInsertRowid),
      };
    },
    async *streamQuery<R>(): AsyncIterableIterator<QueryResult<R>> {
      throw new Error("streamQuery not implemented by this fixture");
    },
  };
  const driver: Driver & { exec(sql: string): void } = {
    async init(): Promise<void> {},
    exec(sql: string): void {
      client.exec(sql);
    },
    async acquireConnection(): Promise<DatabaseConnection> {
      return connection;
    },
    async beginTransaction(connection: DatabaseConnection): Promise<void> {
      await connection.executeQuery(CompiledQuery.raw("begin"));
    },
    async commitTransaction(connection: DatabaseConnection): Promise<void> {
      await connection.executeQuery(CompiledQuery.raw("commit"));
    },
    async rollbackTransaction(connection: DatabaseConnection): Promise<void> {
      await connection.executeQuery(CompiledQuery.raw("rollback"));
    },
    async releaseConnection(): Promise<void> {},
    async destroy(): Promise<void> {
      client.close();
    },
  };
  return driver;
}

const driver = createDriver();
const db = new Kysely<DB>({
  dialect: {
    createAdapter: () => new SqliteAdapter(),
    createDriver: () => driver,
    createIntrospector: (introspectedDb) => new SqliteIntrospector(introspectedDb),
    createQueryCompiler: () => new SqliteQueryCompiler(),
  },
});

driver.exec("create table users (id integer primary key, name text not null)");
await db.insertInto("users").values({ id: 1, name: "Ada" }).execute();
await db.insertInto("users").values({ id: 2, name: "Grace" }).execute();
await db.transaction().execute(async (trx) => {
  await trx.updateTable("users").set({ name: "Augusta" }).where("id", "=", 1).execute();
  await trx.insertInto("users").values({ id: 3, name: "Hedy" }).execute();
});
const rows = await db
  .selectFrom("users")
  .select("name")
  .where("id", ">=", 1)
  .orderBy("id", "desc")
  .execute();
console.log(`kysely:${rows.map((row) => row.name).join(",")}:${rows.length}`);
await db.destroy();
