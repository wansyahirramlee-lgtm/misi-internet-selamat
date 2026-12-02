import { GAME_WIDTH, GAME_HEIGHT, computeLayout } from './layout.js';
import { getCurrentCase } from './quizEngine.js';

function wrapText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/);
  const lines = [];
  let line = '';

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      line = testLine;
    } else {
      if (line) lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawPlaceholderAvatar(ctx, x, y, size, accentColor) {
  // Flat geometric placeholder silhouette (swapped for generated art in Step 2)
  drawRoundedRect(ctx, x, y, size, size, 10);
  ctx.fillStyle = '#132833';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accentColor;
  ctx.stroke();

  const cx = x + size / 2;
  const cy = y + size / 2;
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(cx, cy - size * 0.14, size * 0.17, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy + size * 0.34, size * 0.28, Math.PI, 0);
  ctx.fill();
}

export function renderGame(ctx, state, config, uiState, mode) {
  const theme = (config && config.theme) || {};
  const bgColor = theme.bgColor || '#071014';
  const panelColor = theme.panelColor || '#0d1b22';
  const accentColor = theme.accentColor || '#22f0a8';
  const warnColor = theme.warnColor || '#ffb84d';
  const dangerColor = theme.dangerColor || '#ff5566';
  const showScanlines = config?.gameplay?.scanlines !== false;

  const layout = computeLayout(config);
  const currentCase = getCurrentCase(state);

  // 1. Flat placeholder CRT background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  // Subtle retro grid lines (plain geometry)
  ctx.strokeStyle = 'rgba(34, 240, 168, 0.05)';
  ctx.lineWidth = 1;
  for (let gx = 0; gx <= GAME_WIDTH; gx += 48) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, GAME_HEIGHT);
    ctx.stroke();
  }
  for (let gy = 0; gy <= GAME_HEIGHT; gy += 48) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(GAME_WIDTH, gy);
    ctx.stroke();
  }

  // 2. Minimal top HUD bar (case counter only)
  ctx.fillStyle = accentColor;
  ctx.font = 'bold 24px monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const caseNum = String(state.currentIndex + 1).padStart(2, '0');
  const totalNum = String(state.cases.length).padStart(2, '0');
  ctx.fillText(`KASUS ${caseNum}/${totalNum}`, 40, 56);

  ctx.textAlign = 'right';
  ctx.fillStyle = warnColor;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(mode === 'edit' ? 'MODE EDIT' : 'CYBER SLEUTH', 680, 56);

  // 3. Terminal Case Panel
  const tr = layout.terminalRect;
  drawRoundedRect(ctx, tr.x, tr.y, tr.w, tr.h, 16);
  ctx.fillStyle = panelColor;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle =
    mode === 'edit' && uiState.selectedEditTarget === 'terminal' ? warnColor : accentColor;
  ctx.stroke();

  // Terminal header strip
  drawRoundedRect(ctx, tr.x + 16, tr.y + 16, tr.w - 32, 76, 10);
  ctx.fillStyle = '#09141a';
  ctx.fill();

  drawPlaceholderAvatar(ctx, tr.x + 28, tr.y + 26, 56, accentColor);

  // Tag pill
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 18px monospace';
  ctx.fillStyle = warnColor;
  ctx.fillText(`[${currentCase.tag}]`, tr.x + 100, tr.y + 42);

  // Sender address
  ctx.font = '18px monospace';
  ctx.fillStyle = '#9ac6c9';
  ctx.fillText(currentCase.sender, tr.x + 100, tr.y + 70, tr.w - 132);

  // Case message body
  ctx.fillStyle = '#e8f7f5';
  ctx.font = '25px sans-serif';
  ctx.textBaseline = 'top';
  const promptLines = wrapText(ctx, currentCase.prompt, tr.w - 64);
  let textY = tr.y + 118;
  for (const line of promptLines.slice(0, 5)) {
    ctx.fillText(line, tr.x + 32, textY);
    textY += 35;
  }

  // Question box OR Feedback verdict box inside lower portion of Terminal
  const boxX = tr.x + 24;
  const boxY = tr.y + 320;
  const boxW = tr.w - 48;
  const boxH = 166;

  if (state.phase === 'question') {
    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fillStyle = '#0a1921';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(34, 240, 168, 0.35)';
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.font = 'bold 26px sans-serif';
    ctx.textBaseline = 'top';
    const qLines = wrapText(ctx, currentCase.question, boxW - 40);
    let qy = boxY + 34;
    for (const ql of qLines.slice(0, 3)) {
      ctx.fillText(ql, boxX + 20, qy);
      qy += 36;
    }
  } else if (state.lastResult) {
    const ok = state.lastResult.isCorrect;
    const verdictColor = ok ? accentColor : dangerColor;

    drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 12);
    ctx.fillStyle = ok ? 'rgba(34, 240, 168, 0.12)' : 'rgba(255, 85, 102, 0.12)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = verdictColor;
    ctx.stroke();

    ctx.fillStyle = verdictColor;
    ctx.font = 'bold 26px monospace';
    ctx.textBaseline = 'top';
    ctx.fillText(ok ? 'ANALISIS TEPAT!' : 'TERJEBAK!', boxX + 20, boxY + 18);

    ctx.fillStyle = '#eaf7f6';
    ctx.font = '22px sans-serif';
    const fbLines = wrapText(ctx, state.lastResult.feedback, boxW - 40);
    let fy = boxY + 58;
    for (const fl of fbLines.slice(0, 3)) {
      ctx.fillText(fl, boxX + 20, fy);
      fy += 30;
    }
  }

  // 4. Option buttons (Bottom half, touch targets >= 96px tall)
  currentCase.options.forEach((opt, idx) => {
    const rect = layout.optionRects[idx];
    const isPressed = uiState.pressedOptionId === opt.id;
    const isSelected = state.selectedOptionId === opt.id;
    const isFeedback = state.phase === 'feedback';

    let fill = panelColor;
    let stroke = accentColor;
    let labelColor = '#eefaf8';
    let alpha = 1;

    if (isFeedback) {
      if (opt.isCorrect) {
        fill = 'rgba(34, 240, 168, 0.18)';
        stroke = accentColor;
      } else if (isSelected && !opt.isCorrect) {
        fill = 'rgba(255, 85, 102, 0.2)';
        stroke = dangerColor;
      } else {
        alpha = 0.42;
      }
    } else if (isPressed) {
      fill = 'rgba(34, 240, 168, 0.22)';
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    drawRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth =
      mode === 'edit' && uiState.selectedEditTarget === 'options' ? 4 : 2.5;
    ctx.strokeStyle =
      mode === 'edit' && uiState.selectedEditTarget === 'options' ? warnColor : stroke;
    ctx.stroke();

    // Option key badge
    drawRoundedRect(ctx, rect.x + 18, rect.y + 24, 60, 60, 10);
    ctx.fillStyle = '#09141a';
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = stroke;
    ctx.font = 'bold 26px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(idx + 1), rect.x + 48, rect.y + 54);

    // Option text
    ctx.fillStyle = labelColor;
    ctx.font = 'bold 23px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const optLines = wrapText(ctx, opt.label, rect.w - 118);
    if (optLines.length === 1) {
      ctx.fillText(optLines[0], rect.x + 96, rect.y + rect.h / 2);
    } else {
      ctx.fillText(optLines[0], rect.x + 96, rect.y + rect.h / 2 - 15);
      ctx.fillText(optLines[1], rect.x + 96, rect.y + rect.h / 2 + 16);
    }
    ctx.restore();
  });

  // 5. Continue button in feedback phase
  if (state.phase === 'feedback' && mode === 'play') {
    const nb = layout.nextButtonRect;
    drawRoundedRect(ctx, nb.x, nb.y, nb.w, nb.h, 16);
    ctx.fillStyle = uiState.pressedNext ? '#19c287' : accentColor;
    ctx.fill();

    ctx.fillStyle = '#061115';
    ctx.font = 'bold 28px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LANJUT >', nb.x + nb.w / 2, nb.y + nb.h / 2);
  }

  // 6. Edit mode handles
  if (mode === 'edit') {
    ctx.save();
    ctx.setLineDash([8, 6]);
    ctx.strokeStyle = warnColor;
    ctx.lineWidth = 2;
    drawRoundedRect(
      ctx,
      layout.optionsDeckRect.x - 6,
      layout.optionsDeckRect.y - 6,
      layout.optionsDeckRect.w + 12,
      layout.optionsDeckRect.h + 12,
      18
    );
    ctx.stroke();
    ctx.restore();
  }

  // 7. Subtle flat CRT scanlines
  if (showScanlines) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (let sy = 0; sy < GAME_HEIGHT; sy += 6) {
      ctx.fillRect(0, sy, GAME_WIDTH, 2);
    }
  }
}
