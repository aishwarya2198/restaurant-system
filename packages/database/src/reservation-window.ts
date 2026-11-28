// How long a table is held, in minutes. Sorted by maxPartySize, smallest first.
const turnTimePolicy = [
  { maxPartySize: 2, weekday: 75, weekend: 90 },
  { maxPartySize: 4, weekday: 90, weekend: 105 },
  { maxPartySize: 6, weekday: 120, weekend: 135 },
  { maxPartySize: Infinity, weekday: 150, weekend: 165 }, // 7+
] as const;

// Time to clear and reset a table after guests leave
const CLEANING_BUFFER_MINUTES = 15;

const MS_PER_MINUTE = 60_000;

// Weekday vs weekend is decided in the restaurant's local time, not the server's
const RESTAURANT_TIME_ZONE = 'Asia/Kolkata';

const weekdayFormatter = new Intl.DateTimeFormat('en-US', {
  timeZone: RESTAURANT_TIME_ZONE,
  weekday: 'short',
});

function isWeekend(date: Date) {
  const day = weekdayFormatter.format(date); // "Sat", "Sun", ...
  return day === 'Sat' || day === 'Sun';
}

function computeReservationWindow(startTime: Date, partySize: number) {
  if (!Number.isInteger(partySize) || partySize < 1) {
    throw new Error(`Invalid party size: ${partySize}`);
  }

  // The last entry is Infinity, so a match is always found
  const policy = turnTimePolicy.find((p) => partySize <= p.maxPartySize)!;
  const minutes = isWeekend(startTime) ? policy.weekend : policy.weekday;

  const expectedEndTime = new Date(startTime.getTime() + minutes * MS_PER_MINUTE);
  const blockedUntil = new Date(
    expectedEndTime.getTime() + CLEANING_BUFFER_MINUTES * MS_PER_MINUTE,
  );

  return { startTime, expectedEndTime, blockedUntil };
}

export { computeReservationWindow, isWeekend, RESTAURANT_TIME_ZONE };