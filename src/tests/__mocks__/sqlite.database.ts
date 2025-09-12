/**
 * Mock for SQLite database to avoid import.meta issues in tests
 */
export class SqliteDatabase {
  private db: any = null;
  private dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || ":memory:";
  }

  async initialize(): Promise<void> {
    // Mock implementation
    console.log(`Mock SQLite database initialized at ${this.dbPath}`);
  }

  async close(): Promise<void> {
    // Mock implementation
    console.log("Mock database connection closed");
  }

  getDatabase(): any {
    return this.db;
  }
}
