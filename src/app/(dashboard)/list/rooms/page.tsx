import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import RoomForm from "@/components/forms/RoomForm";

type RoomListProps = {
  roomNumber: string;
  floor: string | null;
  operationalStatus: string;
  housekeepingStatus: string;
  roomType: {
    name: string;
    baseRate: any;
  };
};

const RoomListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;

  const rooms = await prisma.room.findMany({
    where: query
      ? {
          OR: [
            { roomNumber: { contains: query, mode: "insensitive" } },
            { roomType: { name: { contains: query, mode: "insensitive" } } },
          ],
        }
      : {},
    include: {
      roomType: true,
    },
    orderBy: { roomNumber: "asc" },
  });

  const roomTypes = await prisma.roomType.findMany({
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });

  const columns = [
    { header: "No. Kamar", accessor: "roomNumber" },
    { header: "Tipe Kamar", accessor: "roomType", className: "hidden md:table-cell" },
    { header: "Lantai", accessor: "floor", className: "hidden md:table-cell" },
    { header: "Tarif Dasar", accessor: "baseRate", className: "hidden lg:table-cell" },
    { header: "Status Operasional", accessor: "operationalStatus" },
    { header: "Housekeeping", accessor: "housekeepingStatus" },
  ];

  const renderRow = (item: any) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaSkyLight"
    >
      <td className="flex items-center gap-4 p-4 font-semibold">{item.roomNumber}</td>
      <td className="hidden md:table-cell">{item.roomType.name}</td>
      <td className="hidden md:table-cell">{item.floor || "-"}</td>
      <td className="hidden lg:table-cell">Rp {Number(item.roomType.baseRate).toLocaleString("id-ID")}</td>
      <td>
        <span
          className={`px-2 py-1 rounded-xs text-xs font-semibold ${
            item.operationalStatus === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : item.operationalStatus === "MAINTENANCE"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {item.operationalStatus}
        </span>
      </td>
      <td>
        <span
          className={`px-2 py-1 rounded-xs text-xs font-semibold ${
            item.housekeepingStatus === "CLEAN"
              ? "bg-blue-100 text-blue-700"
              : item.housekeepingStatus === "DIRTY"
              ? "bg-red-100 text-red-700"
              : "bg-amber-100 text-amber-700"
          }`}
        >
          {item.housekeepingStatus}
        </span>
      </td>
    </tr>
  );

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">Manajemen Kamar Hotel</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
            <RoomForm roomTypes={roomTypes} />
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/filter.png" alt="" width={14} height={14} />
            </button>
            <button className="w-8 h-8 flex items-center justify-center rounded-full bg-lamaYellow">
              <Image src="/sort.png" alt="" width={14} height={14} />
            </button>
          </div>
        </div>
      </div>
      {/* LIST */}
      <Table columns={columns} renderRow={renderRow} data={rooms} />
      {/* PAGINATION */}
      <Pagination />
    </div>
  );
};

export default RoomListPage;
