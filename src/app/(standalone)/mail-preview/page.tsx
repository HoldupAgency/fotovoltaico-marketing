"use client";

import { useState } from "react";
import BookingAdminEmail from "@/components/emails/BookingAdminEmail";
import BookingClientEmail from "@/components/emails/BookingClientEmail";

const SAMPLE_DATA = {
  name: "Marco Rossi",
  email: "marco.rossi@example.com",
  phone: "+39 333 123 4567",
  callType: "Consulenza",
  date: "2026-03-15",
  startTime: "10:00",
  endTime: "10:30",
  meetLink: "https://meet.google.com/abc-defg-hij",
  message: "Vorrei discutere di una strategia di marketing per il lancio del nostro nuovo prodotto.",
};

type EmailView = "admin" | "client";

export default function MailPreviewPage() {
  const [view, setView] = useState<EmailView>("client");

  return (
    <div style={{ minHeight: "100vh", background: "#1a1a1a", padding: "40px 20px" }}>
      {/* Toolbar */}
      <div
        style={{
          maxWidth: "640px",
          margin: "0 auto 30px",
          display: "flex",
          gap: "12px",
          justifyContent: "center",
          flexWrap: "wrap",
        }}
      >
        <TabButton active={view === "client"} onClick={() => setView("client")} label="Client Email" />
        <TabButton active={view === "admin"} onClick={() => setView("admin")} label="Admin Email" />
      </div>

      {/* Label */}
      <p
        style={{
          textAlign: "center",
          color: "rgba(255,255,255,0.4)",
          fontFamily: "monospace",
          fontSize: "13px",
          marginBottom: "20px",
        }}
      >
        {view === "client" ? "BookingClientEmail" : "BookingAdminEmail"} — Preview
      </p>

      {/* Email render */}
      <div style={{ maxWidth: "640px", margin: "0 auto" }}>
        {view === "client" ? (
          <BookingClientEmail {...SAMPLE_DATA} />
        ) : (
          <BookingAdminEmail {...SAMPLE_DATA} />
        )}
      </div>

      {/* Responsive breakpoints */}
      <div
        style={{
          maxWidth: "640px",
          margin: "40px auto 0",
          borderTop: "1px solid rgba(255,255,255,0.1)",
          paddingTop: "20px",
          textAlign: "center",
          color: "rgba(255,255,255,0.3)",
          fontFamily: "monospace",
          fontSize: "12px",
        }}
      >
        Ridimensiona il browser per testare i vari breakpoint.
        <br />
        Questa pagina non è indicizzata (noindex).
      </div>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 24px",
        borderRadius: "8px",
        border: "1px solid rgba(255,255,255,0.15)",
        background: active ? "#2e2fe3" : "rgba(255,255,255,0.05)",
        color: active ? "#fff" : "rgba(255,255,255,0.6)",
        fontFamily: "monospace",
        fontSize: "14px",
        cursor: "pointer",
        transition: "all 0.2s",
      }}
    >
      {label}
    </button>
  );
}
