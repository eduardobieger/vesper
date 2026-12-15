import type { FastifyReply, FastifyRequest } from "fastify";
import type { BoardService } from "./board.service.js";
import type { BoardResponseDTO } from "./board.dto.js";

export class BoardController {
  constructor(private readonly boardService: BoardService) {}

  async findById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const board = await this.boardService.findById(id);

    if (!board) {
      return reply.status(404).send({
        message: "Board not found",
      });
    }

    const response: BoardResponseDTO = {
      id: board.props.id,
      name: board.props.name,
      ownerId: board.props.ownerId,
      createdAt: board.props.createdAt,
      updatedAt: board.props.updatedAt,
    };

    return reply.send(response);
  }

  async findByOwnerId(request: FastifyRequest, reply: FastifyReply) {
    const { ownerId } = request.query as { ownerId: string };

    if (!ownerId) {
      return reply.status(400).send({
        message: "ownerId is required",
      });
    }

    const boards = await this.boardService.findByOwnerId(ownerId);

    if (!boards) {
      return reply.status(404).send({
        message: "Boards not found",
      });
    }

    const responseBoards = [];

    for (const board of boards) {
      const response: BoardResponseDTO = {
        id: board.props.id,
        name: board.props.name,
        ownerId: board.props.ownerId,
        createdAt: board.props.createdAt,
        updatedAt: board.props.updatedAt,
      };

      responseBoards.push(response);
    }

    return reply.send(responseBoards);
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { name, ownerId } = request.body as {
      name: string;
      ownerId: string;
    };

    try {
      const board = await this.boardService.create(name, ownerId);

      if (board) {
        const response: BoardResponseDTO = {
          id: board.props.id,
          name: board.props.name,
          ownerId: board.props.ownerId,
          createdAt: board.props.createdAt,
          updatedAt: board.props.updatedAt,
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
