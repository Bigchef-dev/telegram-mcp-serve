import { Injectable } from '@nestjs/common';
import { Chat } from '../../types/index.js';
import { SqliteDatabase } from './sqlite.database.js';

@Injectable()
export class ChatDatabaseService {
  private isInitialized = false;

  constructor(private readonly database: SqliteDatabase) {
    this.database = database;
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
   * Get all chats from database
   */
  async getChats(): Promise<Chat[]> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const db = this.database.getDatabase();
    if (!db) throw new Error('Database not available');

    return new Promise((resolve, reject) => {
      const query = `
        SELECT id, type, title, username, first_name, last_name, created_at, updated_at 
        FROM chats 
        ORDER BY updated_at DESC
      `;

      db.all(query, (err, rows: any[]) => {
        if (err) {
          console.error('Error fetching chats:', err);
          reject(err);
        } else {
          const chats: Chat[] = rows.map(row => ({
            id: row.id,
            type: row.type,
            title: row.title,
            username: row.username,
            first_name: row.first_name,
            last_name: row.last_name
          }));
          console.log(`Retrieved ${chats.length} chats from database`);
          resolve(chats);
        }
      });
    });
  }

  /**
   * Get a specific chat by ID from database
   */
  async getChat(chatId: number): Promise<Chat | null> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    const db = this.database.getDatabase();
    if (!db) throw new Error('Database not available');

    return new Promise((resolve, reject) => {
      const query = `
        SELECT id, type, title, username, first_name, last_name, created_at, updated_at 
        FROM chats 
        WHERE id = ?
      `;

      db.get(query, [chatId], (err, row: any) => {
        if (err) {
          console.error('Error fetching chat:', err);
          reject(err);
        } else if (row) {
          const chat: Chat = {
            id: row.id,
            type: row.type,
            title: row.title,
            username: row.username,
            first_name: row.first_name,
            last_name: row.last_name
          };
          resolve(chat);
        } else {
          resolve(null);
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
