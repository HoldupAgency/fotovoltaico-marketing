import React from "react";

interface BookingClientEmailProps {
  name: string;
  email: string;
  callType: string;
  date: string;
  startTime: string;
  endTime: string;
  meetLink: string;
}

export default function BookingClientEmail({
  name,
  callType,
  date,
  startTime,
  endTime,
  meetLink,
}: BookingClientEmailProps) {
  const d = new Date(date);
  const weekday = d.toLocaleDateString("it-IT", { weekday: "short" });
  const day = d.getDate();
  const month = d.toLocaleDateString("it-IT", { month: "short" });
  const shortDate = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)} ${day} ${month.charAt(0).toUpperCase()}${month.slice(1)}`;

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
        La tua {callType} è confermata! Ti aspettiamo il {shortDate} alle {startTime}.
      </div>

      {/* Accent strip */}
      <div style={{ width: "100%", height: "7px", backgroundColor: "#2e2fe3", borderTopLeftRadius: "12px", borderTopRightRadius: "12px" }} />

      {/* Header */}
      <div style={{ width: "100%", backgroundColor: "#141416", padding: "40px 20px 30px 20px", textAlign: "center", boxSizing: "border-box" }}>
        <h1 style={{ color: "#ededed", fontSize: "28px", fontWeight: "normal", margin: "0 0 10px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center", width: "100%" }}>
          <span style={{ fontWeight: "normal" }}>Ciao </span>
          <span style={{ fontWeight: "bold" }}>{name}</span>
        </h1>
        <p style={{ color: "#ededed", opacity: "0.6", fontSize: "14px", lineHeight: "1.6", margin: "0 auto", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center", maxWidth: "390px", padding: "0 20px" }}>
          Grazie per aver scelto Fotovoltaico Marketing!<br />
          La tua prenotazione è confermata.
        </p>
      </div>

      {/* Booking details card */}
      <div style={{ width: "100%", backgroundColor: "#141416", padding: "20px", textAlign: "center", boxSizing: "border-box" }}>
        <div style={{ width: "100%", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "16px", backgroundColor: "transparent", margin: "0 auto", boxSizing: "border-box", padding: "20px" }}>
          <h2 style={{ color: "#ededed", fontSize: "18px", fontWeight: "500", margin: "0 0 20px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            Dettagli prenotazione:
          </h2>

          {/* Call type — full width */}
          <InfoRow value={callType} />

          {/* Date + Time row */}
          <table width="100%" cellPadding="0" cellSpacing="0" style={{ marginTop: "10px" }}>
            <tbody>
              <tr>
                <td width="50%" style={{ width: "50%", verticalAlign: "top", paddingRight: "5px" }}>
                  <div style={{ width: "100%", height: "53px", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "12px", backgroundColor: "rgba(217, 217, 217, 0.05)", boxSizing: "border-box", padding: "15px", lineHeight: "20px" }}>
                    <h3 style={{ color: "#ededed", fontSize: "14px", fontWeight: "500", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left" }}>
                      {shortDate}
                    </h3>
                  </div>
                </td>
                <td width="50%" style={{ width: "50%", verticalAlign: "top", paddingLeft: "5px" }}>
                  <div style={{ width: "100%", height: "53px", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "12px", backgroundColor: "rgba(217, 217, 217, 0.05)", boxSizing: "border-box", padding: "15px", lineHeight: "20px" }}>
                    <h3 style={{ color: "#ededed", fontSize: "14px", fontWeight: "500", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left" }}>
                      {startTime} – {endTime}
                    </h3>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Meet link card */}
        {meetLink && (
          <div style={{ width: "100%", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "16px", backgroundColor: "transparent", margin: "20px auto 0 auto", boxSizing: "border-box", padding: "20px", textAlign: "center" }}>
            <a
              href={meetLink}
              style={{
                display: "block",
                backgroundColor: "#2e2fe3",
                color: "#ffffff",
                padding: "15px 30px",
                textDecoration: "none",
                borderRadius: "12px",
                fontWeight: "normal",
                fontSize: "16px",
                textAlign: "center",
                width: "100%",
                boxSizing: "border-box",
              }}
            >
              <span style={{ fontWeight: "normal" }}>Unisciti alla </span>
              <span style={{ fontWeight: "bold" }}>Google Meet</span>
            </a>
          </div>
        )}

        {/* Next steps */}
        <div style={{ width: "100%", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "16px", backgroundColor: "transparent", margin: "20px auto 0 auto", boxSizing: "border-box", padding: "20px" }}>
          <h2 style={{ color: "#ededed", fontSize: "18px", fontWeight: "500", margin: "0 0 20px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            I prossimi passi!
          </h2>

          <h3 style={{ color: "#ededed", fontSize: "14px", fontWeight: "500", margin: "0 0 15px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left" }}>
            <span style={{ opacity: "1" }}>Durante la call</span>{" "}
            <span style={{ opacity: "0.6" }}>parleremo di:</span>
          </h3>

          <div style={{ textAlign: "left" }}>
            <BulletItem text="Analizzare in dettaglio il tuo progetto" />
            <BulletItem text="Definire la strategia migliore" />
            <BulletItem text="Prepararti un piano d'azione personalizzato" />
            <BulletItem text="Pianificare i tempi di realizzazione" />
          </div>
        </div>

        {/* Footer */}
        <div style={{ width: "100%", backgroundColor: "#141416", padding: "80px 20px 10px 20px", textAlign: "center", boxSizing: "border-box" }}>
          <p style={{ color: "rgba(237, 237, 237, 0.60)", fontSize: "14px", fontWeight: "normal", margin: "0 0 4px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            Hai domande? Siamo qui per te!
          </p>
          <p style={{ color: "#ededed", fontSize: "14px", fontWeight: "normal", margin: "0 0 4px 0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            <a href="https://fotovoltaicomarketing.it" style={{ color: "#ededed", textDecoration: "underline" }}>
              fotovoltaicomarketing.it
            </a>
          </p>
          <p style={{ color: "#ededed", fontSize: "14px", fontWeight: "normal", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "center" }}>
            © {new Date().getFullYear()} Fotovoltaico Marketing
          </p>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ value }: { value: string }) {
  return (
    <div style={{ width: "100%", height: "53px", border: "1px solid rgba(237, 237, 237, 0.20)", borderRadius: "12px", backgroundColor: "rgba(217, 217, 217, 0.05)", margin: "10px 0", boxSizing: "border-box", padding: "15px", lineHeight: "20px" }}>
      <h3 style={{ color: "#ededed", fontSize: "14px", fontWeight: "500", margin: "0", fontFamily: "Arial, Helvetica, sans-serif", textAlign: "left" }}>
        {value}
      </h3>
    </div>
  );
}

function BulletItem({ text }: { text: string }) {
  return (
    <div style={{ marginBottom: "8px", overflow: "hidden" }}>
      <span style={{ color: "#ededed", marginRight: "8px", fontSize: "16px", float: "left" as const }}>•</span>
      <span style={{ color: "#ededed", fontSize: "14px", lineHeight: "1.6", fontFamily: "Arial, Helvetica, sans-serif" }}>
        {text}
      </span>
    </div>
  );
}
