import { z } from "zod";
import { BaseTelegramTool } from "./base.tool.js";
import { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { ChatDatabaseService } from "../../infrastructure/database/chat.database.service.js";

/**
 * Get Chats Tool - Retrieves all chats from the database
 * Returns a list of chats that have been previously saved
 */
export class GetChatsTool extends BaseTelegramTool<typeof GetChatsTool.parametersSchema> {
  static readonly parametersSchema = z.object({
    limit: z.number().optional().describe("Maximum number of chats to retrieve"),
    offset: z.number().optional().describe("Number of chats to skip (for pagination)")
  });

  readonly name = "getChats";
  readonly description = "Retrieve all chats from the database that have been previously saved";
  readonly parametersSchema = GetChatsTool.parametersSchema;

  constructor(
    telegramClient: any,
    private readonly chatDatabaseService: ChatDatabaseService
  ) {
    super(telegramClient);
  }

  async execute(params: z.infer<typeof GetChatsTool.parametersSchema>): Promise<CallToolResult> {
    try {
      const { limit, offset = 0 } = params;

      // Get all chats from database
      const allChats = await this.chatDatabaseService.getChats();

      // Apply pagination if specified
      let chats = allChats;
      if (offset > 0) {
        chats = chats.slice(offset);
      }
      if (limit && limit > 0) {
        chats = chats.slice(0, limit);
      }

      const result = {
        chats,
        total: allChats.length,
        returned: chats.length,
        offset: offset || 0,
        hasMore: limit ? (offset + chats.length) < allChats.length : false
      };

      return this.formatJsonResponse(result);

    } catch (error) {
      console.error('GetChats tool error:', error);
      return this.formatErrorResponse(error instanceof Error ? error : new Error('Unknown error'));
    }
  }
}
