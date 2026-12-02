/**
 * Pure quiz state machine for Cyber Sleuth: Misi Keamanan.
 * Zero dependencies on window, document, or lib so unit tests run directly in Node.
 */

export function createQuizState(cases) {
  if (!Array.isArray(cases) || cases.length === 0) {
    throw new Error('Quiz requires at least one case.');
  }
  return {
    cases,
    currentIndex: 0,
    phase: 'question',
    selectedOptionId: null,
    lastResult: null
  };
}

export function getCurrentCase(state) {
  return state.cases[state.currentIndex];
}

export function selectOption(state, optionId) {
  if (state.phase !== 'question') {
    return state;
  }
  const currentCase = getCurrentCase(state);
  const chosen = currentCase.options.find((opt) => opt.id === optionId);
  if (!chosen) {
    return state;
  }

  return {
    ...state,
    phase: 'feedback',
    selectedOptionId: chosen.id,
    lastResult: {
      isCorrect: Boolean(chosen.isCorrect),
      feedback: chosen.feedback
    }
  };
}

export function nextCase(state) {
  if (state.phase !== 'feedback') {
    return state;
  }
  const nextIndex = (state.currentIndex + 1) % state.cases.length;
  return {
    ...state,
    currentIndex: nextIndex,
    phase: 'question',
    selectedOptionId: null,
    lastResult: null
  };
}
