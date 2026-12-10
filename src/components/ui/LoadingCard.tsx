/**
 * Consistent loading placeholder shown while a page fetches data.
 */
export function LoadingCard({ label }: { label: string }) {
  return (
    <div className="bg-white rounded-xl border p-8 text-center text-sm text-gray-500">
      Loading {label}...
    </div>
  );
}
