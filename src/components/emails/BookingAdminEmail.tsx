import React from "react";

interface BookingAdminEmailProps {
  name: string;
  email: string;
  phone?: string;
  callType: string;
  date: string;
  startTime: string;
  endTime: string;
  meetLink: string;
  message?: string;
}

export default function BookingAdminEmail({
  name,
  email,
  phone,
  callType,
  date,
  startTime,
  endTime,
  meetLink,
  message,
}: BookingAdminEmailProps) {
  const formattedDate = new Date(date).toLocaleDateString("it-IT", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div
      style={{
        fontFamily: "Arial, sans-serif",
        maxWidth: "600px",
        margin: "0 auto",
        backgroundColor: "#141416",
        borderRadius: "12px",
        overflow: "hidden",
        boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
        padding: "0px",
        textAlign: "center",
        color: "#ededed",
      }}
    >
      {/* Preview text */}
      <div style={{ display: "none", fontSize: "0", lineHeight: "0", maxHeight: "0", overflow: "hidden" }}>
        Nuova prenotazione {callType} da {name}
      </div>

      {/* Accent strip */}
      <div style={{ width: "100%", height: "7px", backgroundColor: "#2e2fe3", borderTopLeftRadius: "12px", borderTopRightRadius: "12px" }} />

      {/* Header */}
      <div style={{ width: "100%", backgroundColor: "#141416", padding: "40px 20px 30px 20px", textAlign: "center", boxSizing: "border-box" }}>
        <h1 style={{ color: "#ededed", fontSize: "28px", fontWeight: "normal", margin: "0 0 10px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center", width: "100%" }}>
          <span style={{ fontWeight: "normal" }}>Richiesta da </span>
          <span style={{ fontWeight: "bold" }}>{name}</span>
        </h1>
        <p style={{ color: "#ededed", fontSize: "14px", lineHeight: "1.6", margin: "0 auto", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center", width: "100%", maxWidth: "390px" }}>
          <span style={{ opacity: "0.6" }}>Un cliente ha richiesto un appuntamento per </span>
          <strong style={{ opacity: "1", color: "#ededed" }}>{callType}</strong>
        </p>
      </div>

      {/* Details card */}
      <div style={{ width: "100%", backgroundColor: "#141416", padding: "20px", textAlign: "center", boxSizing: "border-box" }}>
        <div style={{ width: "100%", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "16px", backgroundColor: "transparent", margin: "0 auto", boxSizing: "border-box", padding: "20px" }}>
          <h2 style={{ color: "#ededed", fontSize: "18px", fontWeight: "500", margin: "0 0 20px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            Dettagli richiesta:
          </h2>

          {/* Name */}
          <DetailRow value={name} />
          {/* Email */}
          <DetailRow value={email} />
          {/* Phone */}
          {phone && <DetailRow value={phone} />}
          {/* Call type */}
          <DetailRow value={callType} />
          {/* Date */}
          <DetailRow value={formattedDate} />
          {/* Time */}
          <DetailRow value={`${startTime} – ${endTime}`} />
          {/* Meet link */}
          {meetLink && (
            <div style={{ width: "100%", minHeight: "53px", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "12px", backgroundColor: "rgba(217, 217, 217, 0.05)", margin: "10px 0", boxSizing: "border-box", padding: "15px", lineHeight: "20px" }}>
              <a href={meetLink} style={{ color: "#2e2fe3", fontSize: "14px", fontWeight: "500", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left", textDecoration: "none", display: "block" }}>
                {meetLink}
              </a>
            </div>
          )}
          {/* Message */}
          {message && <DetailRow value={message} />}
        </div>

        {/* Action buttons */}
        <div style={{ width: "100%", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "16px", backgroundColor: "transparent", margin: "20px auto 0 auto", boxSizing: "border-box", padding: "20px", textAlign: "center" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "15px" }}>
            <tbody>
              <tr>
                <td style={{ width: "50%", padding: "0 5px 0 0" }}>
                  <a href={`mailto:${email}`} style={{ display: "block", backgroundColor: "transparent", color: "#ededed", padding: "12px 20px", textDecoration: "none", borderRadius: "12px", fontWeight: "normal", fontSize: "14px", textAlign: "center", border: "1px solid #ededed", textTransform: "uppercase" as const }}>
                    CONTATTA
                  </a>
                </td>
                <td style={{ width: "50%", padding: "0 0 0 5px" }}>
                  <a href={meetLink} style={{ display: "block", backgroundColor: "transparent", color: "#ededed", padding: "12px 20px", textDecoration: "none", borderRadius: "12px", fontWeight: "normal", fontSize: "14px", textAlign: "center", border: "1px solid #ededed", textTransform: "uppercase" as const }}>
                    JOIN MEET
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div style={{ width: "100%", backgroundColor: "#141416", padding: "80px 20px 10px 20px", textAlign: "center", boxSizing: "border-box" }}>
          <p style={{ color: "rgba(237, 237, 237, 0.60)", fontSize: "14px", fontWeight: "normal", margin: "0 0 4px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            Sistema di notifica automatica
          </p>
          <p style={{ color: "#ededed", fontSize: "14px", fontWeight: "normal", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            © {new Date().getFullYear()} Fotovoltaico Marketing
          </p>
        </div>
      </div>
    </div>
  );
}

function DetailRow({ value }: { value: string }) {
  return (
    <div style={{ width: "100%", minHeight: "53px", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "12px", backgroundColor: "rgba(217, 217, 217, 0.05)", margin: "10px 0", boxSizing: "border-box", padding: "15px", lineHeight: "20px" }}>
      <h3 style={{ color: "#ededed", fontSize: "14px", fontWeight: "500", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left" }}>
        {value}
      </h3>
    </div>
  );
}
