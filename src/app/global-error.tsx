"use client";

import { useEffect } from "react";

export default function GlobalErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body>
        <main
          style={{
            minHeight: "100vh",
            display: "grid",
            placeContent: "center",
            gap: "16px",
            padding: "24px",
            background: "#f6f8f7",
            color: "#15201b",
            fontFamily: "Arial, sans-serif",
          }}
        >
          <h1 style={{ margin: 0 }}>Something went wrong.</h1>
          <p style={{ margin: 0 }}>
            The app could not load. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              width: "fit-content",
              border: 0,
              borderRadius: "9px",
              padding: "11px 16px",
              background: "#18794e",
              color: "#fff",
              fontWeight: 700,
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
