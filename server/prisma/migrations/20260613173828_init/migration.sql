-- CreateTable
CREATE TABLE "admins" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "packages" (
    "id" TEXT NOT NULL,
    "tracking_number" TEXT NOT NULL,
    "sender_name" TEXT NOT NULL,
    "sender_email" TEXT NOT NULL,
    "sender_phone" TEXT,
    "sender_address" TEXT NOT NULL,
    "sender_city" TEXT NOT NULL,
    "sender_country" TEXT NOT NULL,
    "recipient_name" TEXT NOT NULL,
    "recipient_email" TEXT NOT NULL,
    "recipient_phone" TEXT,
    "recipient_address" TEXT NOT NULL,
    "recipient_city" TEXT NOT NULL,
    "recipient_country" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "custom_category" TEXT,
    "description" TEXT NOT NULL,
    "weight" TEXT,
    "dimensions" TEXT,
    "declared_value" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "estimated_delivery" TIMESTAMP(3),
    "sender_note" TEXT,
    "admin_comment" TEXT,
    "internal_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "packages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "status_events" (
    "id" TEXT NOT NULL,
    "package_id" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "location" TEXT,
    "occurred_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "status_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "admins_email_key" ON "admins"("email");

-- CreateIndex
CREATE UNIQUE INDEX "packages_tracking_number_key" ON "packages"("tracking_number");

-- CreateIndex
CREATE INDEX "packages_sender_name_idx" ON "packages"("sender_name");

-- CreateIndex
CREATE INDEX "packages_recipient_name_idx" ON "packages"("recipient_name");

-- CreateIndex
CREATE INDEX "status_events_package_id_occurred_at_idx" ON "status_events"("package_id", "occurred_at");

-- AddForeignKey
ALTER TABLE "status_events" ADD CONSTRAINT "status_events_package_id_fkey" FOREIGN KEY ("package_id") REFERENCES "packages"("id") ON DELETE CASCADE ON UPDATE CASCADE;
