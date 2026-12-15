import type { Card, CardProps } from "./card.entity.js";
import type { ICardRepository } from "./card.repository.interface.js";

export class CardService {
  constructor(private readonly cardRepository: ICardRepository) {}

  async findById(id: string): Promise<Card | null> {
    if (id === "") throw new Error("id is empty");

    return await this.cardRepository.findById(id);
  }

  async findByListId(id: string): Promise<Card[] | null> {
    if (id === "") throw new Error("id is empty");

    return await this.cardRepository.findByListId(id);
  }

  async create(
    title: string,
    listId: string,
    ownerId: string,
    status: string,
    priority?: string,
    deadline?: Date,
  ): Promise<Card | null> {
    if (title === "" || listId === "" || ownerId === "" || status === "")
      throw new Error("invalid request body");

    const newCard: Omit<CardProps, "createdAt" | "updatedAt"> = {
      id: crypto.randomUUID(),
      title: title,
      listId: listId,
      ownerId: ownerId,
      status: status,
      priority: priority ?? null,
      deadline: deadline ?? null,
    };

    const card = await this.cardRepository.save(newCard);
    return card;
  }

  async delete(id: string): Promise<void> {
    if (id === "") throw new Error("id is empty");

    return await this.cardRepository.delete(id);
  }
}
