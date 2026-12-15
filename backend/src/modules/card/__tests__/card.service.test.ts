import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ICardRepository } from "../card.repository.interface.js";
import { CardService } from "../card.service.js";

describe("Cards", () => {
  let mockCardRepo: ReturnType<typeof vi.mocked<ICardRepository>>;

  beforeEach(() => {
    mockCardRepo = vi.mocked<ICardRepository>({
      findById: vi.fn(),
      findByListId: vi.fn(),
      save: vi.fn(),
      delete: vi.fn(),
    });
  });

  it("should find a card by id and return it", async () => {
    const svc = new CardService(mockCardRepo);
    const cardId = crypto.randomUUID();

    mockCardRepo.findById.mockResolvedValue({
      props: {
        id: cardId,
        title: "test-123",
        listId: crypto.randomUUID(),
        ownerId: crypto.randomUUID(),
        status: "pending",
        priority: null,
        deadline: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    const card = await svc.findById(cardId);

    expect(mockCardRepo.findById).toHaveBeenCalledOnce();
    expect(mockCardRepo.findById).toHaveBeenCalledWith(cardId);
    expect(card).toMatchObject({
      props: expect.objectContaining({
        id: cardId,
        title: "test-123",
        status: "pending",
        deadline: null,
      }),
    });
  });

  it("should return null when card is not found", async () => {
    const svc = new CardService(mockCardRepo);
    mockCardRepo.findById.mockResolvedValue(null);

    const card = await svc.findById("non-existent-id");

    expect(card).toBeNull();
    expect(mockCardRepo.findById).toHaveBeenCalledWith("non-existent-id");
  });

  it("should throw when cardId is empty", async () => {
    const svc = new CardService(mockCardRepo);

    await expect(svc.findById("")).rejects.toThrow("id is empty");
  });

  it("should find all cards by listId and return them", async () => {
    const svc = new CardService(mockCardRepo);
    const listId = crypto.randomUUID();

    mockCardRepo.findByListId.mockResolvedValue([
      {
        props: {
          id: crypto.randomUUID(),
          title: "card-1",
          listId: listId,
          ownerId: crypto.randomUUID(),
          status: "pending",
          priority: null,
          deadline: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        props: {
          id: crypto.randomUUID(),
          title: "card-2",
          listId: listId,
          ownerId: crypto.randomUUID(),
          status: "completed",
          priority: "high",
          deadline: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ]);

    const cards = await svc.findByListId(listId);

    expect(mockCardRepo.findByListId).toHaveBeenCalledWith(listId);
    expect(cards).toHaveLength(2);
    expect(cards?.[0]?.props.listId).toBe(listId);
  });

  it("should return empty when project has no cards", async () => {
    const svc = new CardService(mockCardRepo);
    mockCardRepo.findByListId.mockResolvedValue([]);

    const cards = await svc.findByListId("project-1");

    expect(cards).toEqual([]);
  });

  it("should throw when listId is empty", async () => {
    const svc = new CardService(mockCardRepo);

    await expect(svc.findByListId("")).rejects.toThrow("id is empty");
  });

  it("should create and return a new card", async () => {
    const svc = new CardService(mockCardRepo);

    const title = "Test Card";
    const listId = crypto.randomUUID();
    const ownerId = crypto.randomUUID();
    const status = "pending";

    mockCardRepo.save.mockImplementation(async (card) => ({
      props: {
        ...card,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    }));

    const card = await svc.create(title, listId, ownerId, status);

    expect(mockCardRepo.save).toHaveBeenCalledOnce();
    expect(mockCardRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        title: title,
        listId: listId,
        ownerId: ownerId,
        status: status,
        priority: null,
        deadline: null,
      }),
    );
    expect(card).toMatchObject({
      props: expect.objectContaining({
        id: expect.any(String),
        title: title,
        listId: listId,
        ownerId: ownerId,
        status: status,
        priority: null,
        deadline: null,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      }),
    });
  });

  it.each([
    {
      title: "",
      listId: "some-project-id",
      ownerId: "some-owner-id",
      status: "test-status",
      label: "empty title",
    },
    {
      title: "test-title",
      listId: "",
      ownerId: "some-owner-id",
      status: "test-status",
      label: "empty listId",
    },
    {
      title: "test-title",
      listId: "some-project-id",
      ownerId: "",
      status: "test-status",
      label: "empty ownerId",
    },
    {
      title: "test-title",
      listId: "some-project-id",
      ownerId: "some-owner-id",
      status: "",
      label: "empty status",
    },
  ])("should throw when $label", async ({ title, listId, ownerId, status }) => {
    const svc = new CardService(mockCardRepo);

    await expect(svc.create(title, listId, ownerId, status)).rejects.toThrow(
      "invalid request body",
    );

    expect(mockCardRepo.save).not.toHaveBeenCalled();
  });

  it("should delete without return", async () => {
    const svc = new CardService(mockCardRepo);
    const cardId = crypto.randomUUID();

    await svc.delete(cardId);

    expect(mockCardRepo.delete).toHaveBeenCalledWith(cardId);
  });

  it("should throw when id is empty", async () => {
    const svc = new CardService(mockCardRepo);

    await expect(svc.delete("")).rejects.toThrow("id is empty");
  });
});
