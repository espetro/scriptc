import { entityKind, is } from "../entity.js";
import { sql } from "../sql/sql.js";
//#region src/pg-core/procedure.ts
/**
* `throw new PgError('P0001', 'insufficient funds')` inside a procedure body →
* `RAISE EXCEPTION 'insufficient funds' USING ERRCODE = 'P0001'`.
*
* Compile-time only: at runtime the database error surfaces through your driver
* (wrapped in `DrizzleQueryError`), never as a `PgError`.
*/
var PgError = class extends Error {
	code;
	options;
	static [entityKind] = "PgError";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(code, message, options) {
		super(message);
		this.code = code;
		this.options = options;
	}
};
const IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;
var PgProcedure = class {
	name;
	params;
	body;
	schema;
	static [entityKind] = "PgProcedure";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(name, params, body, schema) {
		this.name = name;
		this.params = params;
		this.body = body;
		this.schema = schema;
	}
	/**
	* `CALL "name"(p_a => $1, p_b => $2)` in named notation: omitted defaulted arguments take their
	* defaults, and INOUT result parameters (`DEFAULT NULL`) are omitted entirely.
	*/
	getCallSQL(args) {
		if (!IDENT.test(this.name)) throw new Error(`Invalid procedure name '${this.name}'`);
		const chunks = [];
		for (const key of Object.keys(this.params)) {
			const value = args[key];
			if (value === void 0) continue;
			if (!IDENT.test(key)) throw new Error(`Invalid parameter name '${key}' in procedure '${this.name}'`);
			chunks.push(sql`${sql.raw(`p_${key}`)} => ${value}`);
		}
		const name = this.schema ? sql`${sql.identifier(this.schema)}.${sql.identifier(this.name.toLowerCase())}` : sql.identifier(this.name.toLowerCase());
		return sql`call ${name}(${sql.join(chunks, sql`, `)})`;
	}
};
/**
* Declares a PostgreSQL procedure written in a strict TypeScript subset. drizzle-kit compiles the
* body to PL/pgSQL and manages it in migrations; call it with `db.call(proc, args)`.
*
* @example
* ```ts
* export const transfer = procedure('transfer', { from: 'bigint', to: 'bigint', amount: 'numeric' }, ({ args, sql }) => {
*   const debit = sql`update ${accounts} set ${accounts.balance} = ${accounts.balance} - ${args.amount}
*     where ${accounts.id} = ${args.from} and ${accounts.balance} >= ${args.amount}`;
*   if (debit.count === 0) {
*     throw new PgError('P0001', 'insufficient funds');
*   }
*   sql`update ${accounts} set ${accounts.balance} = ${accounts.balance} + ${args.amount} where ${accounts.id} = ${args.to}`;
*   const row = sql`select ${accounts.balance} from ${accounts} where ${accounts.id} = ${args.from}`.one<{ balance: numeric }>();
*   return { newBalance: row.balance };
* });
*
* const { newBalance } = await db.call(transfer, { from: 1, to: 2, amount: 30 });
* ```
*/
function procedure(name, params, body) {
	return procedureWithSchema(name, params, body, void 0);
}
/**
* A procedure drizzle-kit cannot represent as `procedure(...)` source — e.g. `LANGUAGE sql`, OUT parameters,
* overloaded names or constructs outside the DSL. `drizzle-kit pull` emits one per such procedure, holding its
* definition as the database reports it. drizzle-kit never compiles, creates, alters or drops it: declaring it
* only records that the procedure exists and is managed outside drizzle.
*/
var PgUnsupportedProcedure = class {
	definition;
	static [entityKind] = "PgUnsupportedProcedure";
	static [Symbol.hasInstance](value) {
		return is(value, this);
	}
	constructor(definition) {
		this.definition = definition;
	}
};
/**
* Marks a procedure drizzle-kit should leave alone; see {@link PgUnsupportedProcedure}. The schema and name are
* read from the definition (`CREATE [OR REPLACE] PROCEDURE schema.name(...)`).
*/
procedure.unsupported = (definition) => new PgUnsupportedProcedure(definition);
function isPgUnsupportedProcedure(obj) {
	return is(obj, PgUnsupportedProcedure);
}
/** @internal */
function procedureWithSchema(name, params, body, schema) {
	return new PgProcedure(name, params, body, schema);
}
function isPgProcedure(obj) {
	return is(obj, PgProcedure);
}
//#endregion
export { PgError, PgProcedure, PgUnsupportedProcedure, isPgProcedure, isPgUnsupportedProcedure, procedure, procedureWithSchema };
