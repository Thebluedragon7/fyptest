export function VerifiedBadge({ verified }: { verified: boolean }) {
  return verified ? (
    <span className="badge badge-success">Verified</span>
  ) : (
    <span className="badge badge-secondary">Pending</span>
  );
}
