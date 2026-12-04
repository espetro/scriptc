// drizzle-orm's sqlite-proxy driver over node:sqlite: the user-written
// executor contract (run/get/all async methods with the array/object
// rowMode) bridging into the driver's query pipeline — the upstream seam
// a custom SQLite backend plugs into.
import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/sqlite-proxy";
import { eq, gt } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const users = sqliteTable("users", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
});

const client = new DatabaseSync(":memory:");
client.exec("create table users (id integer primary key, name text not null)");

// The v1 executor contract: run/get/all async handlers; rows in object
// mode spread out of node:sqlite's null-prototype rows, array mode comes
// from setReturnArrays — the shape the bundled node-sqlite driver itself
// produces.
const db = drizzle({
  run: async (sql: string, params: any[]): Promise<any> => {
    client.prepare(sql).run(...params);
  },
  get: async (sql: string, params: any[], rowMode?: string): Promise<any> => {
    const st = client.prepare(sql);
    st.setReturnArrays(rowMode === "array");
    const row = st.get(...params);
    if (row && rowMode !== "array") return { ...(row as object) };
    return row;
  },
  all: async (sql: string, params: any[], rowMode?: string): Promise<any> => {
    const st = client.prepare(sql);
    st.setReturnArrays(rowMode === "array");
    const rows = st.all(...params);
    if (rowMode !== "array") return rows.map((row) => ({ ...(row as object) }));
    return rows;
  },
});

await db.insert(users).values({ id: 1, name: "Ada" });
await db.insert(users).values({ id: 2, name: "Grace" });
const rows = await db.select().from(users).where(gt(users.id, 0)).orderBy(users.id);
for (const row of rows) console.log("row:" + row.id + ":" + row.name);
const one = await db.select().from(users).where(eq(users.id, 1));
console.log("one:" + one[0]!.name);
await db.update(users).set({ name: "Augusta" }).where(eq(users.id, 1));
const after = await db.select().from(users).where(eq(users.id, 1));
console.log("renamed:" + after[0]!.name);
await db.delete(users).where(eq(users.id, 2));
const rest = await db.select().from(users);
console.log("count:" + rest.length);
