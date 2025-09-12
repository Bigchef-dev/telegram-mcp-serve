import 'reflect-metadata';
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { NestFactory } from '@nestjs/core';
import { AppModule } from "./app.module.js";
import { MCPServerFactory } from "./mcp/mcp.server.js";
import { MCPWebServer } from "./http-server.js";
import { TelegramService } from "./infrastructure/telegram/telegram.service.js";

/**
 * Main entry point for the Telegram MCP Server with NestJS
 * Supports both stdio and web (HTTP/SSE) modes
 */
async function main(): Promise<void> {
  try {
    // Initialize NestJS application context
    const app = await NestFactory.createApplicationContext(AppModule);
    
    const port = parseInt(process.env.PORT || '3001', 10);
    const mode = process.env.MCP_MODE || 'stdio'; // Changed to use env var and default to stdio

    // Get services from NestJS DI container
    const serverFactory = app.get(MCPServerFactory);
    const telegramService = app.get(TelegramService);
    
    if (mode === 'stdio') {
      // Stdio Mode (default) for direct MCP client communication
      const server = serverFactory.createServer();
      const transport = new StdioServerTransport();
      
      await server.connect(transport);
      console.error("Telegram MCP Server (stdio mode) started successfully");
    } else {
      // Web Mode (HTTP/SSE) for containers and web integration
      const webServer = new MCPWebServer({
        port,
        telegramService,
      }, serverFactory);
      
      await webServer.start();
    }

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
      console.error('Shutting down...');
      await app.close();
      process.exit(0);
    });

  } catch (error) {
    console.error("Failed to start Telegram MCP Server:", error);
    process.exit(1);
  }
}

// Start the server
main().catch((error) => {
  console.error("Unhandled error:", error);
  process.exit(1);
});
