CREATE TABLE "lists" (
	"id" uuid PRIMARY KEY,
	"title" text NOT NULL,
	"board_id" uuid NOT NULL,
	"owner_id" uuid NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "projects" RENAME TO "boards";--> statement-breakpoint
ALTER TABLE "tasks" RENAME TO "cards";--> statement-breakpoint
ALTER TABLE "cards" RENAME COLUMN "project_id" TO "list_id";--> statement-breakpoint
ALTER TABLE "cards" RENAME CONSTRAINT "tasks_project_id_projects_id_fkey" TO "cards_list_id_lists_id_fkey";--> statement-breakpoint
ALTER TABLE "lists" ADD CONSTRAINT "lists_board_id_boards_id_fkey" FOREIGN KEY ("board_id") REFERENCES "boards"("id");--> statement-breakpoint
ALTER TABLE "lists" ADD CONSTRAINT "lists_owner_id_users_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "cards" DROP CONSTRAINT "cards_list_id_lists_id_fkey", ADD CONSTRAINT "cards_list_id_lists_id_fkey" FOREIGN KEY ("list_id") REFERENCES "lists"("id");