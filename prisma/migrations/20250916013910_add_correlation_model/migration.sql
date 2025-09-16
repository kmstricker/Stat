-- CreateTable
CREATE TABLE "public"."Correlation" (
    "id" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "variable1" TEXT NOT NULL,
    "variable2" TEXT NOT NULL,
    "pValue" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Correlation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Correlation_pValue_idx" ON "public"."Correlation"("pValue");

-- CreateIndex
CREATE INDEX "Correlation_createdAt_idx" ON "public"."Correlation"("createdAt");
