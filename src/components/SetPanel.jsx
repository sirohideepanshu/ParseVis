function SetBlock({ title, sets }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
      <p className="text-xs uppercase tracking-[0.2em] text-white/55">{title}</p>
      <div className="mt-3 space-y-2 text-sm">
        {[...sets.entries()].map(([symbol, values]) => (
          <p key={symbol} className="font-mono text-white/85">
            {symbol}: {"{"}
            {[...values].join(", ")}
            {"}"}
          </p>
        ))}
      </div>
    </div>
  );
}

function SetPanel({ firstSets, followSets }) {
  return (
    <div className="panel p-6">
      <p className="badge bg-amber-500/15 text-amber-400">Grammar Analysis</p>
      <h2 className="mt-3 font-display text-3xl">FIRST / FOLLOW Sets</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <SetBlock title="FIRST" sets={firstSets} />
        <SetBlock title="FOLLOW" sets={followSets} />
      </div>
    </div>
  );
}

export default SetPanel;

