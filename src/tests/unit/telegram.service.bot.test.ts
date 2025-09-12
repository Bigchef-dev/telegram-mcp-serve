import { TGService } from "../../telegram.client.js";
import { createMockTelegramServiceDependencies } from "../__mocks__/index.js";
import { mockTelegramApi } from "../__mocks__/telegramApi.js";
import { mockAxiosInstance, resetMocks } from "../setup/test.setup.js";

// Setup mocks properly
jest.mock("axios");

describe("TGService - Bot Info", () => {
  let tgService: TGService;
  let mockServices: ReturnType<typeof createMockTelegramServiceDependencies>;

  beforeEach(() => {
    resetMocks();
    mockServices = createMockTelegramServiceDependencies();

    // Mock the auth service to return the expected result
    mockServices.authService.getMe.mockResolvedValue(
      mockTelegramApi.getMe.result
    );

    // Mock the specific response for this test
    mockAxiosInstance.post.mockImplementation((url) => {
      if (url === "getMe") {
        return Promise.resolve({ data: mockTelegramApi.getMe });
      }
      return Promise.reject(new Error("Not Found"));
    });

    tgService = new TGService(
      "test-token",
      mockServices.authService,
      mockServices.messageService,
      mockServices.updatesService,
      mockServices.chatService
    );
  });

  describe("getMe", () => {
    it("should return bot information", async () => {
      const result = await tgService.getMe();

      expect(result).toEqual(mockTelegramApi.getMe.result);
      expect(mockServices.authService.getMe).toHaveBeenCalled();
    });
  });
});
