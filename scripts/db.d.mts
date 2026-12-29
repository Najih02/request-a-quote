export const DATABASE_URL: string;
export const TEST_DATABASE_URL: string;
export function ensureDatabase(url: string): Promise<() => Promise<void>>;
export function run(command: string, url: string): void;
export function migrate(url: string): void;
