import { entityKind } from "../../entity.js";
import { applyMixins } from "../../utils.js";
import { QueryPromise } from "../../query-promise.js";
import { SQLiteCountBuilder } from "../query-builders/count.js";
//#region src/sqlite-core/async/count.ts
var SQLiteAsyncCountBuilder = class extends SQLiteCountBuilder {
	static [entityKind] = "SQLiteAsyncCountBuilder";
	/** @internal The count as the driver gives it: a Promise from async drivers, an `ExecuteResultSync` from sync ones */
	executeRaw(placeholderValues) {
		return this._prepare().execute(placeholderValues);
	}
	async execute(placeholderValues) {
		return await this.executeRaw(placeholderValues);
	}
};
applyMixins(SQLiteAsyncCountBuilder, [QueryPromise]);
var SQLiteSyncCountBuilder = class extends SQLiteAsyncCountBuilder {
	static [entityKind] = "SQLiteSyncCountBuilder";
	sync(placeholderValues) {
		return this.executeRaw(placeholderValues).sync();
	}
};
//#endregion
export { SQLiteAsyncCountBuilder, SQLiteSyncCountBuilder };
