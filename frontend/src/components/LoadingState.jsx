export const LoadingState = ({ label = 'Loading data...' }) => {
  return (
    <div
      className="flex flex-col items-center justify-center gap-3 rounded-xl border border-cinema-border/70 bg-cinema-surface/60 px-6 py-14 text-center"
      role="progressbar"
      aria-label={label}
      aria-busy="true"
    >
      <div
        className="h-9 w-9 animate-spin rounded-full border-3 border-cinema-border border-t-cinema-primary"
        aria-hidden="true"
      />
      <p className="text-sm font-medium text-cinema-muted">{label}</p>
    </div>
  );
};
