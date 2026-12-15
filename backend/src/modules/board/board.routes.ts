import type { FastifyInstance } from "fastify";
import type { BoardController } from "./board.controller.js";

export async function boardRoutes(
  fastify: FastifyInstance,
  options: {
    controller: BoardController;
  },
) {
  fastify.get("/:id", options.controller.findById.bind(options.controller));

  fastify.get("/", options.controller.findByOwnerId.bind(options.controller));

  fastify.post("/", options.controller.create.bind(options.controller));
}
