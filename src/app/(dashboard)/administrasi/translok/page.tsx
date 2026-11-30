"use client";

import { useState } from "react";
import {
  CalendarDays,
  UserRoundCheck,
  Ban,
  ChevronDown,
  ShieldCheck,
  ClipboardList,
} from "lucide-react";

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

export default function Page() {
  const [selectedMonth, setSelectedMonth] = useState("November");
  const [selectedYear, setSelectedYear] = useState("2026");

  return (
    <main className="min-h-full bg-slate-50/70 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#163A5F]">
                <CalendarDays size={27} />
              </div>

              <h1 className="text-2xl font-bold tracking-tight text-[#163A5F] sm:text-3xl">
                Blok Tanggal Perjalanan Dinas
              </h1>
            </div>

            <p className="mt-3 text-sm leading-6 text-slate-500 sm:text-base">
              Sistem tagging tanggal perjalanan dinas untuk organik BPS dan
              Mitra Statistik BPS Kab. Majalengka.
            </p>

            {/* USER ACCESS */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 text-sm text-slate-500">
                <UserRoundCheck size={18} className="text-[#163A5F]" />
                <span>
                  Login sebagai:
                  <strong className="ml-1 text-[#163A5F]">Tamu Jauh</strong>
                </span>
              </div>

              <span className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                <Ban size={14} />
                Mode View Only
              </span>
            </div>
          </div>

          {/* MONTH AND YEAR FILTER */}
          <div className="grid grid-cols-2 gap-3 sm:min-w-72.5">
            <div className="relative">
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="h-12 w-full appearance-none border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
              >
                {months.map((month) => (
                  <option key={month} value={month}>
                    {month}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>

            <div className="relative">
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className="h-12 w-full appearance-none border border-slate-200 bg-slate-50 px-4 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-[#163A5F] focus:ring-2 focus:ring-[#163A5F]/10"
              >
                {["2024", "2025", "2026", "2027"].map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>

              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
          </div>
        </section>

        {/* DATA TABLE */}
        <section className="border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          {/* TABLE HEADER */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-[#163A5F]">
                <CalendarDays size={23} />
              </div>

              <h2 className="text-xl font-bold tracking-tight text-[#163A5F] sm:text-2xl">
                Daftar Perjalanan Dinas -
                <span className="ml-2 text-[#163A5F]">
                  {selectedMonth} {selectedYear}
                </span>
              </h2>
            </div>

            <p className="mt-2 text-sm text-slate-500 sm:text-base">
              Kelola tanggal block perjalanan dinas untuk organik dan mitra.
            </p>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-187.5 border-collapse text-left text-sm">
              <thead>
                <tr className="border-y border-slate-200 bg-slate-50/80 text-slate-500">
                  <th className="w-16 px-5 py-3 font-semibold">No</th>

                  <th className="px-5 py-3 font-semibold">Nama</th>

                  <th className="px-5 py-3 font-semibold">Jabatan/Kecamatan</th>

                  <th className="px-5 py-3 font-semibold">Kegiatan</th>

                  <th className="w-32 px-5 py-3 text-center font-semibold">
                    Jumlah
                  </th>
                </tr>
              </thead>

              <tbody>
                <tr>
                  <td colSpan={5} className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-[#163A5F]">
                        <ClipboardList size={27} />
                      </div>

                      <h3 className="font-semibold text-slate-700">
                        Belum ada data perjalanan dinas
                      </h3>

                      <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                        Belum terdapat data tagging tanggal perjalanan dinas
                        untuk periode {selectedMonth} {selectedYear}. Silakan
                        pilih periode lainnya.
                      </p>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* INFORMATION PANEL */}
        <section className="flex flex-col gap-4 border border-blue-100 bg-blue-50/50 p-5 sm:flex-row sm:items-start sm:p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#163A5F]">
            <ShieldCheck size={23} />
          </div>

          <div>
            <h3 className="font-semibold text-[#163A5F]">
              Informasi Blok Tanggal Perjalanan Dinas
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-600">
              Halaman ini digunakan untuk melihat informasi tagging tanggal
              perjalanan dinas bagi pegawai organik dan Mitra Statistik BPS
              Kabupaten Majalengka. Pengguna dengan akses View Only hanya dapat
              melihat data berdasarkan periode bulan dan tahun yang dipilih
              tanpa melakukan perubahan terhadap data.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
