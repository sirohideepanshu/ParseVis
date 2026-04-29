const parserModes = ["LL(1)", "LR(0)", "SLR(1)", "LALR(1)", "CLR(1)"];

function ParserModeTabs({ mode, onChange }) {
  return (
    <div className="panel p-3">
      <div className="flex flex-wrap gap-2">
        {parserModes.map((item) => (
          <button
            type="button"
            key={item}
            onClick={() => onChange(item)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              mode === item
                ? "bg-mint-500 text-base-950"
                : "bg-white/5 text-white/70 hover:bg-white/10"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ParserModeTabs;

