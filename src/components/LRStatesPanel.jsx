function LRStatesPanel({ parser }) {
  return (
    <div className="panel p-6">
      <p className="badge bg-amber-500/15 text-amber-400">{parser.parserType} Automaton</p>
      <h2 className="mt-3 font-display text-3xl">Canonical Item Sets</h2>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {parser.states.map((state) => (
          <div key={state.index} className="rounded-2xl border border-white/10 bg-white/5 p-4">
            <p className="text-xs uppercase tracking-[0.2em] text-white/55">State I{state.index}</p>
            <ul className="mt-3 space-y-1 text-sm">
              {state.items.map((item) => (
                <li key={item} className="font-mono text-white/85">
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-4 border-t border-white/10 pt-3">
              <p className="text-xs uppercase tracking-[0.2em] text-white/55">Transitions</p>
              {state.transitions.length ? (
                <ul className="mt-2 space-y-1 text-sm">
                  {state.transitions.map((transition) => (
                    <li
                      key={`${state.index}-${transition.symbol}-${transition.target}`}
                      className="font-mono text-white/75"
                    >
                      {transition.symbol} → I{transition.target}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-white/50">No outgoing transitions</p>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default LRStatesPanel;
