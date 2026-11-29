-- CreateEnum
CREATE TYPE "DayType" AS ENUM ('WEIGHTS', 'REST', 'REFEED');

-- CreateEnum
CREATE TYPE "BlockType" AS ENUM ('WALK', 'WEIGHTS', 'HIIT');

-- CreateTable
CREATE TABLE "users" (
    "id" UUID NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "password_hash" VARCHAR(100) NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "timezone" VARCHAR(64) NOT NULL DEFAULT 'America/Lima',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "token_hash" CHAR(64) NOT NULL,
    "family" UUID NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "revoked_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "plans" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "start_date" DATE NOT NULL,
    "weeks" SMALLINT NOT NULL DEFAULT 12,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mesocycles" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "order" SMALLINT NOT NULL,
    "name" VARCHAR(60) NOT NULL,
    "start_week" SMALLINT NOT NULL,
    "end_week" SMALLINT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "mesocycles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "workout_days" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "title" VARCHAR(100) NOT NULL,
    "variant" VARCHAR(10),
    "day_type" "DayType" NOT NULL DEFAULT 'WEIGHTS',
    "notes" TEXT,

    CONSTRAINT "workout_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blocks" (
    "id" UUID NOT NULL,
    "workout_day_id" UUID NOT NULL,
    "order" SMALLINT NOT NULL,
    "type" "BlockType" NOT NULL,
    "duration_min" SMALLINT,
    "speed_kmh" DECIMAL(4,1),
    "target_heart_rate" SMALLINT,
    "rounds" SMALLINT,
    "work_seconds" SMALLINT,
    "rest_seconds" SMALLINT,
    "notes" TEXT,

    CONSTRAINT "blocks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercises" (
    "id" UUID NOT NULL,
    "block_id" UUID NOT NULL,
    "order" SMALLINT NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "rest_seconds" SMALLINT NOT NULL DEFAULT 90,
    "alternative" VARCHAR(100),
    "notes" TEXT,

    CONSTRAINT "exercises_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "exercise_prescriptions" (
    "id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "mesocycle_id" UUID NOT NULL,
    "sets" SMALLINT NOT NULL,
    "reps" VARCHAR(20) NOT NULL,

    CONSTRAINT "exercise_prescriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nutrition_targets" (
    "id" UUID NOT NULL,
    "mesocycle_id" UUID NOT NULL,
    "day_type" "DayType" NOT NULL,
    "calories" SMALLINT NOT NULL,
    "protein_g" SMALLINT NOT NULL,
    "carbs_g" SMALLINT NOT NULL,
    "fat_g" SMALLINT NOT NULL,

    CONSTRAINT "nutrition_targets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supplements" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "dose" VARCHAR(40) NOT NULL,
    "time_of_day" VARCHAR(5) NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supplements_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_token_hash_key" ON "refresh_tokens"("token_hash");

-- CreateIndex
CREATE INDEX "refresh_tokens_user_id_idx" ON "refresh_tokens"("user_id");

-- CreateIndex
CREATE INDEX "refresh_tokens_family_idx" ON "refresh_tokens"("family");

-- CreateIndex
CREATE INDEX "plans_user_id_is_active_idx" ON "plans"("user_id", "is_active");

-- CreateIndex
CREATE UNIQUE INDEX "mesocycles_plan_id_order_key" ON "mesocycles"("plan_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "workout_days_plan_id_weekday_key" ON "workout_days"("plan_id", "weekday");

-- CreateIndex
CREATE UNIQUE INDEX "blocks_workout_day_id_order_key" ON "blocks"("workout_day_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "exercises_block_id_order_key" ON "exercises"("block_id", "order");

-- CreateIndex
CREATE INDEX "exercise_prescriptions_mesocycle_id_idx" ON "exercise_prescriptions"("mesocycle_id");

-- CreateIndex
CREATE UNIQUE INDEX "exercise_prescriptions_exercise_id_mesocycle_id_key" ON "exercise_prescriptions"("exercise_id", "mesocycle_id");

-- CreateIndex
CREATE UNIQUE INDEX "nutrition_targets_mesocycle_id_day_type_key" ON "nutrition_targets"("mesocycle_id", "day_type");

-- CreateIndex
CREATE INDEX "supplements_user_id_is_active_idx" ON "supplements"("user_id", "is_active");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "plans" ADD CONSTRAINT "plans_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "mesocycles" ADD CONSTRAINT "mesocycles_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "workout_days" ADD CONSTRAINT "workout_days_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blocks" ADD CONSTRAINT "blocks_workout_day_id_fkey" FOREIGN KEY ("workout_day_id") REFERENCES "workout_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercises" ADD CONSTRAINT "exercises_block_id_fkey" FOREIGN KEY ("block_id") REFERENCES "blocks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_prescriptions" ADD CONSTRAINT "exercise_prescriptions_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "exercises"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "exercise_prescriptions" ADD CONSTRAINT "exercise_prescriptions_mesocycle_id_fkey" FOREIGN KEY ("mesocycle_id") REFERENCES "mesocycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nutrition_targets" ADD CONSTRAINT "nutrition_targets_mesocycle_id_fkey" FOREIGN KEY ("mesocycle_id") REFERENCES "mesocycles"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supplements" ADD CONSTRAINT "supplements_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
