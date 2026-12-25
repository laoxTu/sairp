CREATE TABLE "preset" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"code" text NOT NULL,
	"tags" text[] DEFAULT '{}'::text[] NOT NULL,
	"desc" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	"deleted_at" timestamp with time zone,
	"deleted_by" uuid
);
--> statement-breakpoint
CREATE TABLE "preset_item" (
	"pid" uuid,
	"path" text,
	"type" text NOT NULL,
	"desc" jsonb NOT NULL,
	"data" jsonb NOT NULL,
	CONSTRAINT "pk_preset_item" PRIMARY KEY("pid","path")
);
--> statement-breakpoint
CREATE TABLE "preset_ref" (
	"sid" uuid,
	"tid" uuid,
	CONSTRAINT "pk_preset_ref" PRIMARY KEY("sid","tid")
);
--> statement-breakpoint
CREATE TABLE "publish" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"pid" uuid NOT NULL,
	"ver" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"deleted_at" timestamp with time zone,
	"deleted_by" uuid
);
--> statement-breakpoint
CREATE TABLE "publish_item" (
	"pid" uuid,
	"path" text,
	"type" text NOT NULL,
	"desc" jsonb NOT NULL,
	"data" jsonb NOT NULL,
	CONSTRAINT "pk_publish_item" PRIMARY KEY("pid","path")
);
--> statement-breakpoint
CREATE TABLE "publish_ref" (
	"sid" uuid,
	"tid" uuid,
	CONSTRAINT "pk_publish_ref" PRIMARY KEY("sid","tid")
);
--> statement-breakpoint
CREATE TABLE "grant" (
	"code" text,
	"rid" uuid,
	"active" boolean DEFAULT true NOT NULL,
	CONSTRAINT "pk_permission" PRIMARY KEY("rid","code")
);
--> statement-breakpoint
CREATE TABLE "refresh_token" (
	"id" text PRIMARY KEY,
	"family_id" text NOT NULL,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"family_expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"revoked" boolean DEFAULT false NOT NULL,
	"claims" jsonb
);
--> statement-breakpoint
CREATE TABLE "role" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"code" text NOT NULL,
	"name" text NOT NULL,
	"desc" jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	"deleted_at" timestamp with time zone,
	"deleted_by" uuid
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" text PRIMARY KEY,
	"user_id" text NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_active_at" timestamp with time zone NOT NULL,
	"mfa" text,
	"metadata" jsonb
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" uuid PRIMARY KEY DEFAULT uuidv7(),
	"email" text NOT NULL,
	"verified" boolean DEFAULT false NOT NULL,
	"name" text,
	"avatar" text,
	"hash" text,
	"desc" jsonb DEFAULT '{}' NOT NULL,
	"lock" boolean DEFAULT false NOT NULL,
	"stamp" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_by" uuid,
	"deleted_at" timestamp with time zone,
	"deleted_by" uuid
);
--> statement-breakpoint
CREATE TABLE "user_role" (
	"uid" uuid,
	"rid" uuid,
	CONSTRAINT "pk_user_role" PRIMARY KEY("uid","rid")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "idx_preset" ON "preset" ("code") WHERE ("deleted_at" is null);--> statement-breakpoint
CREATE UNIQUE INDEX "idx_publish" ON "publish" ("pid","ver");--> statement-breakpoint
CREATE INDEX "refresh_tokens_family_id_idx" ON "refresh_token" ("family_id");--> statement-breakpoint
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_token" ("user_id");--> statement-breakpoint
CREATE INDEX "refresh_tokens_family_expires_at_idx" ON "refresh_token" ("family_expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_role" ON "role" ("code") WHERE ("deleted_at" is null);--> statement-breakpoint
CREATE INDEX "sessions_user_id_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_at_idx" ON "session" ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_user_email" ON "user" ("email") WHERE ("deleted_at" is null);--> statement-breakpoint
ALTER TABLE "preset_item" ADD CONSTRAINT "fk_preset_item" FOREIGN KEY ("pid") REFERENCES "preset"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "preset_ref" ADD CONSTRAINT "fk_preset_ref_source" FOREIGN KEY ("sid") REFERENCES "preset"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "preset_ref" ADD CONSTRAINT "fk_preset_ref_target" FOREIGN KEY ("tid") REFERENCES "publish"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "publish_item" ADD CONSTRAINT "fk_publish_item" FOREIGN KEY ("pid") REFERENCES "publish"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "publish_ref" ADD CONSTRAINT "fk_publish_ref_source" FOREIGN KEY ("sid") REFERENCES "publish"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "publish_ref" ADD CONSTRAINT "fk_publish_ref_target" FOREIGN KEY ("tid") REFERENCES "publish"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "grant" ADD CONSTRAINT "fk_permission_role" FOREIGN KEY ("rid") REFERENCES "role"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_role" ADD CONSTRAINT "fk_role_user" FOREIGN KEY ("uid") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "user_role" ADD CONSTRAINT "fk_user_role" FOREIGN KEY ("rid") REFERENCES "role"("id") ON DELETE CASCADE;