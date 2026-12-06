"use client";

import React from "react";
import { FileDown } from "lucide-react";
import { toast } from "sonner";
import { buildFinancialReportPdf, type FinancialReportInput } from "@/lib/pdf-report";

interface ExportTransaksiPdfButtonProps {
  report: FinancialReportInput;
  fileName: string;
}

export function ExportTransaksiPdfButton({ report, fileName }: ExportTransaksiPdfButtonProps) {
  function handleDownloadPdf() {
    try {
      const pdfBytes = buildFinancialReportPdf(report);
      const copy = new Uint8Array(pdfBytes.byteLength);
      copy.set(pdfBytes);
      const blob = new Blob([copy.buffer], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`Laporan PDF (${fileName}) berhasil diunduh.`);
    } catch {
      toast.error("Gagal membuat file PDF laporan keuangan.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleDownloadPdf}
      className="btn btn-primary btn-sm"
    >
      <FileDown className="w-3.5 h-3.5" />
      <span>Convert ke PDF</span>
    </button>
  );
}
