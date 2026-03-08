/** Simple on-point logs: [API] [tag] message */
export function log(tag: string, message: string, data?: unknown): void {
  const extra = data !== undefined ? ` ${JSON.stringify(data)}` : '';
  console.log(`[API] [${tag}] ${message}${extra}`);
}
