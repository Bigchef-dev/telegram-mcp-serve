/**
 * Application Composition Root
 * Wiring together all domain services and dependencies
 */

import { Injectable } from "@nestjs/common";
import { ProcessUpdateUseCase } from "./application/ProcessUpdateUseCase.js";
import { ChatDatabaseService } from "./infrastructure/database/chat.database.service.js";
import { loadConfig } from "./shared/config/index.js";

/**
 * Application bootstrap and dependency injection
 */
@Injectable()
export class App {
  private readonly config = loadConfig();

  constructor(
    private readonly chatDatabaseService: ChatDatabaseService,
    private readonly processUpdateUseCase: ProcessUpdateUseCase
  ) {}

  /**
   * Start the application
   */
  async start(): Promise<void> {
    console.log("Starting Telegram MCP Server...");

    try {
      // Initialize database
      await this.chatDatabaseService.initialize();
      console.log("Database service initialized");

      // Verify bot token by getting bot info
      const botInfo = await this.processUpdateUseCase.getBotInfo();
      console.log(
        `Bot authenticated: @${botInfo.username} (${botInfo.first_name})`
      );

      // Start polling for updates
      await this.startPolling();
    } catch (error) {
      console.error("Failed to start application:", error);
      process.exit(1);
    }
  }

  /**
   * Simple polling loop for demonstration
   */
  private async startPolling(): Promise<void> {
    let offset = 0;

    while (true) {
      try {
        const updates = await this.processUpdateUseCase.fetchUpdates(offset);

        if (updates.length > 0) {
          await this.processUpdateUseCase.processUpdates(updates);

          // Update offset to acknowledge processed updates
          offset = Math.max(...updates.map((u) => u.update_id)) + 1;
        }

        // Small delay to prevent overwhelming the API
        await new Promise((resolve) => setTimeout(resolve, 1000));
      } catch (error) {
        console.error("Polling error:", error);
        // Wait before retrying
        await new Promise((resolve) => setTimeout(resolve, 5000));
      }
    }
  }
}
