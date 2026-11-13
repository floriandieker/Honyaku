-- AlterTable: short sequential project number for URLs
ALTER TABLE "Project" ADD COLUMN     "number" SERIAL NOT NULL;

-- Number existing projects in creation order (1, 2, 3, ...)
UPDATE "Project" AS p
SET "number" = ordered.rn
FROM (
    SELECT "id", ROW_NUMBER() OVER (ORDER BY "createdAt", "id") AS rn
    FROM "Project"
) AS ordered
WHERE p."id" = ordered."id";

-- Continue the sequence after the highest existing number
SELECT setval(
    pg_get_serial_sequence('"Project"', 'number'),
    COALESCE((SELECT MAX("number") FROM "Project"), 0) + 1,
    false
);

-- CreateIndex
CREATE UNIQUE INDEX "Project_number_key" ON "Project"("number");
