-- CreateEnum
CREATE TYPE "CheckInMethod" AS ENUM ('QR', 'MANUAL');

-- AlterTable
ALTER TABLE "member_profiles" ADD COLUMN     "qrToken" TEXT,
ADD COLUMN     "qrTokenDate" TEXT;

-- CreateTable
CREATE TABLE "check_ins" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "checkedInByStaffId" TEXT,
    "method" "CheckInMethod" NOT NULL,
    "checkedInAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "check_ins_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "check_ins_memberId_checkedInAt_idx" ON "check_ins"("memberId", "checkedInAt");

-- CreateIndex
CREATE INDEX "check_ins_checkedInAt_idx" ON "check_ins"("checkedInAt");

-- CreateIndex
CREATE UNIQUE INDEX "member_profiles_qrToken_key" ON "member_profiles"("qrToken");

-- CreateIndex
CREATE INDEX "member_profiles_qrTokenDate_idx" ON "member_profiles"("qrTokenDate");

-- AddForeignKey
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "check_ins" ADD CONSTRAINT "check_ins_checkedInByStaffId_fkey" FOREIGN KEY ("checkedInByStaffId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

