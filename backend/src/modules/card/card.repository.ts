import { eq } from "drizzle-orm";
import type { Database } from "../../config/db.js";
import { cards } from "../../db/schema.js";
import { Card, type CardPriority, type CardStatus } from "./card.entity.js";
import type { ICardRepository } from "./card.repository.interface.js";

export class CardRepository implements ICardRepository {
  constructor(private readonly db: Database) {}

  async findById(id: string): Promise<Card | null> {
    const result = (
      await this.db.select().from(cards).where(eq(cards.id, id)).limit(1)
    )[0];

    if (!result) return null;

    return this.toEntity(result);
  }

  async findByListId(listId: string): Promise<Card[]> {
    const result = await this.db
      .select()
      .from(cards)
      .where(eq(cards.listId, listId));

    return result.map((row) => this.toEntity(row));
  }

  async save(card: Card): Promise<Card> {
    const result = (
      await this.db
        .insert(cards)
        .values({
          id: card.id,
          title: card.title,
          listId: card.listId,
          ownerId: card.ownerId,
          status: card.status,
          priority: card.priority,
          deadline: card.deadline,
        })
        .returning()
    )[0];

    if (!result) throw new Error("Failed to save card");

    return this.toEntity(result);
  }

  async update(card: Card): Promise<Card> {
    const result = (
      await this.db
        .update(cards)
        .set({
          title: card.title,
          listId: card.listId,
          status: card.status,
          priority: card.priority,
          deadline: card.deadline,
          updatedAt: card.updatedAt,
        })
        .where(eq(cards.id, card.id))
        .returning()
    )[0];

    if (!result) throw new Error("Card not found");

    return this.toEntity(result);
  }

  async delete(id: string): Promise<void> {
    await this.db.delete(cards).where(eq(cards.id, id));
  }

  private toEntity(row: typeof cards.$inferSelect): Card {
    return Card.restore({
      id: row.id,
      title: row.title,
      listId: row.listId,
      ownerId: row.ownerId,
      status: row.status as CardStatus,
      priority: row.priority as CardPriority | null,
      deadline: row.deadline,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    });
  }
}
