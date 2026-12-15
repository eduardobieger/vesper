import { eq } from "drizzle-orm";
import type { Database } from "../../config/db.js";
import { lists } from "../../db/schema.js";
import { List, type ListProps } from "./list.entity.js";
import type { IListRepository } from "./list.repository.interface.js";

export class ListRepository implements IListRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<List | null> {
    const result = (
      await this.db.select().from(lists).where(eq(lists.id, id)).limit(1)
    )[0];

    if (!result) return null;

    return new List({
      id: result.id,
      title: result.title,
      boardId: result.boardId,
      ownerId: result.ownerId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findByBoardId(id: string): Promise<List[] | null> {
    const result = await this.db
      .select()
      .from(lists)
      .where(eq(lists.boardId, id));

    if (!result) return null;

    const listArr = [];

    for (const list of result) {
      listArr.push(
        new List({
          id: list.id,
          title: list.title,
          boardId: list.boardId,
          ownerId: list.ownerId,
          createdAt: list.createdAt,
          updatedAt: list.updatedAt,
        }),
      );
    }

    return listArr;
  }

  async save(
    list: Omit<ListProps, "createdAt" | "updatedAt">,
  ): Promise<List | null> {
    const result = (
      await this.db
        .insert(lists)
        .values({
          id: list.id,
          title: list.title,
          boardId: list.boardId,
          ownerId: list.ownerId,
        })
        .returning()
    )[0];

    if (!result) return null;

    return new List({
      id: result.id,
      title: result.title,
      boardId: result.boardId,
      ownerId: result.ownerId,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(lists).where(eq(lists.id, id));
  }
}
