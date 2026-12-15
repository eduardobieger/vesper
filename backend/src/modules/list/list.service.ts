import type { List, ListProps } from "./list.entity.js";
import type { IListRepository } from "./list.repository.interface.js";

export class ListService {
  constructor(private readonly listRepository: IListRepository) {}

  async findById(id: string): Promise<List | null> {
    if (id === "") throw new Error("id is empty");

    return await this.listRepository.findById(id);
  }

  async findByBoardId(id: string): Promise<List[] | null> {
    if (id === "") throw new Error("id is empty");

    return await this.listRepository.findByBoardId(id);
  }

  async create(
    title: string,
    boardId: string,
    ownerId: string,
  ): Promise<List | null> {
    if (title === "" || boardId === "" || ownerId === "")
      throw new Error("invalid request body");

    const newList: Omit<ListProps, "createdAt" | "updatedAt"> = {
      id: crypto.randomUUID(),
      title: title,
      boardId: boardId,
      ownerId: ownerId,
    };

    const list = await this.listRepository.save(newList);
    return list;
  }

  async delete(id: string): Promise<void> {
    if (id === "") throw new Error("id is empty");

    return await this.listRepository.delete(id);
  }
}
