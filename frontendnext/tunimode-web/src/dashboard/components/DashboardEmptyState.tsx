export default function DashboardEmptyState({ message }: { message: string }) {
  return (
    <div className="p-6 text-center text-neutral-600 bg-neutral-50 border border-neutral-200 rounded-xl">
      {message}
    </div>
  );
}
