import { numeric } from "./columns/numeric.js";
import { text } from "./columns/text.js";
import { PgCondition } from "./procedure-conditions.js";
import { Table } from "../table.js";
import { entityKind } from "../entity.js";
import { SQL, SQLWrapper } from "../sql/sql.js";
//#region src/pg-core/procedure.d.ts
/**
 * Procedures are written in a strict TypeScript subset and compiled to PL/pgSQL by drizzle-kit
 * (`generate`, `push`). The body NEVER runs in JavaScript: everything on `ctx` below is a
 * compile-time surface, resolved by the compiler against imports from `drizzle-orm/pg-core`.
 *
 * Annotation types are plain aliases (number-mode, Drizzle-style): `int`, `numeric`, `bigint_`
 * are all TS `number`, so the compiler recovers the intended SQL type from the annotation itself —
 * a bare `number` annotation is a compile error. `numeric` and `text` share their names with the
 * column builders, so one `import { numeric } from 'drizzle-orm/pg-core'` serves both uses.
 */
type int = number;
/** SQL bigint, number-mode. (`bigint` is a reserved TS type name, hence the underscore.) */
type bigint_ = number;
/** SQL bigint, explicit bigint-mode: TS-side `bigint`, `0n` literals. Same SQL type as `bigint_`. */
type bigint64 = bigint;
/** Parameter type names: `procedure('transfer', { from: 'bigint', amount: 'numeric' }, ...)`. */
type PgProcedureTypeName = 'int' | 'bigint' | 'bigint64' | 'numeric' | 'text' | 'boolean';
/** TS-side value type for each parameter type name. */
interface PgProcedureTypeNameToTs {
  int: int;
  bigint: bigint_;
  bigint64: bigint64;
  numeric: numeric;
  text: text;
  boolean: boolean;
}
/**
 * A parameter with a default: `{ limit: { type: 'int', default: 20 } }` → `p_limit integer DEFAULT 20`.
 * The default must be a literal of the parameter's type; `default: null` makes the argument nullable.
 * Defaulted parameters must come last, and become optional for callers.
 */
type PgProcedureParamWithDefault = { [T in PgProcedureTypeName]: {
  readonly type: T;
  readonly default: PgProcedureTypeNameToTs[T] | null;
}; }[PgProcedureTypeName];
type PgProcedureParam = PgProcedureTypeName | PgProcedureParamWithDefault;
type PgProcedureParams = Record<string, PgProcedureParam>;
/** The value type a parameter has inside the body. */
type PgProcedureParamValue<S extends PgProcedureParam> = S extends PgProcedureTypeName ? PgProcedureTypeNameToTs[S] : S extends {
  type: infer T extends PgProcedureTypeName;
  default: infer D;
} ? null extends D ? PgProcedureTypeNameToTs[T] | null : PgProcedureTypeNameToTs[T] : never;
/** Arguments as seen inside the body: every parameter present. */
type PgProcedureArgs<P extends PgProcedureParams> = { readonly [K in keyof P]: PgProcedureParamValue<P[K]>; };
/** Arguments as passed to `db.call()`: defaulted parameters are optional. */
type PgProcedureCallArgs<P extends PgProcedureParams> = { [K in keyof P as P[K] extends PgProcedureTypeName ? K : never]: PgProcedureParamValue<P[K]>; } & { [K in keyof P as P[K] extends PgProcedureTypeName ? never : K]?: PgProcedureParamValue<P[K]>; };
type PgProcedureValue = number | bigint | string | boolean | null;
type PgProcedureRow = Record<string, PgProcedureValue>;
/**
 * What a body may return: nothing, or a flat record of scalars. A returned record compiles to
 * `INOUT "<key>" <type> DEFAULT NULL` parameters, so `CALL` yields one row with exactly these keys.
 */
type PgProcedureReturn = PgProcedureRow | void;
/**
 * Result of a `sql` statement. `count`/`found` compile to `GET DIAGNOSTICS ... = ROW_COUNT`
 * captured immediately after the statement.
 */
interface PgProcedureSqlResult {
  readonly count: bigint_;
  readonly found: boolean;
  /** Exactly one row: `SELECT/RETURNING ... INTO STRICT <record>`. */
  one<T extends PgProcedureRow>(): T;
  /** Zero or one row; `.row` fields are only readable inside `if (res.found) { ... }`. */
  maybeOne<T extends PgProcedureRow>(): PgProcedureMaybeOneResult<T>;
  /**
   * Cursor over many rows → `FOR rec IN <query> LOOP`. Iterate inline or bind first; a binding is
   * single-pass and must be iterated exactly once. Only SELECT/WITH/VALUES can be iterated.
   */
  many<T extends PgProcedureRow = never>(): Iterable<T>;
}
interface PgProcedureMaybeOneResult<T extends PgProcedureRow> {
  readonly count: bigint_;
  readonly found: boolean;
  readonly row: T;
}
/** What `ctx.try()` caught — GET STACKED DIAGNOSTICS fields (`''` when absent). */
interface PgProcedureCaughtError<C extends string> {
  /** The matching entry of the condition list. */
  readonly code: C;
  /** The actual SQLSTATE (a condition name can cover several). */
  readonly sqlstate: text;
  readonly message: text;
  readonly detail: text;
  readonly hint: text;
  readonly constraint: text;
  readonly table: text;
  readonly column: text;
}
/** Narrow with `err === null` / `err !== null`. */
type PgProcedureTryResult<R, C extends string> = {
  res: R;
  err: null;
} | {
  res: null;
  err: PgProcedureCaughtError<C>;
};
/**
 * The procedure context — the single handler parameter. Destructure freely
 * (`({ args, sql }) => ...`) or read members directly (`ctx.sql\`...\``).
 */
interface PgProcedureCtx<P extends PgProcedureParams> {
  /** The procedure's arguments, typed from the params object. Read-only. */
  readonly args: PgProcedureArgs<P>;
  /**
   * A single SQL statement. Interpolations lower to bare (renamed) identifiers, never string
   * concatenation: in-scope values, `args` members, and drizzle tables/columns (emitted quoted).
   */
  readonly sql: (strings: TemplateStringsArray, ...values: (PgProcedureValue | Table | SQLWrapper)[]) => PgProcedureSqlResult;
  /** Deadlock-safe locking: `PERFORM 1 FROM <table> WHERE id IN (...) ORDER BY id FOR UPDATE`. */
  readonly lockRowsOrdered: (table: string, ids: readonly (int | bigint_)[]) => void;
  /** `RAISE NOTICE`; template literal holes become format arguments. */
  readonly notice: (message: PgProcedureValue) => void;
  /** `RAISE WARNING`; same message forms as `notice()`. */
  readonly warning: (message: PgProcedureValue) => void;
  /** `COMMIT;` — the procedure must be CALLed outside an explicit transaction block. */
  readonly commit: () => void;
  /** `ROLLBACK;` — discards the current transaction's work; a new one starts. */
  readonly rollback: () => void;
  /**
   * Run `body` in an exception block: `BEGIN ... EXCEPTION WHEN <conditions> THEN ... END`.
   * On a caught error every change made in `body` is rolled back. The condition list is required.
   */
  readonly try: <R extends PgProcedureRow | void, const C extends PgCondition | (string & {})>(body: () => R, conditions: readonly [C, ...C[]]) => PgProcedureTryResult<R, C>;
  /** `x IS NULL` — the only legal way to test nullable values. */
  readonly isNull: (value: PgProcedureValue) => boolean;
  /** `coalesce(a, b, ...)`. */
  readonly coalesce: <T extends PgProcedureValue>(...values: (T | null)[]) => T;
}
type PgProcedureBody<P extends PgProcedureParams, R extends PgProcedureReturn> = (ctx: PgProcedureCtx<P>) => R;
/**
 * `throw new PgError('P0001', 'insufficient funds')` inside a procedure body →
 * `RAISE EXCEPTION 'insufficient funds' USING ERRCODE = 'P0001'`.
 *
 * Compile-time only: at runtime the database error surfaces through your driver
 * (wrapped in `DrizzleQueryError`), never as a `PgError`.
 */
declare class PgError extends Error {
  readonly code: string;
  readonly options?: {
    detail?: string;
    hint?: string;
  } | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(code: string, message: string, options?: {
    detail?: string;
    hint?: string;
  } | undefined);
}
/**
 * Values as drivers return them for a `CALL`. Result columns carry no drizzle column, so no codec
 * runs: `numeric`/`bigint` typically arrive as strings, `int` as numbers.
 */
type PgProcedureRawValue<T> = T extends number | bigint ? number | bigint | string : T extends boolean ? boolean : T;
type PgProcedureCallResult<R extends PgProcedureReturn> = R extends PgProcedureRow ? { [K in keyof R]: PgProcedureRawValue<R[K]>; } : void;
/** `db.call(proc, args)` arguments: `args` may be omitted only when the procedure has no required parameters. */
type PgProcedureCallParams<TProcedure extends PgProcedure<any, any>> = keyof TProcedure['_']['params'] extends never ? [args?: TProcedure['_']['callArgs']] : [args: TProcedure['_']['callArgs']];
declare class PgProcedure<TParams extends PgProcedureParams = PgProcedureParams, TReturn extends PgProcedureReturn = PgProcedureReturn> {
  readonly name: string;
  readonly params: TParams;
  /** Compile-time only: the body is compiled by drizzle-kit and never invoked. */
  readonly body: PgProcedureBody<TParams, TReturn>;
  readonly schema: string | undefined;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  readonly _: {
    readonly params: TParams;
    readonly return: TReturn;
    readonly callArgs: PgProcedureCallArgs<TParams>;
    readonly result: PgProcedureCallResult<TReturn>;
  };
  constructor(name: string, params: TParams,
  /** Compile-time only: the body is compiled by drizzle-kit and never invoked. */
  body: PgProcedureBody<TParams, TReturn>, schema: string | undefined);
  /**
   * `CALL "name"(p_a => $1, p_b => $2)` in named notation: omitted defaulted arguments take their
   * defaults, and INOUT result parameters (`DEFAULT NULL`) are omitted entirely.
   */
  getCallSQL(args: Record<string, unknown>): SQL;
}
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
declare function procedure<TParams extends PgProcedureParams, TReturn extends PgProcedureReturn = void>(name: string, params: TParams, body: PgProcedureBody<TParams, TReturn>): PgProcedure<TParams, TReturn>;
declare namespace procedure {
  var unsupported: (definition: string) => PgUnsupportedProcedure;
}
/** The call signature of {@link procedure} (and of `pgSchema(...).procedure`). */
type PgProcedureFn = <TParams extends PgProcedureParams, TReturn extends PgProcedureReturn = void>(name: string, params: TParams, body: PgProcedureBody<TParams, TReturn>) => PgProcedure<TParams, TReturn>;
/**
 * A procedure drizzle-kit cannot represent as `procedure(...)` source — e.g. `LANGUAGE sql`, OUT parameters,
 * overloaded names or constructs outside the DSL. `drizzle-kit pull` emits one per such procedure, holding its
 * definition as the database reports it. drizzle-kit never compiles, creates, alters or drops it: declaring it
 * only records that the procedure exists and is managed outside drizzle.
 */
declare class PgUnsupportedProcedure {
  readonly definition: string;
  static readonly [entityKind]: string;
  static [Symbol.hasInstance](value: unknown): boolean;
  constructor(definition: string);
}
declare function isPgUnsupportedProcedure(obj: unknown): obj is PgUnsupportedProcedure;
declare function isPgProcedure(obj: unknown): obj is PgProcedure;
//#endregion
export { type PgCondition, PgError, PgProcedure, PgProcedureArgs, PgProcedureBody, PgProcedureCallArgs, PgProcedureCallParams, PgProcedureCallResult, PgProcedureCaughtError, PgProcedureCtx, PgProcedureFn, PgProcedureMaybeOneResult, PgProcedureParam, PgProcedureParamValue, PgProcedureParamWithDefault, PgProcedureParams, PgProcedureRawValue, PgProcedureReturn, PgProcedureRow, PgProcedureSqlResult, PgProcedureTryResult, PgProcedureTypeName, PgProcedureTypeNameToTs, PgProcedureValue, PgUnsupportedProcedure, bigint64, bigint_, int, isPgProcedure, isPgUnsupportedProcedure, procedure };