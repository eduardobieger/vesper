import type { FastifyReply, FastifyRequest } from "fastify";
import {
  ValidationError,
  type Card,
  type CardPriority,
  type CardStatus,
} from "./card.entity.js";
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

    return reply.send(this.toResponse(card));
  }

  async findByListId(request: FastifyRequest, reply: FastifyReply) {
    const { listId } = request.query as { listId: string };

    if (!listId) {
      return reply.status(400).send({
        message: "listId is required",
      });
    }

    const cards = await this.cardService.findByListId(listId);

    return reply.send(cards.map((card) => this.toResponse(card)));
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
      const card = await this.cardService.create({
        title,
        listId,
        ownerId,
        status: status as CardStatus,
        priority: (priority ?? null) as CardPriority | null,
        deadline: deadline ?? null,
      });

      return reply.status(201).send(this.toResponse(card));
    } catch (err) {
      if (err instanceof ValidationError) {
        return reply.status(400).send({
          message: err.message,
        });
      }

      return reply.status(500).send({
        message: "Internal Server Error",
      });
    }
  }

  private toResponse(card: Card): CardResponseDTO {
    return {
      id: card.id,
      title: card.title,
      listId: card.listId,
      ownerId: card.ownerId,
      status: card.status,
      priority: card.priority,
      deadline: card.deadline,
      createdAt: card.createdAt,
      updatedAt: card.updatedAt,
    };
  }
}
