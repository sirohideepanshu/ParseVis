export const lrPlaceholderMessage =
  "LR parser simulation modules (LR(0), SLR(1), LALR(1), CLR(1)) are scaffolded for Phase 2.";

export function getLRModuleScaffold(parserType) {
  return {
    parserType,
    status: "scaffolded",
    message: lrPlaceholderMessage
  };
}

