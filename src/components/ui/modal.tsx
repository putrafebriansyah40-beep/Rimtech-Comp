"use client";

import React from "react";
import { createPortal } from "react-dom";

/**
 * Portal modal overlay terpusat.
 * Dirender ke document.body agar terbebas dari pewarisan CSS tabel (white-space: nowrap,
 * text-align: right) maupun container overflow-hidden / stacking context.
 */
export function Modal({
  children,
  maxWidth = "26rem",
  onBackdropClick,
}: {
  children: React.ReactNode;
  maxWidth?: string;
  onBackdropClick?: () => void;
}) {
  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      onClick={onBackdropClick}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        WebkitBackdropFilter: "blur(4px)",
        whiteSpace: "normal",
        textAlign: "left",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "1.25rem",
          maxWidth,
          width: "100%",
          padding: "1.5rem",
          boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          border: "1px solid #e2e8f0",
          display: "flex",
          flexDirection: "column",
          gap: "1rem",
          boxSizing: "border-box",
          whiteSpace: "normal",
          textAlign: "left",
        }}
      >
        {children}
      </div>
    </div>,
    document.body,
  );
}
