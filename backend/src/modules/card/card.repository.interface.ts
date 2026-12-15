import type { Card, CardProps } from "./card.entity.js";

export interface ICardRepository {
  findById(id: string): Promise<Card | null>;
  findByListId(id: string): Promise<Card[] | null>;
  save(task: Omit<CardProps, "createdAt" | "updatedAt">): Promise<Card | null>;
  delete(id: string): Promise<void>;
}
