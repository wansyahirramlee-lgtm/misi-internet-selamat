/**
 * Cyber Sleuth: Misi Keamanan
 *
 * Interactive retro-terminal cyber-safety mystery quiz.
 * Step 1 prototype: core case-reading and quiz decision mechanic on a flat placeholder CRT layout.
 */

import { SAMPLE_CASES } from './src/casesData.js';
import {
  createQuizState,
  getCurrentCase,
  selectOption,
  nextCase
} from './src/quizEngine.js';
import {
  GAME_WIDTH,
  GAME_HEIGHT,
  TERMINAL_BOUNDS,
  OPTIONS_BOUNDS,
  clamp,
  computeLayout,
  pointInRect
} from './src/layout.js';
import { renderGame } from './src/renderer.js';

let activeCleanup = null;

function ensureConfigDefaults(cfg) {
  if (!cfg.layout) cfg.layout = {};
  if (typeof cfg.layout.terminalY !== 'number') cfg.layout.terminalY = 110;
  if (typeof cfg.layout.optionsY !== 'number') cfg.layout.optionsY = 690;

  if (!cfg.theme) cfg.theme = {};
  if (!cfg.theme.bgColor) cfg.theme.bgColor = '#071014';
  if (!cfg.theme.panelColor) cfg.theme.panelColor = '#0d1b22';
  if (!cfg.theme.accentColor) cfg.theme.accentColor = '#22f0a8';
  if (!cfg.theme.warnColor) cfg.theme.warnColor = '#ffb84d';
  if (!cfg.theme.dangerColor) cfg.theme.dangerColor = '#ff5566';

  if (!cfg.gameplay) cfg.gameplay = {};
  if (typeof cfg.gameplay.scanlines !== 'boolean') cfg.gameplay.scanlines = true;
}

function toCanvasCoords(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = GAME_WIDTH / (rect.width || GAME_WIDTH);
  const scaleY = GAME_HEIGHT / (rect.height || GAME_HEIGHT);
  return {
    x: (clientX - rect.left) * scaleX,
    y: (clientY - rect.top) * scaleY
  };
}

function run(mode) {
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }

  const currentMode = mode === 'edit' ? 'edit' : 'play';
  const config = window.gameConfig || {};
  window.gameConfig = config;
  ensureConfigDefaults(config);

  if (typeof lib !== 'undefined' && lib.showGameParameters) {
    lib.showGameParameters({
      name: 'Cyber Sleuth Settings',
      params: {
        'Warna Aksen': { key: 'theme.accentColor', type: 'color' },
        'Warna Panel': { key: 'theme.panelColor', type: 'color' },
        'Warna Latar': { key: 'theme.bgColor', type: 'color' },
        'Garis CRT': { key: 'gameplay.scanlines', type: 'checkbox' }
      }
    });
  }

  let canvas = document.getElementById('game-canvas');
  if (!canvas) {
    canvas = document.createElement('canvas');
    canvas.id = 'game-canvas';
    document.body.innerHTML = '';
    document.body.appendChild(canvas);
  }
  canvas.width = GAME_WIDTH;
  canvas.height = GAME_HEIGHT;
  const ctx = canvas.getContext('2d');

  let quizState = createQuizState(SAMPLE_CASES);
  const uiState = {
    pressedOptionId: null,
    pressedNext: false,
    selectedEditTarget: null,
    dragStartY: 0,
    dragOriginVal: 0
  };

  function chooseAnswer(optionId) {
    if (quizState.phase !== 'question') return;
    const next = selectOption(quizState, optionId);
    if (next !== quizState) {
      quizState = next;
      if (typeof lib !== 'undefined' && lib.haptics) {
        lib.haptics.play(quizState.lastResult.isCorrect ? 'success' : 'error');
      }
    }
  }

  function advanceCase() {
    if (quizState.phase !== 'feedback') return;
    quizState = nextCase(quizState);
    if (typeof lib !== 'undefined' && lib.haptics) {
      lib.haptics.play('tap');
    }
  }

  function onPointerDown(e) {
    const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
    const layout = computeLayout(config);

    if (currentMode === 'edit') {
      if (pointInRect(pos.x, pos.y, layout.terminalRect)) {
        uiState.selectedEditTarget = 'terminal';
        uiState.dragStartY = pos.y;
        uiState.dragOriginVal = config.layout.terminalY;
      } else if (pointInRect(pos.x, pos.y, layout.optionsDeckRect)) {
        uiState.selectedEditTarget = 'options';
        uiState.dragStartY = pos.y;
        uiState.dragOriginVal = config.layout.optionsY;
      } else {
        uiState.selectedEditTarget = null;
      }
      return;
    }

    if (quizState.phase === 'question') {
      const currentCase = getCurrentCase(quizState);
      for (let i = 0; i < layout.optionRects.length; i++) {
        if (pointInRect(pos.x, pos.y, layout.optionRects[i])) {
          uiState.pressedOptionId = currentCase.options[i].id;
          if (typeof lib !== 'undefined' && lib.haptics) {
            lib.haptics.play('tick');
          }
          break;
        }
      }
    } else if (quizState.phase === 'feedback') {
      if (pointInRect(pos.x, pos.y, layout.nextButtonRect)) {
        uiState.pressedNext = true;
      }
    }
  }

  function onPointerMove(e) {
    if (currentMode !== 'edit' || !uiState.selectedEditTarget) return;
    const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
    const dy = pos.y - uiState.dragStartY;

    if (uiState.selectedEditTarget === 'terminal') {
      config.layout.terminalY = Math.round(
        clamp(uiState.dragOriginVal + dy, TERMINAL_BOUNDS.minY, TERMINAL_BOUNDS.maxY)
      );
    } else if (uiState.selectedEditTarget === 'options') {
      config.layout.optionsY = Math.round(
        clamp(uiState.dragOriginVal + dy, OPTIONS_BOUNDS.minY, OPTIONS_BOUNDS.maxY)
      );
    }
  }

  function onPointerUp(e) {
    if (currentMode === 'edit') {
      uiState.dragStartY = 0;
      return;
    }

    const pos = toCanvasCoords(canvas, e.clientX, e.clientY);
    const layout = computeLayout(config);

    if (quizState.phase === 'question' && uiState.pressedOptionId) {
      const currentCase = getCurrentCase(quizState);
      for (let i = 0; i < layout.optionRects.length; i++) {
        if (
          pointInRect(pos.x, pos.y, layout.optionRects[i]) &&
          currentCase.options[i].id === uiState.pressedOptionId
        ) {
          chooseAnswer(uiState.pressedOptionId);
          break;
        }
      }
    } else if (quizState.phase === 'feedback' && uiState.pressedNext) {
      if (pointInRect(pos.x, pos.y, layout.nextButtonRect)) {
        advanceCase();
      }
    }

    uiState.pressedOptionId = null;
    uiState.pressedNext = false;
  }

  function onKeyDown(e) {
    if (currentMode !== 'play') return;
    if (quizState.phase === 'question') {
      const currentCase = getCurrentCase(quizState);
      if (e.key === '1' && currentCase.options[0]) chooseAnswer(currentCase.options[0].id);
      if (e.key === '2' && currentCase.options[1]) chooseAnswer(currentCase.options[1].id);
      if (e.key === '3' && currentCase.options[2]) chooseAnswer(currentCase.options[2].id);
    } else if (quizState.phase === 'feedback') {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        advanceCase();
      }
    }
  }

  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('keydown', onKeyDown);

  let rafId = 0;
  let lastTime = performance.now();

  function loop(now) {
    const rawDt = (now - lastTime) / 1000;
    const _dt = Math.min(Math.max(rawDt, 0), 0.11);
    lastTime = now;

    renderGame(ctx, quizState, config, uiState, currentMode);
    rafId = requestAnimationFrame(loop);
  }

  rafId = requestAnimationFrame(loop);

  activeCleanup = () => {
    cancelAnimationFrame(rafId);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
  };
}

// The platform boots the game by calling window.run(mode); publishing bundles
// game.js into an IIFE, so run must be assigned to window explicitly.
window.run = run;
run('play');
