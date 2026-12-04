import { entityKind, is } from "../../entity.js";
//#region src/mysql-core/async/iterable.ts
/**
* @internal
* `iterator` of the async runtime's builders, mixed into them (`applyMixins`) next to `QueryPromise`: Effect builders
* have no iterator
*/
var MySqlAsyncIterableQuery = class {
	static [entityKind] = "MySqlAsyncIterableQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	async *iterator(placeholderValues) {
		yield* this._prepare().iterator(placeholderValues);
	}
};
//#endregion
export { MySqlAsyncIterableQuery };
