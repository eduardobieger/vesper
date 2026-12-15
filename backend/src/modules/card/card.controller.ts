import type { FastifyReply, FastifyRequest } from "fastify";
import type { CardService } from "./card.service.js";
import type { CardResponseDTO } from "./card.dto.js";

export class CardController {
  constructor(private readonly cardService: CardService) {}

  async findById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const card = await this.cardService.findById(id);

    if (!card) {
      return reply.status(404).send({
        message: "Card not found",
      });
    }

    const response: CardResponseDTO = {
      id: card.props.id,
      title: card.props.title,
      listId: card.props.listId,
      ownerId: card.props.ownerId,
      status: card.props.status,
      priority: card.props.priority,
      deadline: card.props.deadline,
      createdAt: card.props.createdAt,
      updatedAt: card.props.updatedAt,
    };

    return reply.send(response);
  }

  async findByListId(request: FastifyRequest, reply: FastifyReply) {
    const { listId } = request.query as { listId: string };

    if (!listId) {
      return reply.status(400).send({
        message: "listId is required",
      });
    }

    const cards = await this.cardService.findByListId(listId);

    if (!cards) {
      return reply.status(404).send({
        message: "Cards not found",
      });
    }

    const responseCards = [];

    for (const card of cards) {
      const response: CardResponseDTO = {
        id: card.props.id,
        title: card.props.title,
        listId: card.props.listId,
        ownerId: card.props.ownerId,
        status: card.props.status,
        priority: card.props.priority,
        deadline: card.props.deadline,
        createdAt: card.props.createdAt,
        updatedAt: card.props.updatedAt,
      };

      responseCards.push(response);
    }

    return reply.send(responseCards);
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const { title, listId, ownerId, status, priority, deadline } =
      request.body as {
        title: string;
        listId: string;
        ownerId: string;
        status: string;
        priority?: string;
        deadline?: Date;
      };

    try {
      const card = await this.cardService.create(
        title,
        listId,
        ownerId,
        status,
        priority,
        deadline,
      );

      if (card) {
        const response: CardResponseDTO = {
          id: card.props.id,
          title: card.props.title,
          listId: card.props.listId,
          ownerId: card.props.ownerId,
          status: card.props.status,
          priority: card.props.priority,
          deadline: card.props.deadline,
          createdAt: card.props.createdAt,
          updatedAt: card.props.updatedAt,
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
