import { Card, type NewCard } from "./card.entity.js";
import type { ICardRepository } from "./card.repository.interface.js";

export class CardService {
  constructor(private readonly cardRepository: ICardRepository) {}

  async findById(id: string): Promise<Card | null> {
    if (id === "") throw new Error("id is empty");

    return await this.cardRepository.findById(id);
  }

  async findByListId(listId: string): Promise<Card[]> {
    if (listId === "") throw new Error("id is empty");

    return await this.cardRepository.findByListId(listId);
  }

  async create(input: NewCard): Promise<Card> {
    const card = Card.create(input);

    return await this.cardRepository.save(card);
  }

  async update(card: Card): Promise<Card> {
    return await this.cardRepository.update(card);
  }

  async delete(id: string): Promise<void> {
    if (id === "") throw new Error("id is empty");

    return await this.cardRepository.delete(id);
  }
}
