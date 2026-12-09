export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="d-flex align-items-center gap-2 text-gray-600 py-4">
      <span className="spinner-border spinner-border-sm" role="status" />
      <span>{label}</span>
    </div>
  );
}
