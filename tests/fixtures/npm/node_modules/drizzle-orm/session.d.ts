import { Query } from "./sql/sql.js";
//#region src/session.d.ts
interface PreparedQuery {
  getQuery(): Query;
}
//#endregion
export { PreparedQuery };