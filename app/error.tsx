"use client";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const digest = error instanceof Error && "digest" in error ? String(error.digest) : null;
  return (
    <div role="alert">
      <h1>Something went wrong</h1>
      {digest && <p>Reference: {digest}</p>}
      <button type="button" onClick={() => retry()}>Try again</button>
    </div>
  );
}
