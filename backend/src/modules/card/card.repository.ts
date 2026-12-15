import { eq } from "drizzle-orm";
import type { Database } from "../../config/db.js";
import { cards } from "../../db/schema.js";
import { Card, type CardProps } from "./card.entity.js";
import type { ICardRepository } from "./card.repository.interface.js";

export class CardRepository implements ICardRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<Card | null> {
    const result = (
      await this.db.select().from(cards).where(eq(cards.id, id)).limit(1)
    )[0];

    if (!result) return null;

    return new Card({
      id: result.id,
      title: result.title,
      listId: result.listId,
      ownerId: result.ownerId,
      status: result.status,
      priority: result.priority,
      deadline: result.deadline,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async findByListId(id: string): Promise<Card[] | null> {
    const result = await this.db
      .select()
      .from(cards)
      .where(eq(cards.listId, id));

    if (!result) return null;

    const cardsArr = [];

    for (const task of result) {
      cardsArr.push(
        new Card({
          id: task.id,
          title: task.title,
          listId: task.listId,
          ownerId: task.ownerId,
          status: task.status,
          priority: task.priority,
          deadline: task.deadline,
          createdAt: task.createdAt,
          updatedAt: task.updatedAt,
        }),
      );
    }

    return cardsArr;
  }

  async save(
    task: Omit<CardProps, "createdAt" | "updatedAt">,
  ): Promise<Card | null> {
    const result = (
      await this.db
        .insert(cards)
        .values({
          id: task.id,
          title: task.title,
          listId: task.listId,
          ownerId: task.ownerId,
          status: task.status,
          priority: task.priority,
          deadline: task.deadline,
        })
        .returning()
    )[0];

    if (!result) return null;

    return new Card({
      id: result.id,
      title: result.title,
      listId: result.listId,
      ownerId: result.ownerId,
      status: result.status,
      priority: result.priority,
      deadline: result.deadline,
      createdAt: result.createdAt,
      updatedAt: result.updatedAt,
    });
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(cards).where(eq(cards.id, id));
  }
}
