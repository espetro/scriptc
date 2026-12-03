import { MySqlRelationalQuery } from "../query-builders/query.js";
import { MySqlRunnableQuery } from "../query-builders/runnable.js";
import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
//#region src/mysql-core/async/query.ts
var MySqlAsyncRelationalQuery = class extends MySqlRelationalQuery {
	static [entityKind] = "MySqlAsyncRelationalQueryV2";
};
applyMixins(MySqlAsyncRelationalQuery, [QueryPromise, MySqlRunnableQuery]);
//#endregion
export { MySqlAsyncRelationalQuery };
