import { entityKind, is } from "../../entity.js";
//#region src/mysql-core/query-builders/runnable.ts
var MySqlRunnableQuery = class {
	static [entityKind] = "MySqlRunnableQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	prepare() {
		return this._prepare();
	}
	execute(placeholderValues) {
		return this._prepare().execute(placeholderValues);
	}
};
//#endregion
export { MySqlRunnableQuery };
