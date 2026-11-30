"use client";

import { useMemo, useState } from "react";
import {
  MapPin,
  Plus,
  Search,
  ChevronDown,
  RotateCcw,
  CalendarDays,
  X,
  ClipboardList,
  Clock,
  CheckCircle2,
} from "lucide-react";

type Supervisi = {
  id: number;
  nama: string;
  kegiatan: string;
  tanggal: string;
  pj: string;
  jumlah: number;
  status: string;
  jenisHari: "kerja" | "libur";
};

const initialData: Supervisi[] = [];

const months = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const monthNames = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const formatDate = (date: string) => {
  if (!date) return "-";
  const [year, month, day] = date.split("-");
  return `${day} ${monthNames[Number(month) - 1]} ${year}`;
};

const isWeekend = (date: string) => {
  const day = new Date(`${date}T12:00:00`).getDay();
  return day === 0 || day === 6;
};

export default function Page() {
  const [data, setData] = useState<Supervisi[]>(initialData);

  const [year, setYear] = useState("2026");
  const [month, setMonth] = useState("11");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    nama: "",
    kegiatan: "",
    tanggal: "2026-11-24",
    pj: "",
    jumlah: "1",
    jenisHari: "kerja" as "kerja" | "libur",
  });

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      const date = item.tanggal.split("-");

      const matchYear = date[0] === year;
      const matchMonth = date[1] === month;

      const keyword = search.toLowerCase();

      const matchSearch =
        item.nama.toLowerCase().includes(keyword) ||
        item.kegiatan.toLowerCase().includes(keyword) ||
        item.pj.toLowerCase().includes(keyword);

      return matchYear && matchMonth && matchSearch;
    });
  }, [data, year, month, search]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const newData: Supervisi = {
      id: Date.now(),
      nama: form.nama,
      kegiatan: form.kegiatan,
      tanggal: form.tanggal,
      pj: form.pj,
      jumlah: Number(form.jumlah),
      status: "Menunggu",
      jenisHari: form.jenisHari,
    };

    setData((prev) => [...prev, newData]);

    const [newYear, newMonth] = form.tanggal.split("-");
    setYear(newYear);
    setMonth(newMonth);

    setShowModal(false);

    setForm({
      nama: "",
      kegiatan: "",
      tanggal: "2026-11-24",
      pj: "",
      jumlah: "1",
      jenisHari: "kerja",
    });
  };

  const handleReload = () => {
    setSearch("");
    setYear("2026");
    setMonth("11");
  };

  const getDayType = (item: Supervisi) => {
    if (item.jenisHari === "libur") return "national";
    return isWeekend(item.tanggal) ? "weekend" : "workday";
  };

  return (
    <main className="min-h-full bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* PAGE HEADER */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#163A5F]">
                <MapPin size={27} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[#163A5F] sm:text-3xl">
                Lapor Supervisi
              </h1>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              Pelaporan perjalanan supervisi organik. Satu tanggal hanya untuk
              satu perjalanan supervisi.
            </p>
          </div>

          <button
            onClick={() => setShowModal(true)}
            className="flex h-12 items-center justify-center gap-2 bg-[#163A5F] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#102C49]"
          >
            <Plus size={19} />
            Tambah Supervisi
          </button>
        </section>

        {/* FILTER SECTION */}
        <section className="border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-7">
            <h2 className="text-xl font-bold text-[#163A5F] sm:text-2xl">
              Filter
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pilih periode tahun dan bulan pelaporan.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[170px_235px_minmax(200px,1fr)_145px]">
            {/* YEAR */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tahun
              </label>

              <div className="relative">
                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  className="h-12 w-full appearance-none border border-slate-200 bg-slate-50/50 px-4 pr-10 text-sm text-slate-700 outline-none transition focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
                >
                  {["2024", "2025", "2026", "2027"].map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* MONTH */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Bulan
              </label>

              <div className="relative">
                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="h-12 w-full appearance-none border border-slate-200 bg-slate-50/50 px-4 pr-10 text-sm text-slate-700 outline-none transition focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
                >
                  {months.map((item, index) => (
                    <option
                      key={item}
                      value={String(index + 1).padStart(2, "0")}
                    >
                      {item}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  size={18}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>
            </div>

            {/* SEARCH */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Cari
              </label>

              <div className="relative">
                <Search
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nama / kegiatan / PJ"
                  className="h-12 w-full border border-slate-200 bg-slate-50/50 pl-11 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
                />
              </div>
            </div>

            {/* RELOAD */}
            <div className="flex flex-col">
              <label className="mb-2 hidden text-sm font-semibold md:block">
                &nbsp;
              </label>

              <button
                onClick={handleReload}
                className="flex h-12 items-center justify-center gap-2 border border-slate-200 bg-slate-50/50 px-4 text-sm font-semibold text-slate-600 transition hover:border-[#163A5F] hover:bg-blue-50 hover:text-[#163A5F]"
              >
                <RotateCcw size={16} />
                Muat Ulang
              </button>
            </div>
          </div>
        </section>

        {/* DATA TABLE */}
        <section className="border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* TABLE HEADER */}
          <div className="mb-7">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold tracking-tight text-[#163A5F] sm:text-2xl">
                Daftar Supervisi — {months[Number(month) - 1]} {year}
              </h2>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#163A5F]">
                {filteredData.length} entri
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Daftar laporan perjalanan supervisi organik berdasarkan periode.
            </p>
          </div>

          {/* LEGEND */}
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-red-50 px-4 py-2 text-sm font-medium text-red-600">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              Sabtu/Minggu
            </span>

            <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-4 py-2 text-sm font-medium text-orange-700">
              <span className="h-2.5 w-2.5 rounded-full bg-orange-600" />
              Libur Nasional
            </span>

            <span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-[#163A5F]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#163A5F]" />
              Hari Kerja
            </span>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-237.5 border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="px-4 py-4 font-semibold">No</th>
                  <th className="px-4 py-4 font-semibold">Nama Pelaksana</th>
                  <th className="px-4 py-4 font-semibold">
                    Kegiatan Supervisi
                  </th>
                  <th className="px-4 py-4 font-semibold">Tanggal</th>
                  <th className="px-4 py-4 font-semibold">Penanggung Jawab</th>
                  <th className="px-4 py-4 font-semibold">Jumlah</th>
                  <th className="px-4 py-4 font-semibold">Status</th>
                  <th className="px-4 py-4 font-semibold">Aksi</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredData.length > 0 ? (
                  filteredData.map((item, index) => {
                    const dayType = getDayType(item);

                    return (
                      <tr
                        key={item.id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-4 py-5 text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-4 py-5 font-semibold text-slate-800">
                          {item.nama}
                        </td>

                        <td className="max-w-xs px-4 py-5 text-slate-600">
                          {item.kegiatan}
                        </td>

                        <td className="px-4 py-5 whitespace-nowrap">
                          <div className="font-medium text-slate-700">
                            {formatDate(item.tanggal)}
                          </div>

                          <span
                            className={`mt-1 inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                              dayType === "weekend"
                                ? "bg-red-50 text-red-600"
                                : dayType === "national"
                                  ? "bg-orange-50 text-orange-700"
                                  : "bg-blue-50 text-[#163A5F]"
                            }`}
                          >
                            {dayType === "weekend"
                              ? "Sabtu/Minggu"
                              : dayType === "national"
                                ? "Libur Nasional"
                                : "Hari Kerja"}
                          </span>
                        </td>

                        <td className="px-4 py-5 text-slate-600">{item.pj}</td>

                        <td className="px-4 py-5 font-medium text-slate-700">
                          {item.jumlah}
                        </td>

                        <td className="px-4 py-5">
                          <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                            {item.status}
                          </span>
                        </td>

                        <td className="px-4 py-5">
                          <button
                            onClick={() =>
                              setData((prev) =>
                                prev.filter((row) => row.id !== item.id),
                              )
                            }
                            className="text-xs font-semibold text-red-500 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="px-4 py-16 text-center">
                      <div className="flex flex-col items-center">
                        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                          <ClipboardList size={27} />
                        </div>

                        <h3 className="font-semibold text-slate-700">
                          Belum ada data.
                        </h3>

                        <p className="mt-1 text-sm text-slate-400">
                          Belum terdapat laporan supervisi pada periode ini.
                        </p>

                        <button
                          onClick={() => setShowModal(true)}
                          className="mt-5 flex items-center gap-2 text-sm font-semibold text-[#163A5F] hover:underline"
                        >
                          <Plus size={16} />
                          Tambah laporan supervisi
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* ADD SUPERVISION MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4 backdrop-blur-sm">
            <div className="my-auto w-full max-w-xl bg-white shadow-2xl">
              {/* MODAL HEADER */}
              <div className="flex items-center justify-between border-b border-slate-100 p-6">
                <div>
                  <h2 className="text-xl font-bold text-[#163A5F]">
                    Tambah Supervisi
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Lengkapi informasi perjalanan supervisi.
                  </p>
                </div>

                <button
                  onClick={() => setShowModal(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition hover:bg-slate-200"
                >
                  <X size={19} />
                </button>
              </div>

              {/* MODAL FORM */}
              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Nama Pelaksana
                  </label>
                  <input
                    required
                    value={form.nama}
                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    placeholder="Masukkan nama pelaksana"
                    className="h-11 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Kegiatan Supervisi
                  </label>
                  <input
                    required
                    value={form.kegiatan}
                    onChange={(e) =>
                      setForm({ ...form, kegiatan: e.target.value })
                    }
                    placeholder="Masukkan kegiatan supervisi"
                    className="h-11 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Tanggal Supervisi
                    </label>
                    <input
                      required
                      type="date"
                      value={form.tanggal}
                      onChange={(e) =>
                        setForm({ ...form, tanggal: e.target.value })
                      }
                      className="h-11 w-full border border-slate-200 px-3 text-sm outline-none focus:border-[#163A5F]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Penanggung Jawab
                    </label>
                    <input
                      required
                      value={form.pj}
                      onChange={(e) => setForm({ ...form, pj: e.target.value })}
                      placeholder="Nama PJ"
                      className="h-11 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#163A5F]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Jumlah
                    </label>
                    <input
                      required
                      min="1"
                      type="number"
                      value={form.jumlah}
                      onChange={(e) =>
                        setForm({ ...form, jumlah: e.target.value })
                      }
                      className="h-11 w-full border border-slate-200 px-4 text-sm outline-none focus:border-[#163A5F]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Kategori Hari
                    </label>
                    <select
                      value={form.jenisHari}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          jenisHari: e.target.value as "kerja" | "libur",
                        })
                      }
                      className="h-11 w-full border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#163A5F]"
                    >
                      <option value="kerja">
                        Hari Kerja / Akhir Pekan Otomatis
                      </option>
                      <option value="libur">Libur Nasional</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="h-11 border border-slate-200 px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="flex h-11 items-center justify-center gap-2 bg-[#163A5F] px-6 text-sm font-semibold text-white transition hover:bg-[#102C49]"
                  >
                    <Plus size={17} />
                    Simpan Supervisi
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
