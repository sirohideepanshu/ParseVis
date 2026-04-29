function GrammarEditor({ grammarText, inputText, onGrammarChange, onInputChange }) {
  return (
    <div className="panel p-6">
      <p className="badge bg-mint-500/15 text-mint-400">Grammar Input</p>
      <h2 className="mt-3 font-display text-3xl">Define CFG</h2>
      <p className="mt-2 text-sm text-white/70">
        Use <code>-&gt;</code> or <code>→</code> for production, <code>|</code> for alternatives,
        and <code>ε</code> for epsilon. Prefer space-separated symbols.
      </p>
      <textarea
        className="input mt-5 min-h-52 resize-y font-mono text-sm"
        value={grammarText}
        onChange={(event) => onGrammarChange(event.target.value)}
      />
      <label className="mt-4 block">
        <span className="mb-2 block text-sm text-white/70">Input string</span>
        <input
          className="input font-mono text-sm"
          value={inputText}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="id + id * id"
        />
      </label>
    </div>
  );
}

export default GrammarEditor;
