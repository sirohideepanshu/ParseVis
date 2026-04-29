import { useMemo, useState } from "react";

function ParseTreeNode({ node }) {
  return (
    <li className="parse-tree-item">
      <span
        className={`parse-tree-label ${node.matched ? "parse-tree-label-matched" : "parse-tree-label-pending"}`}
      >
        {node.symbol}
      </span>
      {node.children?.length ? (
        <ul>
          {node.children.map((child, idx) => (
            <ParseTreeNode key={`${child.symbol}-${idx}`} node={child} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function SimulationPanel({ simulation }) {
  const [stepIndex, setStepIndex] = useState(0);
  const current = simulation.steps[Math.min(stepIndex, simulation.steps.length - 1)];

  const statusLabel = useMemo(() => {
    if (simulation.accepted) {
      return "Accepted";
    }
    if (simulation.errorMessage) {
      return "Rejected";
    }
    return "In Progress";
  }, [simulation.accepted, simulation.errorMessage]);

  return (
    <div className="panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="badge bg-amber-500/15 text-amber-400">Parser Simulation</p>
          <h2 className="mt-3 font-display text-3xl">Step-by-step Execution</h2>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs uppercase tracking-[0.2em] ${
            statusLabel === "Accepted"
              ? "bg-mint-500/15 text-mint-400"
              : statusLabel === "Rejected"
                ? "bg-coral-500/15 text-coral-400"
                : "bg-white/10 text-white/70"
          }`}
        >
          {statusLabel}
        </span>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="rounded-full bg-white/10 px-3 py-1 text-xs"
              onClick={() => setStepIndex(0)}
            >
              Reset
            </button>
            <button
              type="button"
              className="rounded-full bg-white/10 px-3 py-1 text-xs"
              onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
            >
              Prev
            </button>
            <button
              type="button"
              className="rounded-full bg-white/10 px-3 py-1 text-xs"
              onClick={() =>
                setStepIndex((prev) => Math.min(simulation.steps.length - 1, prev + 1))
              }
            >
              Next
            </button>
            <button
              type="button"
              className="rounded-full bg-mint-500 px-3 py-1 text-xs font-semibold text-base-950"
              onClick={() => setStepIndex(simulation.steps.length - 1)}
            >
              Run All
            </button>
            <span className="ml-auto text-xs text-white/60">
              Step {stepIndex + 1}/{simulation.steps.length}
            </span>
          </div>
          <div className="mt-3 grid gap-2 text-sm">
            <p className="font-mono text-white/85">Stack: {current?.stack.join(" ")}</p>
            <p className="font-mono text-white/85">Input: {current?.input.join(" ")}</p>
            <p className="text-white/75">Action: {current?.action}</p>
          </div>
          {simulation.errorMessage ? (
            <p className="mt-3 text-sm text-coral-400">Error: {simulation.errorMessage}</p>
          ) : null}
          <div className="mt-4 max-h-52 overflow-auto rounded-xl border border-white/10 bg-base-900/40 p-2">
            <table className="w-full text-left text-xs">
              <thead className="text-white/55">
                <tr>
                  <th className="px-2 py-1">#</th>
                  <th className="px-2 py-1">Stack</th>
                  <th className="px-2 py-1">Input</th>
                  <th className="px-2 py-1">Action</th>
                </tr>
              </thead>
              <tbody>
                {simulation.steps.map((step, idx) => (
                  <tr
                    key={idx}
                    className={`${idx === stepIndex ? "bg-mint-500/10" : ""} border-t border-white/5`}
                  >
                    <td className="px-2 py-1">{idx + 1}</td>
                    <td className="px-2 py-1 font-mono">{step.stack.join(" ")}</td>
                    <td className="px-2 py-1 font-mono">{step.input.join(" ")}</td>
                    <td className="px-2 py-1">{step.action}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/55">Parse Tree</p>
          <div className="parse-tree-shell">
            <ul className="parse-tree">
              <ParseTreeNode node={simulation.parseTree} />
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SimulationPanel;
