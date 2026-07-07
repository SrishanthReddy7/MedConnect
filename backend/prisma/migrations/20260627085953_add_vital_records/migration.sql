-- AlterTable
ALTER TABLE "public"."Patient" ADD COLUMN     "chronicConditions" TEXT,
ADD COLUMN     "surgicalHistory" TEXT,
ADD COLUMN     "vaccinationNotes" TEXT;

-- CreateTable
CREATE TABLE "public"."VitalRecord" (
    "id" TEXT NOT NULL,
    "patientId" TEXT NOT NULL,
    "bloodPressure" TEXT,
    "pulse" INTEGER,
    "temperature" DOUBLE PRECISION,
    "weight" DOUBLE PRECISION,
    "height" DOUBLE PRECISION,
    "spo2" INTEGER,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VitalRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VitalRecord_patientId_idx" ON "public"."VitalRecord"("patientId");

-- AddForeignKey
ALTER TABLE "public"."VitalRecord" ADD CONSTRAINT "VitalRecord_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "public"."Patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
