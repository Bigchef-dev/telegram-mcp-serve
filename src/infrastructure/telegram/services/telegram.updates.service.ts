import { TelegramUpdate, GetUpdatesParams, Chat } from '../../../types/index.js';
import { ChatDatabaseService } from '../../database/chat.database.service.js';
import { BaseTelegramService } from '../base/telegram.base.service.js';

/**
 * Telegram Updates Service
 * Handles updates and webhooks
 */
export class TelegramUpdatesService extends BaseTelegramService {

  constructor(token: string, private readonly chatDatabaseService?: ChatDatabaseService) {
    super(token);
  }
  
  /**
   * Use this method to receive incoming updates using long polling.
   * @param params Optional parameters for the getUpdates method
   * @returns Array of Update objects
   */
  async getUpdates(params?: GetUpdatesParams): Promise<TelegramUpdate[]> {
    const updates = await this.request<TelegramUpdate[]>('getUpdates', params);
    
    // Save chats from updates in background if database service is available
    if (this.chatDatabaseService && updates.length > 0) {
      this.saveChatsFromUpdates(updates).catch(error => 
        console.error('Error saving chats from updates:', error)
      );
    }
    
    return updates;
  }

  /**
   * Extract and save chat information from updates
   */
  private async saveChatsFromUpdates(updates: TelegramUpdate[]): Promise<void> {
    if (!this.chatDatabaseService) return;

    for (const update of updates) {
      try {
        const chat = this.extractChatFromUpdate(update);
        if (chat) {
          await this.chatDatabaseService.updateChat(chat);
        }
      } catch (error) {
        console.error(`Error processing chat from update ${update.update_id}:`, error);
      }
    }
  }

  /**
   * Extract chat information from update
   */
  private extractChatFromUpdate(update: TelegramUpdate): Chat | null {
    // Try to extract chat from different update types
    const message = update.message || 
                   update.edited_message || 
                   update.channel_post || 
                   update.edited_channel_post ||
                   update.callback_query?.message;

    if (message && message.chat) {
      return message.chat;
    }

    // Check for other chat sources
    if (update.my_chat_member?.chat) {
      const chat = update.my_chat_member.chat;
      return chat;
    }

    if (update.chat_member?.chat) {
      const chat = update.chat_member.chat;
      return {
        id: chat.id,
        type: chat.type,
        title: chat.title,
        username: chat.username,
        first_name: chat.first_name,
        last_name: chat.last_name
      };
    }

    return null;
  }

  /**
   * Use this method to specify a URL and receive incoming updates via an outgoing webhook.
   */
  async setWebhook(
    url: string,
    params?: Record<string, any>
  ): Promise<boolean> {
    return this.request<boolean>('setWebhook', {
      url,
      ...params,
    });
  }

  /**
   * Use this method to remove webhook integration if you decide to switch back to getUpdates.
   */
  async deleteWebhook(dropPendingUpdates?: boolean): Promise<boolean> {
    return this.request<boolean>('deleteWebhook', {
      drop_pending_updates: dropPendingUpdates,
    });
  }

  /**
   * Use this method to get current webhook status.
   */
  async getWebhookInfo(): Promise<{
    url: string;
    has_custom_certificate: boolean;
    pending_update_count: number;
    ip_address?: string;
    last_error_date?: number;
    last_error_message?: string;
    last_synchronization_error_date?: number;
    max_connections?: number;
    allowed_updates?: string[];
  }> {
    return this.request('getWebhookInfo');
  }
}
