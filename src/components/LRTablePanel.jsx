function formatAction(action, productions) {
  if (action.type === "shift") {
    return `s${action.to}`;
  }
  if (action.type === "reduce") {
    const production = productions[action.productionId];
    const rhs = production.rhs.length ? production.rhs.join(" ") : "ε";
    return `r(${production.lhs} -> ${rhs})`;
  }
  return "acc";
}

function LRTablePanel({ parser }) {
  const terminals = parser.terminals;
  const nonTerminals = parser.nonTerminals;

  return (
    <div className="panel p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="badge bg-mint-500/15 text-mint-400">{parser.parserType} Table</p>
          <h2 className="mt-3 font-display text-3xl">ACTION / GOTO</h2>
        </div>
        {parser.conflicts.length ? (
          <span className="rounded-full bg-coral-500/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-coral-400">
            {parser.conflicts.length} conflict{parser.conflicts.length > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="rounded-full bg-mint-500/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-mint-400">
            No Conflict
          </span>
        )}
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-white/55">
              <th className="px-3 py-2 font-medium">State</th>
              {terminals.map((terminal) => (
                <th key={`action-${terminal}`} className="px-3 py-2 font-medium">
                  {terminal}
                </th>
              ))}
              {nonTerminals.map((nonTerminal) => (
                <th key={`goto-${nonTerminal}`} className="px-3 py-2 font-medium">
                  {nonTerminal}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {parser.states.map((state) => (
              <tr key={state.index} className="border-b border-white/5">
                <td className="px-3 py-2 font-semibold text-white">I{state.index}</td>
                {terminals.map((terminal) => {
                  const actions = parser.actionTable.get(state.index)?.get(terminal) || [];
                  const hasConflict = actions.length > 1;
                  return (
                    <td
                      key={`action-${state.index}-${terminal}`}
                      className={`px-3 py-2 font-mono ${
                        hasConflict ? "text-coral-300" : "text-white/80"
                      }`}
                    >
                      {actions.length
                        ? actions.map((action) => formatAction(action, parser.productions)).join(" / ")
                        : "-"}
                    </td>
                  );
                })}
                {nonTerminals.map((nonTerminal) => {
                  const target = parser.gotoTable.get(state.index)?.get(nonTerminal);
                  return (
                    <td
                      key={`goto-${state.index}-${nonTerminal}`}
                      className="px-3 py-2 font-mono text-white/80"
                    >
                      {target === undefined ? "-" : target}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {parser.conflicts.length ? (
        <div className="mt-4 rounded-2xl border border-coral-500/20 bg-coral-500/10 p-3 text-sm text-coral-300">
          {parser.conflicts.map((conflict, idx) => (
            <p key={`${conflict.state}-${conflict.symbol}-${idx}`}>
              State {conflict.state}, symbol "{conflict.symbol}": {conflict.kind} (
              {conflict.actions.join(", ")})
            </p>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default LRTablePanel;
