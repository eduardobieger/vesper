import type { Board, BoardProps } from "./board.entity.js";

export interface IBoardRepository {
  findById(id: string): Promise<Board | null>;
  findByOwnerId(id: string): Promise<Board[] | null>;
  save(
    project: Omit<BoardProps, "createdAt" | "updatedAt">,
  ): Promise<Board | null>;
  delete(id: string): Promise<void>;
}
