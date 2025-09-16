-- DropForeignKey
ALTER TABLE "public"."Case" DROP CONSTRAINT "Case_createdById_fkey";

-- AlterTable
ALTER TABLE "public"."Case" ALTER COLUMN "createdById" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Case" ADD CONSTRAINT "Case_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
