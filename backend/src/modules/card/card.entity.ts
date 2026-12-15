export interface CardProps {
  id: string;
  title: string;
  listId: string;
  ownerId: string;
  status: string;
  priority: string | null;
  deadline: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Card {
  constructor(public readonly props: CardProps) {}
}
