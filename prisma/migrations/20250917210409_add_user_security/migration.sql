-- AlterTable
ALTER TABLE "public"."Correlation" ADD COLUMN     "createdById" TEXT;

-- CreateIndex
CREATE INDEX "Case_createdById_idx" ON "public"."Case"("createdById");

-- CreateIndex
CREATE INDEX "Correlation_createdById_idx" ON "public"."Correlation"("createdById");

-- CreateIndex
CREATE INDEX "Paper_createdById_idx" ON "public"."Paper"("createdById");

-- AddForeignKey
ALTER TABLE "public"."Correlation" ADD CONSTRAINT "Correlation_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
