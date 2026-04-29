import { END_MARKER, EPSILON, computeFirstSets, computeFollowSets } from "./grammar";

function makeAugmentedStartSymbol(grammar) {
  let symbol = `${grammar.startSymbol}'`;
  while (grammar.nonTerminals.has(symbol)) {
    symbol += "'";
  }
  return symbol;
}

function normalizeGrammar(grammar) {
  const augmentedStart = makeAugmentedStartSymbol(grammar);
  const productions = [{ id: 0, lhs: augmentedStart, rhs: [grammar.startSymbol] }];
  const byLhs = new Map([[augmentedStart, [0]]]);

  let nextId = 1;
  for (const [lhs, rhsList] of grammar.productions.entries()) {
    if (!byLhs.has(lhs)) {
      byLhs.set(lhs, []);
    }
    for (const rhsRaw of rhsList) {
      const rhs = rhsRaw.length === 1 && rhsRaw[0] === EPSILON ? [] : [...rhsRaw];
      productions.push({ id: nextId, lhs, rhs });
      byLhs.get(lhs).push(nextId);
      nextId += 1;
    }
  }

  return {
    augmentedStart,
    productions,
    byLhs,
    nonTerminals: new Set([...grammar.nonTerminals, augmentedStart]),
    terminals: [...grammar.terminals, END_MARKER],
    originalNonTerminals: [...grammar.nonTerminals]
  };
}

function lr0ItemKey(item) {
  return `${item.productionId}@${item.dot}`;
}

function lr1ItemKey(item) {
  return `${item.productionId}@${item.dot}@${item.lookahead}`;
}

function stateKey(items) {
  return [...items.keys()].sort().join("|");
}

function firstForLookaheadSequence(sequence, firstSets, grammar) {
  const result = new Set();
  if (!sequence.length) {
    result.add(EPSILON);
    return result;
  }

  let nullable = true;
  for (const symbol of sequence) {
    if (symbol === END_MARKER) {
      result.add(END_MARKER);
      nullable = false;
      break;
    }

    if (grammar.nonTerminals.has(symbol)) {
      const firstSet = firstSets.get(symbol) || new Set();
      for (const token of firstSet) {
        if (token !== EPSILON) {
          result.add(token);
        }
      }
      if (!firstSet.has(EPSILON)) {
        nullable = false;
        break;
      }
    } else {
      result.add(symbol);
      nullable = false;
      break;
    }
  }

  if (nullable) {
    result.add(EPSILON);
  }

  return result;
}

function closureLR0(seedItems, context) {
  const closure = new Map();
  const queue = [];

  const addItem = (item) => {
    const key = lr0ItemKey(item);
    if (!closure.has(key)) {
      closure.set(key, item);
      queue.push(item);
    }
  };

  seedItems.forEach(addItem);

  while (queue.length) {
    const item = queue.pop();
    const production = context.productions[item.productionId];
    const nextSymbol = production.rhs[item.dot];

    if (nextSymbol && context.nonTerminals.has(nextSymbol)) {
      const productionIds = context.byLhs.get(nextSymbol) || [];
      for (const productionId of productionIds) {
        addItem({ productionId, dot: 0 });
      }
    }
  }

  return closure;
}

function gotoLR0(items, symbol, context) {
  const moved = [];
  for (const item of items.values()) {
    const production = context.productions[item.productionId];
    if (production.rhs[item.dot] === symbol) {
      moved.push({ productionId: item.productionId, dot: item.dot + 1 });
    }
  }
  if (!moved.length) {
    return null;
  }
  return closureLR0(moved, context);
}

function closureLR1(seedItems, context, firstSets, grammar) {
  const closure = new Map();
  const queue = [];

  const addItem = (item) => {
    const key = lr1ItemKey(item);
    if (!closure.has(key)) {
      closure.set(key, item);
      queue.push(item);
    }
  };

  seedItems.forEach(addItem);

  while (queue.length) {
    const item = queue.pop();
    const production = context.productions[item.productionId];
    const nextSymbol = production.rhs[item.dot];

    if (!nextSymbol || !context.nonTerminals.has(nextSymbol)) {
      continue;
    }

    const beta = production.rhs.slice(item.dot + 1);
    const lookaheadCandidates = firstForLookaheadSequence(
      [...beta, item.lookahead],
      firstSets,
      grammar
    );
    const productionIds = context.byLhs.get(nextSymbol) || [];

    for (const lookahead of lookaheadCandidates) {
      if (lookahead === EPSILON) {
        continue;
      }
      for (const productionId of productionIds) {
        addItem({ productionId, dot: 0, lookahead });
      }
    }
  }

  return closure;
}

function gotoLR1(items, symbol, context, firstSets, grammar) {
  const moved = [];
  for (const item of items.values()) {
    const production = context.productions[item.productionId];
    if (production.rhs[item.dot] === symbol) {
      moved.push({
        productionId: item.productionId,
        dot: item.dot + 1,
        lookahead: item.lookahead
      });
    }
  }
  if (!moved.length) {
    return null;
  }
  return closureLR1(moved, context, firstSets, grammar);
}

function nextSymbols(items, context) {
  const symbols = new Set();
  for (const item of items.values()) {
    const production = context.productions[item.productionId];
    const symbol = production.rhs[item.dot];
    if (symbol !== undefined) {
      symbols.add(symbol);
    }
  }
  return [...symbols];
}

function buildCanonicalLR0(context) {
  const start = closureLR0([{ productionId: 0, dot: 0 }], context);
  const states = [start];
  const transitions = new Map([[0, new Map()]]);
  const indices = new Map([[stateKey(start), 0]]);
  const queue = [0];

  while (queue.length) {
    const stateIndex = queue.shift();
    const current = states[stateIndex];

    for (const symbol of nextSymbols(current, context)) {
      const target = gotoLR0(current, symbol, context);
      if (!target) {
        continue;
      }

      const key = stateKey(target);
      let targetIndex = indices.get(key);

      if (targetIndex === undefined) {
        targetIndex = states.length;
        states.push(target);
        indices.set(key, targetIndex);
        transitions.set(targetIndex, new Map());
        queue.push(targetIndex);
      }

      transitions.get(stateIndex).set(symbol, targetIndex);
    }
  }

  return { states, transitions };
}

function buildCanonicalLR1(context, firstSets, grammar) {
  const start = closureLR1(
    [{ productionId: 0, dot: 0, lookahead: END_MARKER }],
    context,
    firstSets,
    grammar
  );
  const states = [start];
  const transitions = new Map([[0, new Map()]]);
  const indices = new Map([[stateKey(start), 0]]);
  const queue = [0];

  while (queue.length) {
    const stateIndex = queue.shift();
    const current = states[stateIndex];

    for (const symbol of nextSymbols(current, context)) {
      const target = gotoLR1(current, symbol, context, firstSets, grammar);
      if (!target) {
        continue;
      }

      const key = stateKey(target);
      let targetIndex = indices.get(key);

      if (targetIndex === undefined) {
        targetIndex = states.length;
        states.push(target);
        indices.set(key, targetIndex);
        transitions.set(targetIndex, new Map());
        queue.push(targetIndex);
      }

      transitions.get(stateIndex).set(symbol, targetIndex);
    }
  }

  return { states, transitions };
}

function coreKey(state) {
  return [...state.values()]
    .map((item) => `${item.productionId}@${item.dot}`)
    .sort()
    .join("|");
}

function mergeLALRStates(canonicalLR1) {
  const mergedStates = [];
  const mergedTransitions = new Map();
  const coreToIndex = new Map();
  const oldToMerged = new Map();
  const transitionConflicts = [];

  canonicalLR1.states.forEach((state, oldIndex) => {
    const key = coreKey(state);
    let mergedIndex = coreToIndex.get(key);

    if (mergedIndex === undefined) {
      mergedIndex = mergedStates.length;
      mergedStates.push(new Map());
      coreToIndex.set(key, mergedIndex);
      mergedTransitions.set(mergedIndex, new Map());
    }

    oldToMerged.set(oldIndex, mergedIndex);
    const destination = mergedStates[mergedIndex];
    for (const item of state.values()) {
      const keyWithLookahead = lr1ItemKey(item);
      if (!destination.has(keyWithLookahead)) {
        destination.set(keyWithLookahead, item);
      }
    }
  });

  for (const [oldFrom, row] of canonicalLR1.transitions.entries()) {
    const mergedFrom = oldToMerged.get(oldFrom);
    const mergedRow = mergedTransitions.get(mergedFrom);

    for (const [symbol, oldTo] of row.entries()) {
      const mergedTo = oldToMerged.get(oldTo);
      const existing = mergedRow.get(symbol);

      if (existing === undefined) {
        mergedRow.set(symbol, mergedTo);
      } else if (existing !== mergedTo) {
        transitionConflicts.push({
          state: mergedFrom,
          symbol,
          kind: "transition conflict",
          actions: [`goto ${existing}`, `goto ${mergedTo}`]
        });
      }
    }
  }

  return {
    states: mergedStates,
    transitions: mergedTransitions,
    transitionConflicts
  };
}

function actionKey(action) {
  if (action.type === "shift") {
    return `s${action.to}`;
  }
  if (action.type === "reduce") {
    return `r${action.productionId}`;
  }
  return "acc";
}

function formatProduction(production) {
  if (!production.rhs.length) {
    return `${production.lhs} -> ${EPSILON}`;
  }
  return `${production.lhs} -> ${production.rhs.join(" ")}`;
}

function formatAction(action, productions) {
  if (action.type === "shift") {
    return `s${action.to}`;
  }
  if (action.type === "reduce") {
    const production = productions[action.productionId];
    return `r(${formatProduction(production)})`;
  }
  return "acc";
}

function addAction(actionTable, state, symbol, action) {
  if (!actionTable.has(state)) {
    actionTable.set(state, new Map());
  }
  const row = actionTable.get(state);
  if (!row.has(symbol)) {
    row.set(symbol, [action]);
    return;
  }

  const actions = row.get(symbol);
  if (!actions.some((existing) => actionKey(existing) === actionKey(action))) {
    actions.push(action);
  }
}

function buildConflictList(actionTable, productions) {
  const conflicts = [];

  for (const [state, row] of actionTable.entries()) {
    for (const [symbol, actions] of row.entries()) {
      if (actions.length < 2) {
        continue;
      }

      const shiftCount = actions.filter((action) => action.type === "shift").length;
      const reduceCount = actions.filter((action) => action.type === "reduce").length;

      let kind = "multiple action conflict";
      if (shiftCount && reduceCount) {
        kind = "shift/reduce conflict";
      } else if (reduceCount > 1) {
        kind = "reduce/reduce conflict";
      }

      conflicts.push({
        state,
        symbol,
        kind,
        actions: actions.map((action) => formatAction(action, productions))
      });
    }
  }

  return conflicts;
}

function buildTablesFromLR0(canonical, context, mode, followSets) {
  const actionTable = new Map();
  const gotoTable = new Map();
  const terminalsSet = new Set(context.terminals);

  canonical.states.forEach((state, stateIndex) => {
    actionTable.set(stateIndex, new Map());
    gotoTable.set(stateIndex, new Map());

    const rowTransitions = canonical.transitions.get(stateIndex) || new Map();
    for (const [symbol, target] of rowTransitions.entries()) {
      if (terminalsSet.has(symbol)) {
        addAction(actionTable, stateIndex, symbol, { type: "shift", to: target });
      } else if (context.originalNonTerminals.includes(symbol)) {
        gotoTable.get(stateIndex).set(symbol, target);
      }
    }

    for (const item of state.values()) {
      const production = context.productions[item.productionId];
      if (item.dot !== production.rhs.length) {
        continue;
      }

      if (production.lhs === context.augmentedStart) {
        addAction(actionTable, stateIndex, END_MARKER, { type: "accept" });
        continue;
      }

      const reduceSymbols =
        mode === "LR(0)"
          ? context.terminals
          : [...(followSets.get(production.lhs) || new Set())];

      for (const symbol of reduceSymbols) {
        addAction(actionTable, stateIndex, symbol, {
          type: "reduce",
          productionId: item.productionId
        });
      }
    }
  });

  return {
    actionTable,
    gotoTable,
    conflicts: buildConflictList(actionTable, context.productions)
  };
}

function buildTablesFromLR1(canonical, context) {
  const actionTable = new Map();
  const gotoTable = new Map();
  const terminalsSet = new Set(context.terminals);

  canonical.states.forEach((state, stateIndex) => {
    actionTable.set(stateIndex, new Map());
    gotoTable.set(stateIndex, new Map());

    const rowTransitions = canonical.transitions.get(stateIndex) || new Map();
    for (const [symbol, target] of rowTransitions.entries()) {
      if (terminalsSet.has(symbol)) {
        addAction(actionTable, stateIndex, symbol, { type: "shift", to: target });
      } else if (context.originalNonTerminals.includes(symbol)) {
        gotoTable.get(stateIndex).set(symbol, target);
      }
    }

    for (const item of state.values()) {
      const production = context.productions[item.productionId];
      if (item.dot !== production.rhs.length) {
        continue;
      }

      if (production.lhs === context.augmentedStart && item.lookahead === END_MARKER) {
        addAction(actionTable, stateIndex, END_MARKER, { type: "accept" });
        continue;
      }

      addAction(actionTable, stateIndex, item.lookahead, {
        type: "reduce",
        productionId: item.productionId
      });
    }
  });

  return {
    actionTable,
    gotoTable,
    conflicts: buildConflictList(actionTable, context.productions)
  };
}

function formatLRItem(item, context, includeLookahead) {
  const production = context.productions[item.productionId];
  const rhs = [...production.rhs];
  rhs.splice(item.dot, 0, "•");
  const renderedRhs = rhs.length ? rhs.join(" ") : "•";
  const base = `${production.lhs} -> ${renderedRhs}`;

  if (!includeLookahead) {
    return base;
  }
  return `[${base}, ${item.lookahead}]`;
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

function serializeStack(stateStack, symbolStack) {
  const rendered = [String(stateStack[0])];
  for (let i = 0; i < symbolStack.length; i += 1) {
    rendered.push(symbolStack[i]);
    rendered.push(String(stateStack[i + 1]));
  }
  return rendered;
}

export function buildLRParser(grammar, parserType) {
  const firstSets = computeFirstSets(grammar);
  const followSets = computeFollowSets(grammar, firstSets);
  const context = normalizeGrammar(grammar);

  let canonical;
  let tables;
  let extraConflicts = [];

  if (parserType === "LR(0)") {
    canonical = buildCanonicalLR0(context);
    tables = buildTablesFromLR0(canonical, context, parserType, followSets);
  } else if (parserType === "SLR(1)") {
    canonical = buildCanonicalLR0(context);
    tables = buildTablesFromLR0(canonical, context, parserType, followSets);
  } else if (parserType === "CLR(1)") {
    canonical = buildCanonicalLR1(context, firstSets, grammar);
    tables = buildTablesFromLR1(canonical, context);
  } else if (parserType === "LALR(1)") {
    const canonicalLR1 = buildCanonicalLR1(context, firstSets, grammar);
    const lalr = mergeLALRStates(canonicalLR1);
    canonical = {
      states: lalr.states,
      transitions: lalr.transitions
    };
    tables = buildTablesFromLR1(canonical, context);
    extraConflicts = lalr.transitionConflicts;
  } else {
    throw new Error(`Unsupported parser mode "${parserType}"`);
  }

  const includeLookahead = parserType === "CLR(1)" || parserType === "LALR(1)";
  const states = canonical.states.map((state, index) => {
    const transitions = [...(canonical.transitions.get(index) || new Map()).entries()]
      .map(([symbol, target]) => ({ symbol, target }))
      .sort((a, b) => a.symbol.localeCompare(b.symbol));
    const items = [...state.values()]
      .map((item) => formatLRItem(item, context, includeLookahead))
      .sort();
    return { index, items, transitions };
  });

  return {
    parserType,
    firstSets,
    followSets,
    states,
    productions: context.productions,
    terminals: context.terminals,
    nonTerminals: context.originalNonTerminals,
    actionTable: tables.actionTable,
    gotoTable: tables.gotoTable,
    conflicts: [...tables.conflicts, ...extraConflicts]
  };
}

export function simulateLRParsing({ grammar, parser, input }) {
  const tokens = [...tokenizeInput(input, grammar), END_MARKER];
  const stateStack = [0];
  const symbolStack = [];
  const nodeStack = [];
  const steps = [];
  const parseTreeFallback = { symbol: grammar.startSymbol, children: [], matched: false };

  let cursor = 0;
  let accepted = false;
  let errorMessage = "";
  let parseTree = parseTreeFallback;

  const pushStep = (action) => {
    steps.push({
      stack: serializeStack(stateStack, symbolStack),
      input: tokens.slice(cursor),
      action
    });
  };

  pushStep("Initialize parser");

  const maxSteps = 1000;
  for (let guard = 0; guard < maxSteps; guard += 1) {
    const state = stateStack[stateStack.length - 1];
    const lookahead = tokens[cursor];
    const cellActions = parser.actionTable.get(state)?.get(lookahead) || [];

    if (!cellActions.length) {
      errorMessage = `No ACTION entry for state ${state} and lookahead "${lookahead}".`;
      pushStep(`Error: ${errorMessage}`);
      break;
    }

    if (cellActions.length > 1) {
      errorMessage = `Conflict at ACTION[${state}, ${lookahead}] with multiple actions.`;
      pushStep(`Error: ${errorMessage}`);
      break;
    }

    const action = cellActions[0];

    if (action.type === "shift") {
      symbolStack.push(lookahead);
      stateStack.push(action.to);
      nodeStack.push({ symbol: lookahead, children: [], matched: true });
      cursor += 1;
      pushStep(`Shift "${lookahead}" and goto state ${action.to}`);
      continue;
    }

    if (action.type === "reduce") {
      const production = parser.productions[action.productionId];
      const rhsLength = production.rhs.length;
      const children = [];

      for (let i = 0; i < rhsLength; i += 1) {
        symbolStack.pop();
        stateStack.pop();
        children.unshift(nodeStack.pop());
      }

      if (!children.length) {
        children.push({ symbol: EPSILON, children: [], matched: true });
      }

      const parent = { symbol: production.lhs, children, matched: true };
      symbolStack.push(production.lhs);
      nodeStack.push(parent);

      const gotoState = parser.gotoTable
        .get(stateStack[stateStack.length - 1])
        ?.get(production.lhs);

      if (gotoState === undefined) {
        errorMessage = `Missing GOTO after reducing by ${formatProduction(production)}.`;
        pushStep(`Error: ${errorMessage}`);
        break;
      }

      stateStack.push(gotoState);
      parseTree = parent;
      pushStep(`Reduce by ${formatProduction(production)}; goto state ${gotoState}`);
      continue;
    }

    if (action.type === "accept") {
      accepted = true;
      parseTree = nodeStack[nodeStack.length - 1] || parseTreeFallback;
      pushStep("Accept");
      break;
    }
  }

  if (!accepted && !errorMessage && steps.length >= maxSteps) {
    errorMessage = "Parser stopped due to step limit.";
    pushStep(`Error: ${errorMessage}`);
  }

  return {
    tokens,
    steps,
    accepted,
    errorMessage,
    parseTree
  };
}
