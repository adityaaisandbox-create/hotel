import { z } from "zod";

export const roomSchema = z.object({
  roomNumber: z
    .string()
    .trim()
    .min(1, { message: "Nomor kamar wajib diisi" })
    .max(20, { message: "Nomor kamar maksimal 20 karakter" }),
  floor: z
    .string()
    .trim()
    .max(20, { message: "Lantai maksimal 20 karakter" })
    .optional()
    .or(z.literal("")),
  roomTypeId: z.coerce
    .number({ invalid_type_error: "Tipe kamar wajib dipilih" })
    .int({ message: "Tipe kamar tidak valid" })
    .positive({ message: "Tipe kamar wajib dipilih" }),
  operationalStatus: z.enum(["ACTIVE", "MAINTENANCE", "INACTIVE"], {
    message: "Status operasional tidak valid",
  }),
  housekeepingStatus: z.enum(["CLEAN", "DIRTY", "CLEANING", "INSPECTION"], {
    message: "Status housekeeping tidak valid",
  }),
});

export type RoomFormValues = z.infer<typeof roomSchema>;
