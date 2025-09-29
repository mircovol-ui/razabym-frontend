// src/components/EmptyState.jsx
export default function EmptyState({ title="Nessun dato", subtitle="Nulla da mostrare", action=null }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center border rounded-xl">
      <div className="text-xl font-semibold">{title}</div>
      <div className="text-gray-500 mt-1">{subtitle}</div>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
