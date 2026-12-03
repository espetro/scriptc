//#region src/tracing.d.ts
type SpanName = 'drizzle.operation' | 'drizzle.prepareQuery' | 'drizzle.buildSQL' | 'drizzle.execute' | 'drizzle.driver.execute' | 'drizzle.mapResponse';
declare const hasTelemetry: boolean;
//#endregion
export { SpanName, hasTelemetry };