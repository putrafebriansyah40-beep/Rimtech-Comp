"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";

export interface WeekOption {
  value: number;
  label: string;
}

interface TransaksiPeriodFilterProps {
  selectedWeek: number | null;
  activeType: string;
  options: WeekOption[];
}

function buildTransaksiUrl(type: string, week: number | null) {
  const params = new URLSearchParams();
  if (type && type !== "ALL") params.set("type", type);
  if (week !== null) params.set("week", String(week));
  const qs = params.toString();
  return qs ? `/admin/transaksi?${qs}` : "/admin/transaksi";
}

export function TransaksiPeriodFilter({
  selectedWeek,
  activeType,
  options,
}: TransaksiPeriodFilterProps) {
  const router = useRouter();
  const maxWeek = options.length > 0 ? options[options.length - 1].value : 0;

  const olderWeek = selectedWeek === null ? 0 : selectedWeek < maxWeek ? selectedWeek + 1 : null;
  const newerWeek = selectedWeek !== null && selectedWeek > 0 ? selectedWeek - 1 : null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
        <CalendarRange className="w-4 h-4 text-sky-600" />
        <span>Periode:</span>
      </span>

      <Link
        href={buildTransaksiUrl(activeType, null)}
        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
          selectedWeek === null
            ? "bg-slate-900 text-white"
            : "bg-slate-100 text-slate-600 hover:bg-slate-200"
        }`}
      >
        Semua Waktu
      </Link>

      <div className="flex items-center gap-1">
        {olderWeek !== null ? (
          <Link
            href={buildTransaksiUrl(activeType, olderWeek)}
            title="Minggu sebelumnya"
            aria-label="Minggu sebelumnya"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </Link>
        ) : (
          <span className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed">
            <ChevronLeft className="w-4 h-4" />
          </span>
        )}

        <select
          aria-label="Pilih periode minggu"
          value={selectedWeek === null ? "all" : String(selectedWeek)}
          onChange={(e) => {
            const val = e.target.value;
            router.push(buildTransaksiUrl(activeType, val === "all" ? null : Number(val)));
          }}
          className={`px-3 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            selectedWeek !== null
              ? "border-sky-500 bg-sky-50 text-sky-900"
              : "border-slate-200 bg-white text-slate-700"
          }`}
        >
          <option value="all">Pilih Minggu...</option>
          {options.map((opt) => (
            <option key={opt.value} value={String(opt.value)}>
              {opt.label}
            </option>
          ))}
        </select>

        {newerWeek !== null ? (
          <Link
            href={buildTransaksiUrl(activeType, newerWeek)}
            title="Minggu berikutnya"
            aria-label="Minggu berikutnya"
            className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </Link>
        ) : (
          <span className="p-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-300 cursor-not-allowed">
            <ChevronRight className="w-4 h-4" />
          </span>
        )}
      </div>
    </div>
  );
}
