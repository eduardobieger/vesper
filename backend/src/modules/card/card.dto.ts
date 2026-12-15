import type { CardPriority, CardStatus } from "./card.entity.js";

export interface CardResponseDTO {
  id: string;
  title: string;
  listId: string;
  ownerId: string;
  status: CardStatus;
  priority: CardPriority | null;
  deadline: Date | null;
  createdAt: Date;
  updatedAt: Date;
}
