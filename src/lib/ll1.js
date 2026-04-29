import {
  END_MARKER,
  EPSILON,
  computeFirstSets,
  computeFollowSets,
  firstOfSequence
} from "./grammar";

export function buildLL1Table(grammar) {
  const firstSets = computeFirstSets(grammar);
  const followSets = computeFollowSets(grammar, firstSets);
  const table = new Map();
  const conflicts = [];

  for (const nonTerminal of grammar.nonTerminals) {
    table.set(nonTerminal, new Map());
  }

  for (const [lhs, rhsList] of grammar.productions.entries()) {
    for (const rhs of rhsList) {
      const firstSeq = firstOfSequence(rhs, firstSets, grammar);

      for (const terminal of firstSeq) {
        if (terminal === EPSILON) {
          continue;
        }
        const row = table.get(lhs);
        if (row.has(terminal) && row.get(terminal).join(" ") !== rhs.join(" ")) {
          conflicts.push({ nonTerminal: lhs, terminal, existing: row.get(terminal), next: rhs });
        } else {
          row.set(terminal, rhs);
        }
      }

      if (firstSeq.has(EPSILON)) {
        for (const terminal of followSets.get(lhs)) {
          const row = table.get(lhs);
          if (row.has(terminal) && row.get(terminal).join(" ") !== rhs.join(" ")) {
            conflicts.push({
              nonTerminal: lhs,
              terminal,
              existing: row.get(terminal),
              next: rhs
            });
          } else {
            row.set(terminal, rhs);
          }
        }
      }
    }
  }

  return {
    firstSets,
    followSets,
    table,
    conflicts
  };
}

function tokenizeInput(input, grammar) {
  const trimmed = input.trim();
  if (!trimmed) {
    return [];
  }
  if (/\s/.test(trimmed)) {
    return trimmed.split(/\s+/).filter(Boolean);
  }

  const orderedTerminals = [...grammar.terminals].sort((a, b) => b.length - a.length);
  const tokens = [];
  let cursor = 0;

  while (cursor < trimmed.length) {
    if (/\s/.test(trimmed[cursor])) {
      cursor += 1;
      continue;
    }

    const matched = orderedTerminals.find((terminal) => trimmed.startsWith(terminal, cursor));
    if (matched) {
      tokens.push(matched);
      cursor += matched.length;
      continue;
    }

    tokens.push(trimmed[cursor]);
    cursor += 1;
  }

  return tokens;
}

export function simulateLL1Parsing({ grammar, table, input }) {
  const tokens = [...tokenizeInput(input, grammar), END_MARKER];
  const stack = [END_MARKER, grammar.startSymbol];
  const root = { symbol: grammar.startSymbol, children: [], matched: false };
  const nodeStack = [null, root];
  const steps = [];
  let cursor = 0;
  let accepted = false;
  let errorMessage = "";

  const pushStep = (action) => {
    steps.push({
      stack: [...stack],
      input: tokens.slice(cursor),
      action
    });
  };

  pushStep("Initialize parser");

  while (stack.length) {
    const top = stack[stack.length - 1];
    const current = tokens[cursor];
    const topNode = nodeStack[nodeStack.length - 1];

    if (top === END_MARKER && current === END_MARKER) {
      accepted = true;
      pushStep("Accept");
      break;
    }

    if (!grammar.nonTerminals.has(top) || top === END_MARKER) {
      if (top === current) {
        stack.pop();
        nodeStack.pop();
        if (topNode) {
          topNode.matched = true;
        }
        cursor += 1;
        pushStep(`Match terminal "${current}"`);
      } else {
        errorMessage = `Expected "${top}" but found "${current}".`;
        pushStep(`Error: ${errorMessage}`);
        break;
      }
      continue;
    }

    const production = table.get(top)?.get(current);
    if (!production) {
      errorMessage = `No table entry for [${top}, ${current}].`;
      pushStep(`Error: ${errorMessage}`);
      break;
    }

    stack.pop();
    nodeStack.pop();

    if (production.length === 1 && production[0] === EPSILON) {
      if (topNode) {
        topNode.children = [{ symbol: EPSILON, children: [], matched: true }];
      }
      pushStep(`Apply ${top} -> ${EPSILON}`);
      continue;
    }

    const children = production.map((symbol) => ({
      symbol,
      children: [],
      matched: false
    }));
    if (topNode) {
      topNode.children = children;
    }

    for (let i = production.length - 1; i >= 0; i -= 1) {
      stack.push(production[i]);
      nodeStack.push(children[i]);
    }
    pushStep(`Apply ${top} -> ${production.join(" ")}`);
  }

  return {
    tokens,
    steps,
    accepted,
    errorMessage,
    parseTree: root
  };
}
