export class ValidationError extends Error {}

export const CARD_STATUSES = ["todo", "in_progress", "done"] as const;
export type CardStatus = (typeof CARD_STATUSES)[number];

export const CARD_PRIORITIES = ["low", "medium", "high"] as const;
export type CardPriority = (typeof CARD_PRIORITIES)[number];

export interface NewCard {
  title: string;
  listId: string;
  ownerId: string;
  status: CardStatus;
  priority?: CardPriority | null;
  deadline?: Date | null;
}

export interface CardData {
  id: string;
  title: string;
  listId: string;
  ownerId: string;
  status: CardStatus;
  priority?: CardPriority | null;
  deadline?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class Card {
  private constructor(
    readonly id: string,
    readonly title: string,
    readonly listId: string,
    readonly ownerId: string,
    readonly status: CardStatus,
    readonly priority: CardPriority | null,
    readonly deadline: Date | null,
    readonly createdAt: Date,
    readonly updatedAt: Date,
  ) {}

  static create(input: NewCard): Card {
    const now = new Date();
    return new Card(
      crypto.randomUUID(),
      requireNonEmpty(input.title, "title"),
      requireNonEmpty(input.listId, "listId"),
      requireNonEmpty(input.ownerId, "ownerId"),
      requireOneOf(input.status, CARD_STATUSES, "status"),
      input.priority == null
        ? null
        : requireOneOf(input.priority, CARD_PRIORITIES, "priority"),
      input.deadline ?? null,
      now,
      now,
    );
  }

  static restore(data: CardData): Card {
    return new Card(
      data.id,
      data.title,
      data.listId,
      data.ownerId,
      data.status,
      data.priority ?? null,
      data.deadline ?? null,
      data.createdAt,
      data.updatedAt,
    );
  }

  get isOverdue(): boolean {
    return this.deadline !== null && this.deadline < new Date();
  }

  get isDone(): boolean {
    return this.status === "done";
  }

  rename(title: string): Card {
    return this.with({ title: requireNonEmpty(title, "title") });
  }

  changeStatus(status: CardStatus): Card {
    return this.with({ status: requireOneOf(status, CARD_STATUSES, "status") });
  }

  moveTo(listId: string): Card {
    return this.with({ listId: requireNonEmpty(listId, "listId") });
  }

  setPriority(priority: CardPriority | null): Card {
    return this.with({ priority });
  }

  setDeadline(deadline: Date | null): Card {
    return this.with({ deadline });
  }

  private with(changes: Partial<CardData>): Card {
    return Card.restore({
      ...this.toData(),
      ...changes,
      updatedAt: new Date(),
    });
  }

  private toData(): CardData {
    return {
      id: this.id,
      title: this.title,
      listId: this.listId,
      ownerId: this.ownerId,
      status: this.status,
      priority: this.priority,
      deadline: this.deadline,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

function requireNonEmpty(value: string, field: string): string {
  const trimmed = value.trim();
  if (trimmed === "") throw new ValidationError(`${field} is required`);
  return trimmed;
}

function requireOneOf<T extends string>(
  value: T,
  allowed: readonly T[],
  field: string,
): T {
  if (!allowed.includes(value)) {
    throw new ValidationError(`Invalid ${field}: ${value}`);
  }
  return value;
}
