function PlaceholderPanel({ mode, message }) {
  return (
    <div className="panel p-8">
      <p className="badge bg-amber-500/15 text-amber-400">{mode}</p>
      <h2 className="mt-3 font-display text-4xl">Module Scaffold Ready</h2>
      <p className="mt-3 max-w-3xl text-sm leading-7 text-white/70">{message}</p>
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-white/70">
        Next step: add item-set construction, ACTION/GOTO table generation, and shift/reduce trace
        animation for {mode}.
      </div>
    </div>
  );
}

export default PlaceholderPanel;

