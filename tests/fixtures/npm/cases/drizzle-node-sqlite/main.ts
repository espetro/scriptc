import { drizzle } from "drizzle-orm/node-sqlite";
import { defineRelations, eq, gt, like } from "drizzle-orm";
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

const schema = { users, posts };
const relations = defineRelations(schema, (r) => ({
  users: { posts: r.many.posts() },
  posts: { author: r.one.users({ from: r.posts.userId, to: r.users.id }) },
}));

const db = drizzle(":memory:", { relations });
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
const graces = await db.select().from(users).where(like(users.name, "G%"));
const ids = await db.select().from(users).where(gt(users.id, 1));
await db.update(users).set({ name: "Grace Hopper" }).where(eq(users.id, 2));
const renamed = await db.select().from(users).where(eq(users.id, 2));
try {
  db.transaction((tx) => {
    tx.insert(posts).values({ id: 12, userId: 1, title: "rolled back" }).run();
    throw new Error("boom");
  });
} catch {
  // rolled back
}
const finalPosts = await db.select().from(posts);
console.log(
  `drizzle-more:${graces.length}:${ids.length}:${renamed[0]?.name}:${finalPosts.length}`,
);
db.transaction((tx) => {
  tx.insert(users).values({ id: 3, name: "Hedy" }).run();
  tx.transaction((tx2) => {
    tx2.insert(users).values({ id: 4, name: "Inner" }).run();
  });
});
try {
  db.transaction((tx) => {
    tx.transaction((tx2) => {
      tx2.insert(users).values({ id: 5, name: "Ghost" }).run();
      throw new Error("inner-boom");
    });
  });
} catch {
  // the inner savepoint rolls back the whole outer transaction
}
const nestedRows = await db.select().from(users).orderBy(users.id);
console.log(
  `drizzle-nested:${nestedRows.length}:${nestedRows.some((row) => row.name === "Ghost")}`,
);
const total = await db.$count(users);
console.log(`drizzle-count:${total}`);
const relational = await (db as any).query.users.findMany({ with: { posts: true } });
const firstUser = relational[0];
console.log(
  `drizzle-rel:${relational.length}:${firstUser?.name}:${firstUser?.posts.length}:${firstUser?.posts[0]?.title}`,
);
db.$client.close();
