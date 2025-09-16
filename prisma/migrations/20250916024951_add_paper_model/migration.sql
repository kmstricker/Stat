-- CreateTable
CREATE TABLE "public"."Paper" (
    "id" TEXT NOT NULL,
    "title" TEXT,
    "abstract" TEXT,
    "introduction" TEXT,
    "methods" TEXT,
    "results" TEXT,
    "discussion" TEXT,
    "conclusion" TEXT,
    "citations" TEXT,
    "citationFormat" TEXT NOT NULL,
    "fullText" TEXT NOT NULL,
    "correlationIds" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdById" TEXT,

    CONSTRAINT "Paper_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Paper_createdAt_idx" ON "public"."Paper"("createdAt");

-- CreateIndex
CREATE INDEX "Paper_citationFormat_idx" ON "public"."Paper"("citationFormat");

-- AddForeignKey
ALTER TABLE "public"."Paper" ADD CONSTRAINT "Paper_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
