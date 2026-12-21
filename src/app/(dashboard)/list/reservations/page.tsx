import Table from "@/components/Table";
import TableSearch from "@/components/TableSearch";
import Pagination from "@/components/Pagination";
import { prisma } from "@/lib/prisma";
import Image from "next/image";

const ReservationListPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | undefined }>;
}) => {
  const resolvedSearchParams = await searchParams;
  const query = resolvedSearchParams.q;

  const reservations = await prisma.reservation.findMany({
    where: query
      ? {
          OR: [
            { code: { contains: query, mode: "insensitive" } },
            { guest: { fullName: { contains: query, mode: "insensitive" } } },
          ],
        }
      : {},
    include: {
      guest: true,
      reservationRooms: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const columns = [
    { header: "Kode", accessor: "code" },
    { header: "Nama Tamu", accessor: "guest" },
    { header: "Check-In", accessor: "checkInDate", className: "hidden md:table-cell" },
    { header: "Check-Out", accessor: "checkOutDate", className: "hidden md:table-cell" },
    { header: "Total", accessor: "totalAmount", className: "hidden lg:table-cell" },
    { header: "Status", accessor: "status" },
  ];

  const renderRow = (item: any) => (
    <tr
      key={item.id}
      className="border-b border-gray-200 even:bg-slate-50 text-sm hover:bg-lamaSkyLight"
    >
      <td className="flex items-center gap-4 p-4 font-semibold">{item.code}</td>
      <td>{item.guest.fullName} ({item.guest.phone})</td>
      <td className="hidden md:table-cell">{new Date(item.checkInDate).toLocaleDateString("id-ID")}</td>
      <td className="hidden md:table-cell">{new Date(item.checkOutDate).toLocaleDateString("id-ID")}</td>
      <td className="hidden lg:table-cell">Rp {Number(item.totalAmount).toLocaleString("id-ID")}</td>
      <td>
        <span
          className={`px-2 py-1 rounded-xs text-xs font-semibold ${
            item.status === "CONFIRMED"
              ? "bg-green-100 text-green-700"
              : item.status === "CHECKED_IN"
              ? "bg-blue-100 text-blue-700"
              : item.status === "PENDING"
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-700"
          }`}
        >
          {item.status}
        </span>
      </td>
    </tr>
  );

  return (
    <div className="bg-white p-4 rounded-md flex-1 m-4 mt-0">
      {/* TOP */}
      <div className="flex items-center justify-between">
        <h1 className="hidden md:block text-lg font-semibold">Manajemen Reservasi</h1>
        <div className="flex flex-col md:flex-row items-center gap-4 w-full md:w-auto">
          <TableSearch />
          <div className="flex items-center gap-4 self-end">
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
      <Table columns={columns} renderRow={renderRow} data={reservations} />
      {/* PAGINATION */}
      <Pagination />
    </div>
  );
};

export default ReservationListPage;
