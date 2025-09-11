import { Chat } from '../../types/index.js';
import { SqliteDatabase } from './sqlite.database.js';


export class ChatDatabaseService {
  private database: SqliteDatabase;
  private isInitialized = false;

  constructor(dbPath?: string) {
    this.database = new SqliteDatabase(dbPath);
  }

  /**
   * Initialize the database service
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    await this.database.initialize();
    this.isInitialized = true;
    console.log('Chat database service initialized');
  }

  /**
   * Update or insert chat data
   */
  async updateChat(chat: Chat): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const db = this.database.getDatabase();
    if (!db) throw new Error('Database not available');

    return new Promise((resolve, reject) => {
      const query = `
        INSERT OR REPLACE INTO chats (
          id, type, title, username, first_name, last_name, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
      `;

      const params = [
        chat.id,
        chat.type,
        chat.title || null,
        chat.username || null,
        chat.first_name || null,
        chat.last_name || null
      ];

      db.run(query, params, (err) => {
        if (err) {
          console.error('Error updating chat:', err);
          reject(err);
        } else {
          console.log(`Chat ${chat.id} updated successfully`);
          resolve();
        }
      });
    });
  }

  /**
   * Close database connection
   */
  async close(): Promise<void> {
    if (this.isInitialized) {
      await this.database.close();
      this.isInitialized = false;
    }
  }
}
