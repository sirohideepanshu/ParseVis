import { END_MARKER } from "../lib/grammar";

function TablePanel({ grammar, table, conflicts }) {
  const terminals = [...grammar.terminals, END_MARKER];

  return (
    <div className="panel p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="badge bg-mint-500/15 text-mint-400">LL(1) Table</p>
          <h2 className="mt-3 font-display text-3xl">Parsing Table</h2>
        </div>
        {conflicts.length ? (
          <span className="rounded-full bg-coral-500/15 px-3 py-1 text-xs uppercase tracking-[0.2em] text-coral-400">
            Conflict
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
              <th className="px-3 py-2 font-medium">NT / T</th>
              {terminals.map((terminal) => (
                <th key={terminal} className="px-3 py-2 font-medium">
                  {terminal}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[...grammar.nonTerminals].map((nonTerminal) => (
              <tr key={nonTerminal} className="border-b border-white/5">
                <td className="px-3 py-2 font-semibold text-white">{nonTerminal}</td>
                {terminals.map((terminal) => {
                  const production = table.get(nonTerminal)?.get(terminal);
                  return (
                    <td key={`${nonTerminal}-${terminal}`} className="px-3 py-2 font-mono text-white/80">
                      {production ? `${nonTerminal} -> ${production.join(" ")}` : "-"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {conflicts.length ? (
        <p className="mt-3 text-sm text-coral-400">
          Grammar is not LL(1). Resolve left recursion/factoring or conflicts for deterministic parsing.
        </p>
      ) : null}
    </div>
  );
}

export default TablePanel;

