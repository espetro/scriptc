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
  posts: { id: number; user_id: number; title: string };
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
driver.exec("create table posts (id integer primary key, user_id integer not null, title text not null)");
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
await db.insertInto("posts").values({ id: 10, user_id: 1, title: "first" }).execute();
await db.insertInto("posts").values({ id: 11, user_id: 1, title: "second" }).execute();
const joined = await db
  .selectFrom("posts")
  .innerJoin("users", "posts.user_id", "users.id")
  .select(["users.name", "posts.title"])
  .orderBy("posts.id")
  .execute();
const firstJoin = joined[0];
console.log(`kysely-join:${joined.length}:${firstJoin?.name}:${firstJoin?.title}`);
await db.deleteFrom("posts").where("id", "=", 11).execute();
const remaining = await db.selectFrom("posts").select("id").execute();
let rolledBack = "no";
try {
  await db.transaction().execute(async (trx) => {
    await trx.insertInto("posts").values({ id: 12, user_id: 2, title: "ghost" }).execute();
    throw new Error("boom");
  });
} catch {
  rolledBack = "yes";
}
const afterRollback = await db.selectFrom("posts").select("id").execute();
console.log(`kysely-more:${remaining.length}:${rolledBack}:${afterRollback.length}`);
await db.destroy();
