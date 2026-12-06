export interface FinancialReportRow {
  invoiceNumber: string;
  paymentTypeLabel: string;
  bookingCode: string;
  customerName: string;
  paymentMethod: string;
  amountText: string;
  timeText: string;
}

export interface FinancialReportInput {
  storeName: string;
  storeAddress: string;
  periodLabel: string;
  typeFilterLabel: string;
  printedAtText: string;
  totalOmzetText: string;
  totalDpText: string;
  totalPelunasanText: string;
  filteredTotalText: string;
  rows: FinancialReportRow[];
}

function sanitizePdfText(input: string, maxLen?: number): string {
  const clean = input
    .replace(/\u00a0/g, " ")
    .replace(/[–—]/g, "-")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[^\x20-\x7e]/g, "")
    .trim();
  if (maxLen && clean.length > maxLen) {
    return `${clean.slice(0, Math.max(1, maxLen - 3))}...`;
  }
  return clean;
}

function pdfStringLiteral(input: string, maxLen?: number): string {
  const safe = sanitizePdfText(input, maxLen)
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
  return `(${safe})`;
}

type FontKey = "F1" | "F2" | "F3";

function drawText(
  ops: string[],
  x: number,
  y: number,
  text: string,
  opts: { font?: FontKey; size?: number; color?: string; maxLen?: number } = {},
) {
  const font = opts.font ?? "F1";
  const size = opts.size ?? 9;
  const color = opts.color ?? "0.059 0.090 0.165";
  ops.push(
    `BT /${font} ${size} Tf ${color} rg 1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm ${pdfStringLiteral(text, opts.maxLen)} Tj ET`,
  );
}

function drawRect(
  ops: string[],
  x: number,
  y: number,
  w: number,
  h: number,
  fill?: string,
  stroke?: string,
) {
  if (fill && stroke) {
    ops.push(`${fill} rg ${stroke} RG 0.6 w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re B`);
  } else if (fill) {
    ops.push(`${fill} rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  } else if (stroke) {
    ops.push(`${stroke} RG 0.6 w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  }
}

function drawLine(ops: string[], x1: number, y1: number, x2: number, y2: number, stroke = "0.886 0.910 0.941") {
  ops.push(`${stroke} RG 0.6 w ${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
}

function renderTableHeader(ops: string[], yTop: number) {
  drawRect(ops, 36, yTop - 22, 523, 22, "0.945 0.961 0.976", "0.800 0.835 0.882");
  const textY = yTop - 14;
  const headColor = "0.278 0.333 0.412";
  drawText(ops, 42, textY, "NO. INVOICE", { font: "F2", size: 7.5, color: headColor });
  drawText(ops, 134, textY, "TIPE", { font: "F2", size: 7.5, color: headColor });
  drawText(ops, 224, textY, "BOOKING & PELANGGAN", { font: "F2", size: 7.5, color: headColor });
  drawText(ops, 344, textY, "METODE", { font: "F2", size: 7.5, color: headColor });
  drawText(ops, 396, textY, "NOMINAL", { font: "F2", size: 7.5, color: headColor });
  drawText(ops, 474, textY, "WAKTU (WIB)", { font: "F2", size: 7.5, color: headColor });
}

/**
 * Menghasilkan dokumen PDF 1.4 multi-halaman ukuran A4 berisi ringkasan kas dan tabel transaksi.
 * Menggunakan Type1 Helvetica/Courier bawaan PDF tanpa dependensi eksternal.
 */
export function buildFinancialReportPdf(report: FinancialReportInput): Uint8Array {
  const PAGE_W = 595.28;
  const PAGE_H = 841.89;
  const ROW_H = 26;
  const FOOTER_Y = 30;
  const MIN_ROW_Y = 82;

  const pageStreams: string[] = [];
  let rowIndex = 0;
  let pageNum = 0;

  while (rowIndex < report.rows.length || pageNum === 0) {
    pageNum++;
    const ops: string[] = [];
    let yCursor = PAGE_H - 36;

    if (pageNum === 1) {
      // Dark header band matching RimTech Comp slate theme
      drawRect(ops, 36, yCursor - 68, 523, 68, "0.059 0.090 0.165");
      drawText(ops, 50, yCursor - 24, `${report.storeName} - Rekapitulasi Keuangan`, {
        font: "F2",
        size: 14,
        color: "1 1 1",
        maxLen: 58,
      });
      drawText(ops, 50, yCursor - 40, report.storeAddress, {
        font: "F1",
        size: 7.5,
        color: "0.796 0.835 0.882",
        maxLen: 92,
      });
      drawText(
        ops,
        50,
        yCursor - 55,
        `Periode: ${report.periodLabel}  |  Filter: ${report.typeFilterLabel}  |  Dicetak: ${report.printedAtText}`,
        { font: "F1", size: 8, color: "0.220 0.741 0.973", maxLen: 95 },
      );
      yCursor -= 82;

      // 3 KPI Summary Boxes
      const boxW = 169;
      const boxGap = 8;
      const kpis = [
        { label: "TOTAL OMZET KAS MASUK", value: report.totalOmzetText, color: "0.059 0.090 0.165" },
        { label: "TOTAL UANG MUKA (DP QRIS)", value: report.totalDpText, color: "0.008 0.518 0.780" },
        { label: "TOTAL PELUNASAN OFFLINE", value: report.totalPelunasanText, color: "0.020 0.588 0.412" },
      ];
      for (let i = 0; i < kpis.length; i++) {
        const bx = 36 + i * (boxW + boxGap);
        drawRect(ops, bx, yCursor - 46, boxW, 46, "1 1 1", "0.886 0.910 0.941");
        drawText(ops, bx + 10, yCursor - 16, kpis[i].label, {
          font: "F2",
          size: 7,
          color: "0.392 0.455 0.545",
        });
        drawText(ops, bx + 10, yCursor - 34, kpis[i].value, {
          font: "F3",
          size: 12,
          color: kpis[i].color,
          maxLen: 22,
        });
      }
      yCursor -= 60;
    } else {
      drawText(ops, 36, yCursor - 12, `${report.storeName} - Lanjutan Rekapitulasi Keuangan`, {
        font: "F2",
        size: 10,
        color: "0.059 0.090 0.165",
      });
      drawText(ops, 420, yCursor - 12, `Periode: ${report.periodLabel}`, {
        font: "F1",
        size: 8,
        color: "0.392 0.455 0.545",
        maxLen: 28,
      });
      yCursor -= 24;
    }

    renderTableHeader(ops, yCursor);
    yCursor -= 22;

    if (report.rows.length === 0) {
      drawRect(ops, 36, yCursor - 36, 523, 36, "1 1 1", "0.886 0.910 0.941");
      drawText(ops, 175, yCursor - 22, "Tidak ada transaksi terverifikasi pada periode ini.", {
        font: "F1",
        size: 9,
        color: "0.580 0.639 0.722",
      });
      yCursor -= 36;
    } else {
      while (rowIndex < report.rows.length && yCursor - ROW_H >= MIN_ROW_Y) {
        const r = report.rows[rowIndex];
        const fill = rowIndex % 2 === 1 ? "0.973 0.980 0.988" : "1 1 1";
        drawRect(ops, 36, yCursor - ROW_H, 523, ROW_H, fill, "0.886 0.910 0.941");

        const line1Y = yCursor - 11;
        const line2Y = yCursor - 21;

        drawText(ops, 42, yCursor - 16, r.invoiceNumber, { font: "F3", size: 8, maxLen: 18 });
        drawText(ops, 134, yCursor - 16, r.paymentTypeLabel, { font: "F1", size: 8, maxLen: 18 });
        drawText(ops, 224, line1Y, r.bookingCode, { font: "F3", size: 8, maxLen: 20 });
        drawText(ops, 224, line2Y, r.customerName, {
          font: "F1",
          size: 7.5,
          color: "0.392 0.455 0.545",
          maxLen: 24,
        });
        drawText(ops, 344, yCursor - 16, r.paymentMethod, { font: "F2", size: 8, maxLen: 10 });
        drawText(ops, 396, yCursor - 16, r.amountText, { font: "F3", size: 8.5, maxLen: 15 });
        drawText(ops, 474, yCursor - 16, r.timeText, {
          font: "F1",
          size: 7.5,
          color: "0.278 0.333 0.412",
          maxLen: 20,
        });

        yCursor -= ROW_H;
        rowIndex++;
      }
    }

    if (rowIndex >= report.rows.length) {
      const summaryY = yCursor - 28;
      drawRect(ops, 36, summaryY, 523, 24, "0.945 0.961 0.976", "0.800 0.835 0.882");
      drawText(ops, 44, summaryY + 8, `Jumlah Transaksi Ditampilkan: ${report.rows.length} transaksi`, {
        font: "F2",
        size: 8.5,
        color: "0.059 0.090 0.165",
      });
      drawText(ops, 348, summaryY + 8, `Total Tersaring: ${report.filteredTotalText}`, {
        font: "F3",
        size: 9,
        color: "0.008 0.518 0.780",
        maxLen: 34,
      });
    }

    pageStreams.push(ops.join("\n"));
  }

  // Assemble PDF objects with exact byte offsets
  const totalPages = pageStreams.length;
  const finalizedStreams = pageStreams.map((stream, i) => {
    const footerOps: string[] = [];
    drawLine(footerOps, 36, FOOTER_Y + 14, PAGE_W - 36, FOOTER_Y + 14);
    drawText(footerOps, 36, FOOTER_Y, `${report.storeName} - Laporan Keuangan Resmi`, {
      font: "F1",
      size: 7.5,
      color: "0.580 0.639 0.722",
    });
    drawText(footerOps, PAGE_W - 96, FOOTER_Y, `Halaman ${i + 1} dari ${totalPages}`, {
      font: "F1",
      size: 7.5,
      color: "0.580 0.639 0.722",
    });
    return `${stream}\n${footerOps.join("\n")}`;
  });

  // Object IDs:
  // 1: Catalog, 2: Pages, 3: F1 Helvetica, 4: F2 Helvetica-Bold, 5: F3 Courier-Bold
  // Pages + Content pairs starting at 6: Page i = 6 + 2*i, Content i = 7 + 2*i
  const objects: string[] = [];
  const pageIds = finalizedStreams.map((_, i) => `${6 + i * 2} 0 R`).join(" ");

  objects.push(`1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n`);
  objects.push(`2 0 obj\n<< /Type /Pages /Kids [${pageIds}] /Count ${totalPages} >>\nendobj\n`);
  objects.push(`3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n`);
  objects.push(`4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`);
  objects.push(`5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier-Bold /Encoding /WinAnsiEncoding >>\nendobj\n`);

  const enc = new TextEncoder();
  for (let i = 0; i < finalizedStreams.length; i++) {
    const pageId = 6 + i * 2;
    const contentId = pageId + 1;
    const content = finalizedStreams[i];
    const byteLen = enc.encode(content).length;
    objects.push(
      `${pageId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> /Contents ${contentId} 0 R >>\nendobj\n`,
    );
    objects.push(`${contentId} 0 obj\n<< /Length ${byteLen} >>\nstream\n${content}\nendstream\nendobj\n`);
  }

  const header = "%PDF-1.4\n";
  const parts: Uint8Array[] = [enc.encode(header)];
  const offsets: number[] = [0];
  let cursor = parts[0].length;

  for (const obj of objects) {
    offsets.push(cursor);
    const bytes = enc.encode(obj);
    parts.push(bytes);
    cursor += bytes.length;
  }

  const xrefStart = cursor;
  const xrefLines = [`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`];
  for (let i = 1; i <= objects.length; i++) {
    xrefLines.push(`${String(offsets[i]).padStart(10, "0")} 00000 n \n`);
  }
  xrefLines.push(
    `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`,
  );
  parts.push(enc.encode(xrefLines.join("")));

  const totalBytes = parts.reduce((sum, p) => sum + p.length, 0);
  const out = new Uint8Array(totalBytes);
  let pos = 0;
  for (const p of parts) {
    out.set(p, pos);
    pos += p.length;
  }
  return out;
}
