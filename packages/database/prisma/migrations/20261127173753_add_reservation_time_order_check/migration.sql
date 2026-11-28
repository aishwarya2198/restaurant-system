-- A booking's planned times must be in order. The exclusion constraint doesn't
-- guarantee this: a zero-length window (startTime = blockedUntil) is an empty range,
-- overlaps nothing, and would silently block nothing.
ALTER TABLE "reservations"
ADD CONSTRAINT reservation_time_order
CHECK ("startTime" < "expectedEndTime" AND "expectedEndTime" <= "blockedUntil");