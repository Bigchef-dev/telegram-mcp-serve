import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * SQLite Database Service
 * Basic database initialization and connection management
 */
export class SqliteDatabase {
  private db: sqlite3.Database | null = null;
  private dbPath: string;

  constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(__dirname, '../../../data/chats.db');
  }

  /**
   * Initialize the database connection and create tables
   */
  async initialize(): Promise<void> {
    return new Promise((resolve, reject) => {
      // Create data directory if it doesn't exist
      const dataDir = path.dirname(this.dbPath);
      try {
        if (!fs.existsSync(dataDir)) {
          fs.mkdirSync(dataDir, { recursive: true });
        }
      } catch (error) {
        console.warn('Could not create data directory:', error);
      }

      this.db = new sqlite3.Database(this.dbPath, (err) => {
        if (err) {
          reject(err);
          return;
        }
        
        console.log(`Connected to SQLite database at ${this.dbPath}`);
        this.createTables()
          .then(() => resolve())
          .catch(reject);
      });
    });
  }

  /**
   * Create necessary tables
   */
  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    return new Promise((resolve, reject) => {
      // Create chats table
      const createChatsTable = `
        CREATE TABLE IF NOT EXISTS chats (
          id INTEGER PRIMARY KEY,
          type TEXT NOT NULL,
          title TEXT,
          username TEXT,
          first_name TEXT,
          last_name TEXT,
          description TEXT,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `;

      this.db!.run(createChatsTable, (err) => {
        if (err) {
          reject(err);
          return;
        }

        console.log('Database tables created successfully');
        resolve();
      });
    });
  }

  /**
   * Close the database connection
   */
  async close(): Promise<void> {
    if (!this.db) return;

    return new Promise((resolve, reject) => {
      this.db!.close((err) => {
        if (err) {
          reject(err);
        } else {
          this.db = null;
          console.log('Database connection closed');
          resolve();
        }
      });
    });
  }

  /**
   * Get database instance (for future use)
   */
  getDatabase(): sqlite3.Database | null {
    return this.db;
  }
}
