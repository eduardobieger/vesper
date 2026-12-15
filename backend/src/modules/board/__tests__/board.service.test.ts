import { beforeEach, describe, expect, it, vi } from "vitest";
import { BoardService } from "../board.service.js";
import type { IBoardRepository } from "../board.repository.interface.js";

describe("Boards", () => {
  let mockBoardRepo: ReturnType<typeof vi.mocked<IBoardRepository>>;

  beforeEach(() => {
    mockBoardRepo = vi.mocked<IBoardRepository>({
      findById: vi.fn(),
      findByOwnerId: vi.fn(),
      save: vi.fn(),
      delete: vi.fn(),
    });
  });

  it("should find a board by id and return it", async () => {
    const svc = new BoardService(mockBoardRepo);
    const boardId = crypto.randomUUID();

    mockBoardRepo.findById.mockResolvedValue({
      props: {
        id: boardId,
        name: "test-123",
        ownerId: crypto.randomUUID(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    const board = await svc.findById(boardId);

    expect(mockBoardRepo.findById).toHaveBeenCalledOnce();
    expect(mockBoardRepo.findById).toHaveBeenCalledWith(boardId);
    expect(board).toMatchObject({
      props: expect.objectContaining({ id: boardId, name: "test-123" }),
    });
  });

  it("should return null when board is not found", async () => {
    const svc = new BoardService(mockBoardRepo);
    mockBoardRepo.findById.mockResolvedValue(null);

    const board = await svc.findById("non-existent-id");

    expect(board).toBeNull();
    expect(mockBoardRepo.findById).toHaveBeenCalledWith("non-existent-id");
  });

  it("should throw when boardId is empty", async () => {
    const svc = new BoardService(mockBoardRepo);

    await expect(svc.findById("")).rejects.toThrow("id is empty");
  });

  it("should find all boards by ownerId and return them", async () => {
    const svc = new BoardService(mockBoardRepo);
    const ownerId = crypto.randomUUID();

    mockBoardRepo.findByOwnerId.mockResolvedValue([
      {
        props: {
          id: crypto.randomUUID(),
          name: "board-1",
          ownerId: ownerId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
      {
        props: {
          id: crypto.randomUUID(),
          name: "board-2",
          ownerId: ownerId,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      },
    ]);

    const boards = await svc.findByOwnerId(ownerId);

    expect(mockBoardRepo.findByOwnerId).toHaveBeenCalledWith(ownerId);
    expect(boards).toHaveLength(2);
    expect(boards?.[0]?.props.ownerId).toBe(ownerId);
  });

  it("should return empty when owner has no boards", async () => {
    const svc = new BoardService(mockBoardRepo);
    mockBoardRepo.findByOwnerId.mockResolvedValue([]);

    const boards = await svc.findByOwnerId("onwer-1");

    expect(boards).toEqual([]);
  });

  it("should throw when ownerId is empty", async () => {
    const svc = new BoardService(mockBoardRepo);

    await expect(svc.findByOwnerId("")).rejects.toThrow("id is empty");
  });

  it("should create and return a new board", async () => {
    const svc = new BoardService(mockBoardRepo);

    const name = "Test Board";
    const ownerId = crypto.randomUUID();

    mockBoardRepo.save.mockImplementation(async (board) => ({
      props: {
        ...board,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    }));

    const board = await svc.create(name, ownerId);

    expect(mockBoardRepo.save).toHaveBeenCalledOnce();
    expect(mockBoardRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({
        id: expect.any(String),
        name: name,
        ownerId: ownerId,
      }),
    );
    expect(board).toMatchObject({
      props: expect.objectContaining({
        id: expect.any(String),
        name: name,
        ownerId: ownerId,
        createdAt: expect.any(Date),
        updatedAt: expect.any(Date),
      }),
    });
  });

  it.each([
    { name: "", ownerId: "some-owner-id", label: "empty name" },
    { name: "test-name", ownerId: "", label: "empty ownerId" },
    { name: "", ownerId: "", label: "empty name and ownerId" },
  ])("should throw when $label", async ({ name, ownerId }) => {
    const svc = new BoardService(mockBoardRepo);

    await expect(svc.create(name, ownerId)).rejects.toThrow(
      "name or ownerId is empty",
    );

    expect(mockBoardRepo.save).not.toHaveBeenCalled();
  });

  it("should delete without return", async () => {
    const svc = new BoardService(mockBoardRepo);
    const boardId = crypto.randomUUID();

    await svc.delete(boardId);

    expect(mockBoardRepo.delete).toHaveBeenCalledWith(boardId);
  });

  it("should throw when id is empty", async () => {
    const svc = new BoardService(mockBoardRepo);

    await expect(svc.delete("")).rejects.toThrow("id is empty");
  });
});
