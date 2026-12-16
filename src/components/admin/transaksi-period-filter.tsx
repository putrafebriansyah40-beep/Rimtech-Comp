"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarRange, ChevronLeft, ChevronRight } from "lucide-react";
import { buildTransaksiUrl } from "@/lib/utils";

export interface WeekOption {
  value: number;
  label: string;
}

interface TransaksiPeriodFilterProps {
  selectedWeek: number | null;
  customFrom: string | null;
  customTo: string | null;
  activeType: string;
  options: WeekOption[];
}

export function TransaksiPeriodFilter({
  selectedWeek,
  customFrom,
  customTo,
  activeType,
  options,
}: TransaksiPeriodFilterProps) {
  const router = useRouter();
  const [fromDate, setFromDate] = useState(customFrom ?? "");
  const [toDate, setToDate] = useState(customTo ?? "");

  const maxWeek = options.length > 0 ? options[options.length - 1].value : 0;
  const isCustomActive = Boolean(customFrom && customTo);
  const olderWeek = selectedWeek === null ? 0 : selectedWeek < maxWeek ? selectedWeek + 1 : null;
  const newerWeek = selectedWeek !== null && selectedWeek > 0 ? selectedWeek - 1 : null;

  function handleCustomSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!fromDate && !toDate) return;
    const rawStart = fromDate || toDate;
    const rawEnd = toDate || fromDate;
    const [from, to] = rawStart <= rawEnd ? [rawStart, rawEnd] : [rawEnd, rawStart];
    router.push(buildTransaksiUrl({ type: activeType, from, to }));
  }

  return (
    <div className="flex flex-wrap items-center gap-3 min-w-0 max-w-full">
      <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <CalendarRange className="w-4 h-4 text-sky-600" />
          <span>Periode:</span>
        </span>

        <Link
          href={buildTransaksiUrl({ type: activeType })}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
            selectedWeek === null && !isCustomActive
              ? "bg-slate-900 text-white"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Semua Waktu
        </Link>

        <div className="flex items-center gap-1 min-w-0 max-w-full">
          {olderWeek !== null ? (
            <Link
              href={buildTransaksiUrl({ type: activeType, week: olderWeek })}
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
              router.push(
                buildTransaksiUrl({
                  type: activeType,
                  week: val === "all" ? null : Number(val),
                }),
              );
            }}
            className={`min-w-0 max-w-full flex-1 sm:w-auto px-3 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 ${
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
              href={buildTransaksiUrl({ type: activeType, week: newerWeek })}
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

      {/* Custom Calendar Date Range Picker */}
      <form onSubmit={handleCustomSubmit} className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-semibold text-slate-500">Kalender:</span>
        <input
          type="date"
          aria-label="Tanggal mulai"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            isCustomActive
              ? "border-sky-500 bg-sky-50 text-sky-900"
              : "border-slate-200 bg-white text-slate-700"
          }`}
        />
        <span className="text-xs text-slate-400">s/d</span>
        <input
          type="date"
          aria-label="Tanggal akhir"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          className={`px-2.5 py-1.5 rounded-lg border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-sky-500 ${
            isCustomActive
              ? "border-sky-500 bg-sky-50 text-sky-900"
              : "border-slate-200 bg-white text-slate-700"
          }`}
        />
        <button
          type="submit"
          disabled={!fromDate && !toDate}
          className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Terapkan
        </button>
      </form>
    </div>
  );
}
