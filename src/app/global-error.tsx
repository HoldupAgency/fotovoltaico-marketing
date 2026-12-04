"use client";

/**
 * Global error boundary. Rendered when a root-level server error breaks the
 * main layout, so we provide our own minimal <html>/<body> shell. The
 * `robots` meta keeps broken URLs out of Google's index.
 */
export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="it">
      <head>
        <title>Something went wrong — Fotovoltaico Marketing</title>
        <meta name="robots" content="noindex, nofollow" />
      </head>
      <body
        style={{
          margin: 0,
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0b0b0c",
          color: "#f5f5f5",
          fontFamily: "system-ui, -apple-system, sans-serif",
          textAlign: "center",
          padding: "24px",
        }}
      >
        <main style={{ maxWidth: "480px" }}>
          <p
            style={{
              fontSize: "12px",
              letterSpacing: "3px",
              textTransform: "uppercase",
              opacity: 0.5,
              marginBottom: "12px",
            }}
          >
            Error
          </p>
          <h1 style={{ fontSize: "36px", fontWeight: 500, lineHeight: 1.1, margin: 0 }}>
            Something went wrong.
          </h1>
          <p style={{ fontSize: "16px", opacity: 0.7, marginTop: "16px" }}>
            An unexpected error has occurred. Please try again or come back later.
          </p>
          <button
            type="button"
            onClick={() => reset()}
            style={{
              marginTop: "28px",
              padding: "12px 24px",
              fontSize: "14px",
              color: "#0b0b0c",
              backgroundColor: "#f5f5f5",
              border: "none",
              borderRadius: "9999px",
              cursor: "pointer",
            }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
