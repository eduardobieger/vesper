import type { FastifyReply, FastifyRequest } from "fastify";
import type { ListService } from "./list.service.js";
import type { ListResponseDTO } from "./list.dto.js";

export class ListController {
  constructor(private readonly listService: ListService) {}

  async findById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const list = await this.listService.findById(id);

    if (!list) {
      return reply.status(404).send({
        message: "List not found",
      });
    }

    const response: ListResponseDTO = {
      id: list.props.id,
      title: list.props.title,
      boardId: list.props.boardId,
      ownerId: list.props.ownerId,
      createdAt: list.props.createdAt,
      updatedAt: list.props.updatedAt,
    };

    return reply.send(response);
  }

  async findByBoardId(request: FastifyRequest, reply: FastifyReply) {
    const { boardId } = request.query as { boardId: string };

    if (!boardId) {
      return reply.status(400).send({
        message: "boardId is required",
      });
    }

    const lists = await this.listService.findByBoardId(boardId);

    if (!lists) {
      return reply.status(404).send({
        message: "Lists not found",
      });
    }

    const responseLists = [];

    for (const list of lists) {
      const response: ListResponseDTO = {
        id: list.props.id,
        title: list.props.title,
        boardId: list.props.boardId,
        ownerId: list.props.ownerId,
        createdAt: list.props.createdAt,
        updatedAt: list.props.updatedAt,
      };

      responseLists.push(response);
    }

    return reply.send(responseLists);
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { title, boardId, ownerId } = request.body as {
      title: string;
      boardId: string;
      ownerId: string;
    };

    try {
      const list = await this.listService.create(title, boardId, ownerId);

      if (list) {
        const response: ListResponseDTO = {
          id: list.props.id,
          title: list.props.title,
          boardId: list.props.boardId,
          ownerId: list.props.ownerId,
          createdAt: list.props.createdAt,
          updatedAt: list.props.updatedAt,
        };

        return reply.status(201).send(response);
      }
    } catch (err) {
      return reply.status(500).send({
        message: "Internal Server Error",
      });
    }
  }
}
