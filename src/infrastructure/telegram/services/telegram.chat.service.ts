import { Injectable } from "@nestjs/common";
import { ChatFullInfo, GetChatParams } from "../../../types/telegram/index.js";
import { ChatDatabaseService } from "../../database/index.js";
import { BaseTelegramService } from "../base/telegram.base.service.js";

/**
 * Telegram Chat Service
 * Handles chat-related operations
 */
@Injectable()
export class TelegramChatService extends BaseTelegramService {
  constructor(
    token: string,
    private readonly chatDatabaseService: ChatDatabaseService
  ) {
    super(token);
  }

  /**
   * Get up-to-date information about the chat
   * @param params - Parameters for getting chat information
   * @returns Promise with chat information
   */
  async getChat(params: GetChatParams): Promise<ChatFullInfo> {
    const res = this.request<ChatFullInfo>("getChat", params);
    res.then((data) => {
      this.chatDatabaseService.updateChat(data);
    });
    return res;
  }
}
