/*
  Warnings:

  - Added the required column `reason` to the `Referral` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Referral" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "reason" TEXT NOT NULL;
