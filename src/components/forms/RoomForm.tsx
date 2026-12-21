"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useRouter } from "next/navigation";
import InputField from "../InputField";
import { roomSchema, type RoomFormValues } from "@/lib/validations/room";
import { createRoom } from "@/app/(dashboard)/list/rooms/actions";

type RoomTypeOption = {
  id: number;
  name: string;
};

const RoomForm = ({ roomTypes }: { roomTypes: RoomTypeOption[] }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomSchema),
    defaultValues: {
      roomNumber: "",
      floor: "",
      roomTypeId: roomTypes[0]?.id ?? ("" as unknown as number),
      operationalStatus: "ACTIVE",
      housekeepingStatus: "CLEAN",
    },
  });

  const openModal = () => {
    setServerError(null);
    reset({
      roomNumber: "",
      floor: "",
      roomTypeId: roomTypes[0]?.id ?? ("" as unknown as number),
      operationalStatus: "ACTIVE",
      housekeepingStatus: "CLEAN",
    });
    setIsOpen(true);
  };

  const closeModal = () => {
    if (isSubmitting) return;
    setIsOpen(false);
    setServerError(null);
  };

  const onSubmit = handleSubmit(async (data) => {
    setServerError(null);
    const result = await createRoom(data);

    if (!result.success) {
      setServerError(result.error ?? "Gagal menyimpan kamar");
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          if (message) {
            setError(field as keyof RoomFormValues, { message });
          }
        }
      }
      return;
    }

    setIsOpen(false);
    reset();
    router.refresh();
  });

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="flex items-center gap-2 px-4 py-2 rounded-full bg-lamaYellow text-sm font-medium"
      >
        <span className="text-lg leading-none">+</span>
        Tambah Kamar
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={closeModal}
        >
          <div
            className="bg-white rounded-md shadow-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Tambah Kamar Baru</h2>
              <button
                type="button"
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
                aria-label="Tutup"
              >
                &times;
              </button>
            </div>

            <form className="flex flex-col gap-6" onSubmit={onSubmit}>
              <div className="flex justify-between flex-wrap gap-4">
                <InputField
                  label="Nomor Kamar"
                  name="roomNumber"
                  register={register}
                  error={errors.roomNumber}
                />
                <InputField
                  label="Lantai"
                  name="floor"
                  register={register}
                  error={errors.floor}
                />
                <div className="flex flex-col gap-2 w-full md:w-1/4">
                  <label className="text-xs text-gray-500">Tipe Kamar</label>
                  <select
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("roomTypeId")}
                  >
                    <option value="">Pilih tipe kamar</option>
                    {roomTypes.map((roomType) => (
                      <option key={roomType.id} value={roomType.id}>
                        {roomType.name}
                      </option>
                    ))}
                  </select>
                  {errors.roomTypeId?.message && (
                    <p className="text-xs text-red-400">
                      {errors.roomTypeId.message.toString()}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2 w-full md:w-1/4">
                  <label className="text-xs text-gray-500">
                    Status Operasional
                  </label>
                  <select
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("operationalStatus")}
                  >
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="MAINTENANCE">MAINTENANCE</option>
                    <option value="INACTIVE">INACTIVE</option>
                  </select>
                  {errors.operationalStatus?.message && (
                    <p className="text-xs text-red-400">
                      {errors.operationalStatus.message.toString()}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2 w-full md:w-1/4">
                  <label className="text-xs text-gray-500">
                    Status Housekeeping
                  </label>
                  <select
                    className="ring-[1.5px] ring-gray-300 p-2 rounded-md text-sm w-full"
                    {...register("housekeepingStatus")}
                  >
                    <option value="CLEAN">CLEAN</option>
                    <option value="DIRTY">DIRTY</option>
                    <option value="CLEANING">CLEANING</option>
                    <option value="INSPECTION">INSPECTION</option>
                  </select>
                  {errors.housekeepingStatus?.message && (
                    <p className="text-xs text-red-400">
                      {errors.housekeepingStatus.message.toString()}
                    </p>
                  )}
                </div>
              </div>

              {serverError && (
                <p className="text-sm text-red-500">{serverError}</p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-md border border-gray-300 text-sm"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-blue-400 text-white px-4 py-2 rounded-md text-sm disabled:opacity-60"
                >
                  {isSubmitting ? "Menyimpan..." : "Simpan Kamar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default RoomForm;
