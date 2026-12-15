export interface BoardProps {
  id: string;
  name: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class Board {
  constructor(public readonly props: BoardProps) {}
}
