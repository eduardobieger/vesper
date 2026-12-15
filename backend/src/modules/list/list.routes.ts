import type { FastifyInstance } from "fastify";
import type { ListController } from "./list.controller.js";

export async function listRoutes(
  fastify: FastifyInstance,
  options: {
    controller: ListController;
  },
) {
  fastify.get("/:id", options.controller.findById.bind(options.controller));

  fastify.get("/", options.controller.findByBoardId.bind(options.controller));

  fastify.post("/", options.controller.create.bind(options.controller));
}
