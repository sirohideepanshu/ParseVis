export const EPSILON = "ε";
export const END_MARKER = "$";

const NON_TERMINAL_PATTERN = /^[A-Z][A-Za-z0-9']*$/;
const PRODUCTION_ARROW_PATTERN = /\s*(?:->|→|⇒|⟶|⟹|⟾|➝|➜|➞|⟼|⥤)\s*/g;
const PRIME_PATTERN = /[’‘`′‵]/g;
const EPSILON_PATTERN = /[ϵ𝜀𝛆ℇ]/g;
const ALTERNATIVE_BAR_PATTERN = /[｜¦]/g;

export function isNonTerminal(symbol) {
  return NON_TERMINAL_PATTERN.test(symbol);
}

function normalizeGrammarNotation(source) {
  return source
    .normalize("NFKC")
    .replace(PRIME_PATTERN, "'")
    .replace(EPSILON_PATTERN, EPSILON)
    .replace(ALTERNATIVE_BAR_PATTERN, "|")
    .replace(PRODUCTION_ARROW_PATTERN, " -> ");
}

function tokenizeRhs(rhs) {
  const trimmed = rhs.trim();
  if (!trimmed) {
    return [];
  }

  if (trimmed.includes(" ")) {
    return trimmed.split(/\s+/).filter(Boolean);
  }

  const tokens = [];
  const regex = /([A-Z][A-Za-z0-9']*|[a-z][A-Za-z0-9_]*|ε|->|\|\||[()+\-*/=,;:]|.)/g;
  for (const match of trimmed.matchAll(regex)) {
    const token = match[1];
    if (token && token !== " ") {
      tokens.push(token);
    }
  }
  return tokens.filter((token) => token !== "->");
}

export function parseGrammar(source) {
  const normalizedSource = normalizeGrammarNotation(source);

  const lines = normalizedSource
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !line.startsWith("#"));

  if (!lines.length) {
    throw new Error("Grammar is empty.");
  }

  const productions = new Map();
  const nonTerminals = new Set();
  const terminals = new Set();

  for (const line of lines) {
    const parts = line.split(/\s*->\s*/);
    if (parts.length < 2) {
      throw new Error(`Invalid production format: "${line}"`);
    }

    const [lhsRaw, ...rhsParts] = parts;
    const rhsRaw = rhsParts.join("->");

    const lhs = lhsRaw.trim();
    if (!isNonTerminal(lhs)) {
      throw new Error(`Invalid non-terminal "${lhs}". Use uppercase symbols like E, T, E'.`);
    }

    nonTerminals.add(lhs);
    if (!productions.has(lhs)) {
      productions.set(lhs, []);
    }

    const alternatives = rhsRaw.split("|").map((part) => part.trim());
    for (const alt of alternatives) {
      const symbols = tokenizeRhs(alt);
      const rhs = symbols.length ? symbols : [EPSILON];
      productions.get(lhs).push(rhs);
    }
  }

  for (const [lhs, rhsList] of productions.entries()) {
    for (const rhs of rhsList) {
      for (const symbol of rhs) {
        if (symbol === EPSILON) {
          continue;
        }
        if (isNonTerminal(symbol)) {
          if (!nonTerminals.has(symbol)) {
            throw new Error(
              `Unknown non-terminal "${symbol}" in production of ${lhs}. Define it first.`
            );
          }
        } else {
          terminals.add(symbol);
        }
      }
    }
  }

  const startSymbol = lines[0].split(/\s*->\s*/)[0].trim();

  return {
    startSymbol,
    productions,
    nonTerminals,
    terminals
  };
}

export function firstOfSequence(sequence, firstSets, grammar) {
  const result = new Set();
  if (!sequence.length) {
    result.add(EPSILON);
    return result;
  }

  let nullable = true;
  for (const symbol of sequence) {
    const firstSet = grammar.nonTerminals.has(symbol)
      ? firstSets.get(symbol)
      : new Set([symbol]);
    for (const token of firstSet) {
      if (token !== EPSILON) {
        result.add(token);
      }
    }
    if (!firstSet.has(EPSILON)) {
      nullable = false;
      break;
    }
  }

  if (nullable) {
    result.add(EPSILON);
  }

  return result;
}

export function computeFirstSets(grammar) {
  const firstSets = new Map();

  for (const nonTerminal of grammar.nonTerminals) {
    firstSets.set(nonTerminal, new Set());
  }

  let changed = true;
  while (changed) {
    changed = false;
    for (const [lhs, rhsList] of grammar.productions.entries()) {
      const firstLhs = firstSets.get(lhs);
      for (const rhs of rhsList) {
        if (rhs.length === 1 && rhs[0] === EPSILON) {
          if (!firstLhs.has(EPSILON)) {
            firstLhs.add(EPSILON);
            changed = true;
          }
          continue;
        }

        const firstSeq = firstOfSequence(rhs, firstSets, grammar);
        for (const token of firstSeq) {
          if (!firstLhs.has(token)) {
            firstLhs.add(token);
            changed = true;
          }
        }
      }
    }
  }

  return firstSets;
}

export function computeFollowSets(grammar, firstSets) {
  const followSets = new Map();
  for (const nonTerminal of grammar.nonTerminals) {
    followSets.set(nonTerminal, new Set());
  }
  followSets.get(grammar.startSymbol).add(END_MARKER);

  let changed = true;
  while (changed) {
    changed = false;

    for (const [lhs, rhsList] of grammar.productions.entries()) {
      for (const rhs of rhsList) {
        for (let i = 0; i < rhs.length; i += 1) {
          const current = rhs[i];
          if (!grammar.nonTerminals.has(current)) {
            continue;
          }

          const beta = rhs.slice(i + 1);
          const firstBeta = firstOfSequence(beta, firstSets, grammar);
          const followCurrent = followSets.get(current);

          for (const token of firstBeta) {
            if (token !== EPSILON && !followCurrent.has(token)) {
              followCurrent.add(token);
              changed = true;
            }
          }

          if (!beta.length || firstBeta.has(EPSILON)) {
            for (const token of followSets.get(lhs)) {
              if (!followCurrent.has(token)) {
                followCurrent.add(token);
                changed = true;
              }
            }
          }
        }
      }
    }
  }

  return followSets;
}
