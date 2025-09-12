import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ITelegramClient } from "../domain/ports/index.js";
import { MCPToolsRegistry } from "./tool.registry.js";
import { Inject, Injectable } from "@nestjs/common";

/**
 * MCP Server Factory
 * Creates and configures the MCP server with all Telegram tools
 */
@Injectable()
export class MCPServerFactory {
  constructor(private readonly toolRegistry: MCPToolsRegistry) {}

  /**
   * Create a fully configured MCP server with all tools
   */
  createServer(): McpServer {
    const server = new McpServer({
      name: "telegram-mcp-server",
      version: "1.0.0"
    }, {});

    this.toolRegistry.registerWithServer(server);

    return server;
  }
}
