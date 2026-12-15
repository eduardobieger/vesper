import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  Card,
  ValidationError,
  type CardData,
  type CardPriority,
  type CardStatus,
  type NewCard,
} from "../card.entity.js";
import type { ICardRepository } from "../card.repository.interface.js";
import { CardService } from "../card.service.js";

describe("Cards", () => {
  let mockCardRepo: ReturnType<typeof vi.mocked<ICardRepository>>;

  function cardData(overrides: Partial<CardData> = {}): CardData {
    const now = new Date();

    return {
      id: crypto.randomUUID(),
      title: "test card",
      listId: crypto.randomUUID(),
      ownerId: crypto.randomUUID(),
      status: "todo",
      priority: null,
      deadline: null,
      createdAt: now,
      updatedAt: now,
      ...overrides,
    };
  }

  beforeEach(() => {
    mockCardRepo = vi.mocked<ICardRepository>({
      findById: vi.fn(),
      findByListId: vi.fn(),
      save: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    });
  });

  it("should find a card by id and return it", async () => {
    const svc = new CardService(mockCardRepo);
    const cardId = crypto.randomUUID();

    mockCardRepo.findById.mockResolvedValue(
      Card.restore(
        cardData({ id: cardId, title: "test-123", status: "in_progress" }),
      ),
    );

    const card = await svc.findById(cardId);

    expect(mockCardRepo.findById).toHaveBeenCalledOnce();
    expect(mockCardRepo.findById).toHaveBeenCalledWith(cardId);
    expect(card).toMatchObject({
      id: cardId,
      title: "test-123",
      status: "in_progress",
      deadline: null,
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
      Card.restore(cardData({ title: "card-1", listId })),
      Card.restore(
        cardData({ title: "card-2", listId, status: "done", priority: "high" }),
      ),
    ]);

    const cards = await svc.findByListId(listId);

    expect(mockCardRepo.findByListId).toHaveBeenCalledWith(listId);
    expect(cards).toHaveLength(2);
    expect(cards[0]?.listId).toBe(listId);
  });

  it("should return empty when list has no cards", async () => {
    const svc = new CardService(mockCardRepo);
    mockCardRepo.findByListId.mockResolvedValue([]);

    const cards = await svc.findByListId("list-1");

    expect(cards).toEqual([]);
  });

  it("should throw when listId is empty", async () => {
    const svc = new CardService(mockCardRepo);

    await expect(svc.findByListId("")).rejects.toThrow("id is empty");
  });

  it("should create and return a new card", async () => {
    const svc = new CardService(mockCardRepo);

    const input: NewCard = {
      title: "Test Card",
      listId: crypto.randomUUID(),
      ownerId: crypto.randomUUID(),
      status: "todo",
    };

    mockCardRepo.save.mockImplementation(async (card) => card);

    const card = await svc.create(input);

    expect(mockCardRepo.save).toHaveBeenCalledOnce();
    expect(mockCardRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        title: input.title,
        listId: input.listId,
        ownerId: input.ownerId,
        status: "todo",
        priority: null,
        deadline: null,
      }),
    );
    expect(card).toMatchObject({
      title: input.title,
      listId: input.listId,
      ownerId: input.ownerId,
      status: "todo",
      priority: null,
      deadline: null,
    });
    expect(card.id).toEqual(expect.any(String));
    expect(card.createdAt).toEqual(expect.any(Date));
    expect(card.updatedAt).toEqual(expect.any(Date));
  });

  const invalidInputs: Array<{
    label: string;
    input: NewCard;
    message: string;
  }> = [
    {
      label: "empty title",
      input: {
        title: "",
        listId: "list-1",
        ownerId: "owner-1",
        status: "todo",
      },
      message: "title is required",
    },
    {
      label: "empty listId",
      input: {
        title: "test title",
        listId: "",
        ownerId: "owner-1",
        status: "todo",
      },
      message: "listId is required",
    },
    {
      label: "empty ownerId",
      input: {
        title: "test title",
        listId: "list-1",
        ownerId: "",
        status: "todo",
      },
      message: "ownerId is required",
    },
    {
      label: "unknown status",
      input: {
        title: "test title",
        listId: "list-1",
        ownerId: "owner-1",
        status: "pending" as unknown as CardStatus,
      },
      message: "Invalid status: pending",
    },
    {
      label: "unknown priority",
      input: {
        title: "test title",
        listId: "list-1",
        ownerId: "owner-1",
        status: "todo",
        priority: "urgent" as unknown as CardPriority,
      },
      message: "Invalid priority: urgent",
    },
  ];

  it.each(invalidInputs)(
    "should throw a ValidationError when $label",
    async ({ input, message }) => {
      const svc = new CardService(mockCardRepo);

      await expect(svc.create(input)).rejects.toThrow(ValidationError);
      await expect(svc.create(input)).rejects.toThrow(message);

      expect(mockCardRepo.save).not.toHaveBeenCalled();
    },
  );

  it("should update and return the card", async () => {
    const svc = new CardService(mockCardRepo);
    const card = Card.restore(cardData());
    const renamed = card.rename("new title");

    mockCardRepo.update.mockResolvedValue(renamed);

    const result = await svc.update(renamed);

    expect(mockCardRepo.update).toHaveBeenCalledOnce();
    expect(mockCardRepo.update).toHaveBeenCalledWith(renamed);
    expect(result.title).toBe("new title");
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
