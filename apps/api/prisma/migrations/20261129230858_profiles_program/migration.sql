-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "BlockType" ADD VALUE 'WARMUP';
ALTER TYPE "BlockType" ADD VALUE 'CARDIO';
ALTER TYPE "BlockType" ADD VALUE 'MOBILITY';

-- AlterTable
ALTER TABLE "blocks" ADD COLUMN     "title" VARCHAR(100);

-- AlterTable
ALTER TABLE "exercises" ADD COLUMN     "rest_label" VARCHAR(20),
ADD COLUMN     "tempo" VARCHAR(20),
ALTER COLUMN "alternative" SET DATA TYPE VARCHAR(200);

-- AlterTable
ALTER TABLE "plans" ADD COLUMN     "guide" JSONB;

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "avatar_color" VARCHAR(9),
ADD COLUMN     "profile_order" SMALLINT;

-- CreateTable
CREATE TABLE "plan_weeks" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "week" SMALLINT NOT NULL,
    "phase" VARCHAR(40) NOT NULL,
    "sets_label" VARCHAR(60) NOT NULL,
    "base_sets" SMALLINT NOT NULL,
    "boosted_count" SMALLINT NOT NULL DEFAULT 0,
    "rir" VARCHAR(10) NOT NULL,
    "focus" TEXT NOT NULL,
    "steps_goal" INTEGER,
    "zone2_min" SMALLINT,

    CONSTRAINT "plan_weeks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meal_days" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "weekday" SMALLINT NOT NULL,
    "label" VARCHAR(60) NOT NULL,
    "day_type" "DayType" NOT NULL,
    "calories" SMALLINT NOT NULL,
    "protein_g" SMALLINT NOT NULL,

    CONSTRAINT "meal_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "meals" (
    "id" UUID NOT NULL,
    "meal_day_id" UUID NOT NULL,
    "order" SMALLINT NOT NULL,
    "name" VARCHAR(40) NOT NULL,
    "time" VARCHAR(5) NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "meals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shopping_items" (
    "id" UUID NOT NULL,
    "plan_id" UUID NOT NULL,
    "order" SMALLINT NOT NULL,
    "category" VARCHAR(40) NOT NULL,
    "name" VARCHAR(120) NOT NULL,
    "weekly_qty" VARCHAR(160) NOT NULL,
    "monthly_qty" VARCHAR(160) NOT NULL,
    "perishable" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "shopping_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "checkmarks" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "key" VARCHAR(160) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "checkmarks_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "plan_weeks_plan_id_week_key" ON "plan_weeks"("plan_id", "week");

-- CreateIndex
CREATE UNIQUE INDEX "meal_days_plan_id_weekday_key" ON "meal_days"("plan_id", "weekday");

-- CreateIndex
CREATE UNIQUE INDEX "meals_meal_day_id_order_key" ON "meals"("meal_day_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "shopping_items_plan_id_order_key" ON "shopping_items"("plan_id", "order");

-- CreateIndex
CREATE UNIQUE INDEX "checkmarks_user_id_key_key" ON "checkmarks"("user_id", "key");

-- AddForeignKey
ALTER TABLE "plan_weeks" ADD CONSTRAINT "plan_weeks_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meal_days" ADD CONSTRAINT "meal_days_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "meals" ADD CONSTRAINT "meals_meal_day_id_fkey" FOREIGN KEY ("meal_day_id") REFERENCES "meal_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shopping_items" ADD CONSTRAINT "shopping_items_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "plans"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "checkmarks" ADD CONSTRAINT "checkmarks_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
