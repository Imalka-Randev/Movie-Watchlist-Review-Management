export const StatCard = ({ label, value, helperText, icon: Icon, accent = 'default' }) => {
  const accentStyles = {
    default: 'text-cinema-text bg-cinema-bg/60',
    primary: 'text-cinema-primary bg-cinema-primary/15',
    rating: 'text-cinema-rating bg-cinema-rating/15',
    emerald: 'text-emerald-400 bg-emerald-500/15',
    sky: 'text-sky-400 bg-sky-500/15',
  };

  return (
    <div className="rounded-xl border border-cinema-border/70 bg-cinema-surface p-5 shadow-sm transition hover:border-cinema-border">
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-cinema-muted">{label}</p>
        {Icon && (
          <span
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              accentStyles[accent] || accentStyles.default
            }`}
            aria-hidden="true"
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-cinema-text">{value}</p>
      {helperText && <p className="mt-1 text-xs text-cinema-muted">{helperText}</p>}
    </div>
  );
};
