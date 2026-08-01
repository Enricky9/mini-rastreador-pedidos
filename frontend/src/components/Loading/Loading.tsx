export function Loading({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="loading" aria-live="polite">
      {label}
    </div>
  );
}
