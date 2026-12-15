import { eq } from "drizzle-orm";
import type { Database } from "../../config/db.js";
import { boards } from "../../db/schema.js";
import { Board, type BoardProps } from "./board.entity.js";
import type { IBoardRepository } from "./board.repository.interface.js";

export class BoardRepository implements IBoardRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<Board | null> {
    const result = (
      await this.db.select().from(boards).where(eq(boards.id, id)).limit(1)
    )[0];

    if (!result) return null;

    return new Board({
      id: result.id,
      name: result.name,
      ownerId: result.ownerId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findByOwnerId(id: string): Promise<Board[] | null> {
    const result = await this.db
      .select()
      .from(boards)
      .where(eq(boards.ownerId, id));

    if (!result) return null;

    const boardsArr = [];

    for (const project of result) {
      boardsArr.push(
        new Board({
          id: project.id,
          name: project.name,
          ownerId: project.ownerId,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        }),
      );
    }

    return boardsArr;
  }

  async save(
    project: Omit<BoardProps, "createdAt" | "updatedAt">,
  ): Promise<Board | null> {
    const result = (
      await this.db
        .insert(boards)
        .values({
          id: project.id,
          name: project.name,
          ownerId: project.ownerId,
        })
        .returning()
    )[0];

    if (!result) return null;

    return new Board({
      id: result.id,
      name: result.name,
      ownerId: result.ownerId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(boards).where(eq(boards.id, id));
  }
}
