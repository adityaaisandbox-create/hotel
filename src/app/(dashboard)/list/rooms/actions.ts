"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { roomSchema, type RoomFormValues } from "@/lib/validations/room";

export type CreateRoomResult = {
  success: boolean;
  error?: string;
  fieldErrors?: Partial<Record<keyof RoomFormValues, string>>;
};

export async function createRoom(data: RoomFormValues): Promise<CreateRoomResult> {
  const parsed = roomSchema.safeParse(data);

  if (!parsed.success) {
    const fieldErrors: Partial<Record<keyof RoomFormValues, string>> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as keyof RoomFormValues;
      if (key && !fieldErrors[key]) {
        fieldErrors[key] = issue.message;
      }
    }
    return { success: false, error: "Data kamar tidak valid", fieldErrors };
  }

  const { roomNumber, floor, roomTypeId, operationalStatus, housekeepingStatus } =
    parsed.data;

  try {
    const roomType = await prisma.roomType.findUnique({
      where: { id: roomTypeId },
      select: { id: true },
    });

    if (!roomType) {
      return {
        success: false,
        error: "Tipe kamar tidak ditemukan",
        fieldErrors: { roomTypeId: "Tipe kamar tidak ditemukan" },
      };
    }

    await prisma.room.create({
      data: {
        roomNumber,
        floor: floor ? floor : null,
        roomTypeId,
        operationalStatus,
        housekeepingStatus,
      },
    });

    revalidatePath("/list/rooms");
    return { success: true };
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        error: "Nomor kamar sudah terdaftar",
        fieldErrors: { roomNumber: "Nomor kamar sudah terdaftar" },
      };
    }

    console.error("Failed to create room:", error);
    return { success: false, error: "Gagal menyimpan kamar. Silakan coba lagi." };
  }
}
