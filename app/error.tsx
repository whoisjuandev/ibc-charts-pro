"use client";

export default function GlobalError({reset}: {error: Error & {digest?: string}; reset: () => void}) {
  return (
    <main className="error-screen">
      <section className="error-panel" aria-labelledby="error-title">
        <p className="eyebrow">Local Chart Studio</p>
        <h1 id="error-title">The chart workspace could not load.</h1>
        <p>Check the local data folder and try the workspace again.</p>
        <button type="button" className="native-action" onClick={reset}>Try again</button>
      </section>
    </main>
  );
}
