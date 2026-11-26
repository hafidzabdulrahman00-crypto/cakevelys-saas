-- Add a dedicated delivery address to customer orders.
-- Pickup orders keep this field empty.
ALTER TABLE orders ADD COLUMN delivery_address TEXT NOT NULL DEFAULT '';
