import type { Card } from "./card.entity.js";

export interface ICardRepository {
  findById(id: string): Promise<Card | null>;
  findByListId(listId: string): Promise<Card[]>;
  save(card: Card): Promise<Card>;
  update(card: Card): Promise<Card>;
  delete(id: string): Promise<void>;
}
