import axios from "axios";
import { TelegramAuthService } from "../../infrastructure/telegram/services/telegram.auth.service.js";
import { TGService } from "../../telegram.client.js";
import { createMockTelegramServiceDependencies } from "../__mocks__/index.js";

// Mock axios directly in this test file
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

const mockAxiosInstance = {
  post: jest.fn(),
  interceptors: {
    response: {
      use: jest.fn(),
    },
  },
};

mockedAxios.create.mockReturnValue(mockAxiosInstance as any);

describe("TGService - Constructor", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("constructor", () => {
    it("should throw error if token is not provided", () => {
      // Test validation directly on the base service
      expect(() => {
        new TelegramAuthService("");
      }).toThrow("Telegram bot token is required");
    });

    it("should initialize with valid token", () => {
      const mockServices = createMockTelegramServiceDependencies();
      const tgService = new TGService(
        "test-token",
        mockServices.authService,
        mockServices.messageService,
        mockServices.updatesService,
        mockServices.chatService
      );

      expect(tgService).toBeInstanceOf(TGService);
      expect(tgService.auth).toBe(mockServices.authService);
      expect(tgService.messages).toBe(mockServices.messageService);
      expect(tgService.updates).toBe(mockServices.updatesService);
      expect(tgService.chat).toBe(mockServices.chatService);
    });
  });
});
