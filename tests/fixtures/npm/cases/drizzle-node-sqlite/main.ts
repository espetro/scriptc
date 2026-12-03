import { drizzle } from "drizzle-orm/node-sqlite";
import { eq } from "drizzle-orm";
import { alias, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

const users = sqliteTable("users", {
  id: integer("id").primaryKey(),
  name: text("name").notNull(),
});
const posts = sqliteTable("posts", {
  id: integer("id").primaryKey(),
  userId: integer("user_id").notNull(),
  title: text("title").notNull(),
});

const db = drizzle(":memory:");
db.$client.exec("create table users (id integer primary key, name text not null)");
db.$client.exec("create table posts (id integer primary key, user_id integer not null, title text not null)");
await db.insert(users).values({ id: 1, name: "Ada" });
await db.insert(users).values({ id: 2, name: "Grace" });
await db.insert(posts).values({ id: 10, userId: 1, title: "first" });
db.transaction((tx) => {
  tx.update(users).set({ name: "Augusta" }).where(eq(users.id, 1)).run();
  tx.insert(posts).values({ id: 11, userId: 2, title: "second" }).run();
});
const user = await db.select().from(users).where(eq(users.id, 1));
const joined = await db
  .select({ title: posts.title, name: users.name })
  .from(posts)
  .innerJoin(users, eq(posts.userId, users.id))
  .orderBy(posts.id);
const postRows = await db.select().from(posts).orderBy(posts.id);
const managers = alias(users, "managers");
const selfJoined = await db
  .select({ name: users.name, manager: managers.name })
  .from(users)
  .innerJoin(managers, eq(users.id, managers.id))
  .orderBy(users.id);
console.log(
  `drizzle:${user[0]?.name}:${joined[0]?.name}:${joined[0]?.title}:${joined.length}:${postRows.length}:${selfJoined.length}:${selfJoined[0]?.manager}`,
);
db.$client.close();
