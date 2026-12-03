import { entityKind, is } from "../../entity.js";
import { withSpan } from "../../runtime/core.js";
//#region src/pg-core/query-builders/runnable.ts
var PgRunnableQuery = class {
	static [entityKind] = "PgRunnableQuery";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	prepare(name) {
		return this._prepare(name, true);
	}
	execute(placeholderValues) {
		return withSpan(this.session.runtime, "drizzle.operation", void 0, () => this._prepare().execute(placeholderValues));
	}
};
//#endregion
export { PgRunnableQuery };
