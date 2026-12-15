import type { FastifyInstance } from "fastify";
import type { CardController } from "./card.controller.js";

export async function cardRoutes(
  fastify: FastifyInstance,
  options: {
    controller: CardController;
  },
) {
  fastify.get("/:id", options.controller.findById.bind(options.controller));

  fastify.get("/", options.controller.findByListId.bind(options.controller));

  fastify.post("/", options.controller.create.bind(options.controller));
}
