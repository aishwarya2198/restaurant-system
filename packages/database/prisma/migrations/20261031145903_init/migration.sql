-- Migrations must be self-contained: docker init.sql doesn't exist in prod,
-- and `prisma migrate reset` drops extensions along with the schema.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "TableLocation" AS ENUM ('INDOOR', 'OUTDOOR', 'BAR', 'PRIVATE');

-- CreateEnum
CREATE TYPE "TableStatus" AS ENUM ('FREE', 'RESERVED', 'SEATED', 'ORDERING', 'EATING', 'BILL_REQUESTED', 'CLEANING');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW');

-- CreateTable
CREATE TABLE "tables" (
    "id" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "capacity" INTEGER NOT NULL,
    "location" "TableLocation" NOT NULL DEFAULT 'INDOOR',
    "status" "TableStatus" NOT NULL DEFAULT 'FREE',
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "tables_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservations" (
    "id" TEXT NOT NULL,
    "tableId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "customerPhone" TEXT,
    "partySize" INTEGER NOT NULL,
    "status" "ReservationStatus" NOT NULL DEFAULT 'CONFIRMED',
    "notes" TEXT,
    "startTime" TIMESTAMPTZ(3) NOT NULL,
    "expectedEndTime" TIMESTAMPTZ(3) NOT NULL,
    "blockedUntil" TIMESTAMPTZ(3) NOT NULL,
    "seatedAt" TIMESTAMPTZ(3),
    "vacatedAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "tables_number_key" ON "tables"("number");

-- CreateIndex
CREATE INDEX "reservations_tableId_startTime_idx" ON "reservations"("tableId", "startTime");

-- AddForeignKey
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_tableId_fkey" FOREIGN KEY ("tableId") REFERENCES "tables"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- No two CONFIRMED reservations may hold the same table over overlapping
-- [startTime, blockedUntil) windows. '[)' = back-to-back slots are allowed.
-- Uses blockedUntil (stored), not expectedEndTime + interval, because index
-- expressions must be IMMUTABLE and timestamptz + interval is only STABLE.
ALTER TABLE "reservations"
ADD CONSTRAINT no_overlapping_reservations
EXCLUDE USING gist (
  "tableId" WITH =,
  tstzrange("startTime", "blockedUntil", '[)') WITH &&
)
WHERE (status = 'CONFIRMED');
