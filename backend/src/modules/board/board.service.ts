import type { Board, BoardProps } from "./board.entity.js";
import type { IBoardRepository } from "./board.repository.interface.js";

export class BoardService {
  constructor(private readonly boardRepository: IBoardRepository) {}

  async findById(id: string): Promise<Board | null> {
    if (id === "") throw new Error("id is empty");

    return await this.boardRepository.findById(id);
  }

  async findByOwnerId(id: string): Promise<Board[] | null> {
    if (id === "") throw new Error("id is empty");

    return await this.boardRepository.findByOwnerId(id);
  }

  async create(name: string, ownerId: string): Promise<Board | null> {
    if (name === "" || ownerId === "")
      throw new Error("name or ownerId is empty");

    const newBoard: Omit<BoardProps, "createdAt" | "updatedAt"> = {
      id: crypto.randomUUID(),
      name: name,
      ownerId: ownerId,
    };

    const board = await this.boardRepository.save(newBoard);
    return board;
  }

  async delete(id: string): Promise<void> {
    if (id === "") throw new Error("id is empty");

    return await this.boardRepository.delete(id);
  }
}
