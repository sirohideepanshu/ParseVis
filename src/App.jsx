import { useMemo, useState } from "react";
import GrammarEditor from "./components/GrammarEditor";
import LRStatesPanel from "./components/LRStatesPanel";
import LRTablePanel from "./components/LRTablePanel";
import ParserModeTabs from "./components/ParserModeTabs";
import SetPanel from "./components/SetPanel";
import SimulationPanel from "./components/SimulationPanel";
import TablePanel from "./components/TablePanel";
import { defaultGrammar, defaultInput } from "./data/defaultGrammar";
import { parseGrammar } from "./lib/grammar";
import { buildLL1Table, simulateLL1Parsing } from "./lib/ll1";
import { buildLRParser, simulateLRParsing } from "./lib/lr";

function App() {
  const [mode, setMode] = useState("LL(1)");
  const [grammarText, setGrammarText] = useState(defaultGrammar);
  const [inputText, setInputText] = useState(defaultInput);

  const analysis = useMemo(() => {
    try {
      const grammar = parseGrammar(grammarText);
      if (mode === "LL(1)") {
        const ll1 = buildLL1Table(grammar);
        const simulation = simulateLL1Parsing({
          grammar,
          table: ll1.table,
          input: inputText
        });
        return {
          ok: true,
          grammar,
          ...ll1,
          simulation
        };
      }

      const lr = buildLRParser(grammar, mode);
      const simulation = simulateLRParsing({
        grammar,
        parser: lr,
        input: inputText
      });
      return {
        ok: true,
        grammar,
        lr,
        simulation
      };
    } catch (error) {
      return {
        ok: false,
        error: error.message
      };
    }
  }, [grammarText, inputText, mode]);

  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
      <header className="mb-6 panel p-6">
        <p className="badge bg-mint-500/15 text-mint-400">Compiler Project · Complete</p>
        <h1 className="mt-3 font-display text-5xl text-white">ParseVis</h1>
        <p className="mt-3 max-w-4xl text-sm leading-7 text-white/72">
          Interactive parser visualizer for LL(1), LR(0), SLR(1), LALR(1), and CLR(1). This
          build ships end-to-end table generation and parser trace simulation for every mode.
        </p>
      </header>

      <div className="space-y-6">
        <ParserModeTabs mode={mode} onChange={setMode} />
        <GrammarEditor
          grammarText={grammarText}
          inputText={inputText}
          onGrammarChange={setGrammarText}
          onInputChange={setInputText}
        />

        {!analysis.ok ? (
          <div className="panel p-6 text-coral-400">
            <p className="font-semibold">Grammar Error</p>
            <p className="mt-2 text-sm">{analysis.error}</p>
          </div>
        ) : (
          <>
            {mode === "LL(1)" ? (
              <>
                <SetPanel firstSets={analysis.firstSets} followSets={analysis.followSets} />
                <TablePanel
                  grammar={analysis.grammar}
                  table={analysis.table}
                  conflicts={analysis.conflicts}
                />
              </>
            ) : (
              <>
                <SetPanel firstSets={analysis.lr.firstSets} followSets={analysis.lr.followSets} />
                <LRStatesPanel parser={analysis.lr} />
                <LRTablePanel parser={analysis.lr} />
              </>
            )}
            <SimulationPanel simulation={analysis.simulation} />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
