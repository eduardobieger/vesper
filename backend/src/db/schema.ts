import { defineRelations } from "drizzle-orm";
import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid("id").primaryKey(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  passwordHash: text("password_hash").notNull(),
  passwordSalt: text("password_salt").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const boards = pgTable("boards", {
  id: uuid("id").primaryKey(),
  name: text("name").notNull(),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const lists = pgTable("lists", {
  id: uuid("id").primaryKey(),
  title: text("title").notNull(),
  boardId: uuid("board_id")
    .notNull()
    .references(() => boards.id),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const cards = pgTable("cards", {
  id: uuid("id").primaryKey(),
  title: text("title").notNull(),
  listId: uuid("list_id")
    .notNull()
    .references(() => lists.id),
  ownerId: uuid("owner_id")
    .notNull()
    .references(() => users.id),
  status: text("status").notNull(),
  priority: text("priority"),
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  expiresAt: timestamp("expires_at").notNull(),
});

export const relations = defineRelations(
  { users, boards, lists, cards, sessions },
  (r) => ({
    boards: {
      owner: r.one.users({
        from: r.boards.ownerId,
        to: r.users.id,
      }),
      lists: r.many.lists(),
    },
    lists: {
      board: r.one.boards({
        from: r.lists.boardId,
        to: r.boards.id,
      }),
      owner: r.one.users({
        from: r.lists.ownerId,
        to: r.users.id,
      }),
      cards: r.many.cards(),
    },
    cards: {
      list: r.one.lists({
        from: r.cards.listId,
        to: r.lists.id,
      }),
      owner: r.one.users({
        from: r.cards.ownerId,
        to: r.users.id,
      }),
    },
    users: {
      projects: r.many.boards(),
      sessions: r.many.sessions(),
    },
    sessions: {
      user: r.one.users({
        from: r.sessions.userId,
        to: r.users.id,
      }),
    },
  }),
);
