"use client";

export default function ErrorPage({reset}: {reset: () => void}) {
  return <section className="wrap section">
    <h1>Não foi possível carregar esta página</h1>
    <button type="button" className="button button-primary" onClick={reset}>Tentar novamente</button>
  </section>;
}
