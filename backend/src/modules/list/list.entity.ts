export interface ListProps {
  id: string;
  title: string;
  boardId: string;
  ownerId: string;
  createdAt: Date;
  updatedAt: Date;
}

export class List {
  constructor(public readonly props: ListProps) {}
}
