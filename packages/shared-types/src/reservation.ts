import {z} from 'zod';

// Matches TableLocation in the Prisma schema. PRIVATE is host-only, so guests can't request it.
export const SeatingPreference = z.enum(['INDOOR', 'OUTDOOR', 'BAR']);

// E.164: + country code + number, 8–15 digits. Spaces, dashes and brackets are removed first.
const Phone = z.preprocess(
  (v) => (typeof v === 'string' ? v.replace(/[\s\-()]/g, '') : v),
  z.string().regex(/^\+[1-9]\d{7,14}$/, 'Phone must include country code, e.g. +919876543210'),
);

const StartTime = z
  .string()
  .datetime({ offset: true })
  .transform((s) => new Date(s))
  .refine((d) => d.getTime() > Date.now(), 'startTime must be in the future');

const BookingBase = z.object({
  customerName: z.string().trim().min(2).max(100),
  customerPhone: Phone.optional(),
  partySize: z.number().int().min(1).max(20), // sanity cap, not capacity
  startTime: StartTime,
  notes: z.string().trim().max(500).optional(),
  seatingPreference: SeatingPreference.optional(),
});

// POST /api/v1/reservations: public, the service always picks the table
export const GuestBookingRequest = BookingBase;

// POST /api/v1/host/reservations: host only, can pin a table or leave it to the service
export const HostBookingRequest = BookingBase.extend({
  tableId: z.string().uuid().optional(),
});

export type GuestBookingInput = z.input<typeof GuestBookingRequest>;
export type GuestBookingDTO = z.infer<typeof GuestBookingRequest>;
export type HostBookingInput = z.input<typeof HostBookingRequest>;
export type HostBookingDTO = z.infer<typeof HostBookingRequest>;