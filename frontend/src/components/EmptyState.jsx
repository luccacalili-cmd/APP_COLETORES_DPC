export default function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-zinc-100 flex items-center justify-center mb-4">
          <Icon className="w-5 h-5 text-zinc-400" />
        </div>
      )}
      <h3 className="text-sm font-medium text-zinc-900">{title}</h3>
      {description && <p className="text-xs text-zinc-400 mt-1 max-w-xs">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}