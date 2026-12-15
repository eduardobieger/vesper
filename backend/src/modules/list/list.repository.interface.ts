import type { List, ListProps } from "./list.entity.js";

export interface IListRepository {
  findById(id: string): Promise<List | null>;
  findByBoardId(id: string): Promise<List[] | null>;
  save(list: Omit<ListProps, "createdAt" | "updatedAt">): Promise<List | null>;
  delete(id: string): Promise<void>;
}
