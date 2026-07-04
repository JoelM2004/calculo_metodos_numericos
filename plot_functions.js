/* plot_functions.js — Visualizaciones con Plotly.js
   UNPA UACO 2026 — Ignacio Joel Mercado
   Paleta: cuaderno técnico (fondo papel, tinta oscura)
*/

'use strict';

// ══════════════════════════════════════════════════════
//   CONFIGURACIÓN BASE
// ══════════════════════════════════════════════════════

const PLOTLY_LAYOUT = {
  paper_bgcolor: '#fdf8f0',
  plot_bgcolor:  '#f5f0e8',
  font: { family: 'JetBrains Mono, monospace', color: '#1a1510', size: 11 },
  xaxis: {
    gridcolor: '#ddd5c4',
    zerolinecolor: '#8b3a2a',   // eje x=0 en color destacado (terracota)
    zerolinewidth: 2,
    tickcolor: '#7a6e5f',
    linecolor: '#c8bfaa',
    tickfont: { color: '#7a6e5f' },
    autorange: true
  },
  yaxis: {
    gridcolor: '#ddd5c4',
    zerolinecolor: '#8b3a2a',   // eje y=0 también destacado
    zerolinewidth: 2,
    tickcolor: '#7a6e5f',
    linecolor: '#c8bfaa',
    tickfont: { color: '#7a6e5f' },
    autorange: true
  },
  margin: { t: 52, r: 28, b: 48, l: 60 },
  showlegend: true,
  legend: {
    bgcolor: 'rgba(253,248,240,0.9)',
    bordercolor: '#c8bfaa',
    borderwidth: 1,
    font: { size: 10, color: '#1a1510' }
  }
};

// Config con zoom y pan habilitados, barra de herramientas útil
const CONFIG = {
  responsive: true,
  displayModeBar: true,
  displaylogo: false,
  modeBarButtonsToRemove: ['select2d', 'lasso2d', 'autoScale2d', 'toggleSpikelines'],
  modeBarButtonsToAdd: [],
  scrollZoom: true,   // zoom con rueda del mouse
  toImageButtonOptions: { format: 'svg', filename: 'grafico_metodos_numericos' }
};

const C_PRIMARY  = '#8b3a2a';   // terracota — raíces, puntos destacados
const C_SECOND   = '#2a5c8b';   // azul — curva f(x)
const C_THIRD    = '#6b5a1e';   // dorado — tangentes, auxiliares
const C_FOURTH   = '#4a7c59';   // verde — iteraciones intermedias
const C_GRID     = '#c8bfaa';   // beige — líneas de grilla

// ══════════════════════════════════════════════════════
//   HELPERS
// ══════════════════════════════════════════════════════

function linspace(a, b, n = 200) {
  const step = (b - a) / (n - 1);
  return Array.from({length: n}, (_, i) => a + i * step);
}

function evalArr(fxExpr, xs) {
  return xs.map(x => {
    try { const v = math.evaluate(fxExpr, {x}); return isFinite(v) ? v : null; }
    catch { return null; }
  });
}

/**
 * Calcula rangos automáticos con margen generoso para que se vea bien
 * la función completa sin hacer zoom excesivo.
 */
function autoRange(xs, ys, extraMarginFactor = 0.35) {
  const validY = ys.filter(v => v !== null && isFinite(v));
  if (!validY.length) return {};
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...validY), yMax = Math.max(...validY);
  const dx = (xMax - xMin) || 1;
  const dy = (yMax - yMin) || 1;
  return {
    xrange: [xMin - dx * extraMarginFactor, xMax + dx * extraMarginFactor],
    yrange: [yMin - dy * extraMarginFactor, yMax + dy * extraMarginFactor]
  };
}

/** Título unificado para todos los gráficos */
function makeTitle(text) {
  return { text, font: { color: '#1a1510', size: 13, family: 'Libre Baskerville, Georgia, serif' } };
}

/** Traza de la función principal f(x) */
function traceFx(xs, ys, label = 'f(x)') {
  return { x: xs, y: ys, type: 'scatter', mode: 'lines', name: label,
    line: { color: C_SECOND, width: 2.5 } };
}

/** Traza del marcador de raíz aproximada */
function traceRoot(x, y, label = 'Raíz aprox.') {
  return { x: [x], y: [y], type: 'scatter', mode: 'markers', name: label,
    marker: { color: C_PRIMARY, size: 13, symbol: 'star',
              line: { color: '#5a1a0a', width: 1 } } };
}

/** Aplica el layout con rangos automáticos para evitar zoom excesivo */
function applyLayout(baseLayout, title, xrange, yrange) {
  return {
    ...baseLayout,
    title: makeTitle(title),
    xaxis: { ...baseLayout.xaxis, range: xrange },
    yaxis: { ...baseLayout.yaxis, range: yrange }
  };
}

// ══════════════════════════════════════════════════════
//   BISECCIÓN
// ══════════════════════════════════════════════════════
function plotBiseccion(fxExpr, iters, divId) {
  if (!iters || !iters.length) return;

  const firstA = iters[0].a, firstB = iters[0].b;
  const margin = (firstB - firstA) * 0.45;
  const xs = linspace(firstA - margin, firstB + margin, 500);
  const ys = evalArr(fxExpr, xs);

  const fa = math.evaluate(fxExpr, { x: firstA });
  const fb = math.evaluate(fxExpr, { x: firstB });
  const last = iters[iters.length - 1];

  const { xrange, yrange } = autoRange(xs, ys, 0.3);

  const traces = [
    traceFx(xs, ys),
    // f(a) y f(b) iniciales
    { x: [firstA, firstB], y: [fa, fb],
      type: 'scatter', mode: 'markers', name: 'f(a), f(b) iniciales',
      marker: { color: C_THIRD, size: 10, symbol: 'diamond',
                line: { color: '#3a2a00', width: 1.5 } } },
    // todos los puntos medios
    { x: iters.map(it => it.c), y: iters.map(it => it.fc),
      type: 'scatter', mode: 'markers', name: 'Puntos medios cₙ',
      marker: { color: C_FOURTH, size: 7, symbol: 'circle-open',
                line: { width: 2, color: C_FOURTH } } },
    // raíz final
    traceRoot(last.c, 0)
  ];

  // Líneas verticales desde a y b al eje x para contexto
  [{ x: firstA, y: fa }, { x: firstB, y: fb }].forEach(pt => {
    traces.push({ x: [pt.x, pt.x], y: [0, pt.y], type: 'scatter', mode: 'lines',
      line: { color: C_THIRD, width: 1, dash: 'dot' }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, 'Bisección — f(x) e iteraciones', xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   REGULA FALSI
// ══════════════════════════════════════════════════════
function plotRegulaFalsi(fxExpr, iters, divId) {
  if (!iters || !iters.length) return;

  const firstA = iters[0].a, firstB = iters[0].b;
  const margin = (firstB - firstA) * 0.45;
  const xs = linspace(firstA - margin, firstB + margin, 500);
  const ys = evalArr(fxExpr, xs);

  const fa = math.evaluate(fxExpr, { x: firstA });
  const fb = math.evaluate(fxExpr, { x: firstB });
  const last = iters[iters.length - 1];

  const { xrange, yrange } = autoRange(xs, ys, 0.3);

  const traces = [
    traceFx(xs, ys),
    // f(a) y f(b) iniciales con etiqueta
    { x: [firstA, firstB], y: [fa, fb],
      type: 'scatter', mode: 'markers+text', name: `f(a)=${fa.toFixed(4)}, f(b)=${fb.toFixed(4)}`,
      text: [`f(a)=${fa.toFixed(3)}`, `f(b)=${fb.toFixed(3)}`],
      textposition: fa > 0 ? 'top center' : 'bottom center',
      marker: { color: C_THIRD, size: 11, symbol: 'diamond',
                line: { color: '#3a2a00', width: 1.5 } },
      textfont: { size: 9.5, color: C_THIRD } },
    // secante inicial (de a a b)
    { x: [firstA, firstB], y: [fa, fb],
      type: 'scatter', mode: 'lines', name: 'Secante inicial',
      line: { color: C_THIRD, width: 1.4, dash: 'dash' }, showlegend: true },
    // puntos cₙ encontrados
    { x: iters.map(it => it.c), y: iters.map(it => it.fc),
      type: 'scatter', mode: 'markers+lines', name: 'Puntos cₙ (falsa posición)',
      line: { color: C_FOURTH, width: 1, dash: 'dot' },
      marker: { color: C_FOURTH, size: 7, symbol: 'circle-open',
                line: { width: 2, color: C_FOURTH } } },
    traceRoot(last.c, 0)
  ];

  // líneas verticales a/b
  [{ x: firstA, y: fa }, { x: firstB, y: fb }].forEach(pt => {
    traces.push({ x: [pt.x, pt.x], y: [0, pt.y], type: 'scatter', mode: 'lines',
      line: { color: C_THIRD, width: 1, dash: 'dot' }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, 'Regula Falsi — convergencia por falsa posición', xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   SECANTE
// ══════════════════════════════════════════════════════
function plotSecante(fxExpr, iters, divId) {
  if (!iters || !iters.length) return;

  // Recopilar todos los x usados para un rango amplio
  const xs_all = [iters[0].x0, iters[0].x1, ...iters.map(it => it.x2)];
  const xMin = Math.min(...xs_all), xMax = Math.max(...xs_all);
  const margin = Math.max((xMax - xMin) * 0.5, 0.8);

  const xs = linspace(xMin - margin, xMax + margin, 500);
  const ys = evalArr(fxExpr, xs);

  const fx0 = math.evaluate(fxExpr, { x: iters[0].x0 });
  const fx1 = math.evaluate(fxExpr, { x: iters[0].x1 });
  const last = iters[iters.length - 1];

  const { xrange, yrange } = autoRange(xs, ys, 0.3);

  const traces = [
    traceFx(xs, ys),
    // x0 y x1 iniciales con f evaluada
    { x: [iters[0].x0, iters[0].x1], y: [fx0, fx1],
      type: 'scatter', mode: 'markers+text', name: `f(x₀)=${fx0.toFixed(4)}, f(x₁)=${fx1.toFixed(4)}`,
      text: [`f(x₀)=${fx0.toFixed(3)}`, `f(x₁)=${fx1.toFixed(3)}`],
      textposition: 'top center',
      marker: { color: C_THIRD, size: 11, symbol: 'diamond',
                line: { color: '#3a2a00', width: 1.5 } },
      textfont: { size: 9.5, color: C_THIRD } },
    // secante inicial
    { x: [iters[0].x0, iters[0].x1], y: [fx0, fx1],
      type: 'scatter', mode: 'lines', name: 'Secante x₀→x₁',
      line: { color: C_THIRD, width: 1.4, dash: 'dash' } },
    // iteraciones x2
    { x: iters.map(it => it.x2), y: iters.map(it => it.fx2),
      type: 'scatter', mode: 'markers+lines', name: 'Iteraciones xₙ',
      line: { color: C_FOURTH, width: 1.2, dash: 'dot' },
      marker: { color: C_FOURTH, size: 7, symbol: 'circle',
                line: { color: C_FOURTH, width: 1 } } },
    traceRoot(last.x2, 0)
  ];

  // líneas verticales para x0 y x1
  [{ x: iters[0].x0, y: fx0 }, { x: iters[0].x1, y: fx1 }].forEach(pt => {
    traces.push({ x: [pt.x, pt.x], y: [0, pt.y], type: 'scatter', mode: 'lines',
      line: { color: C_THIRD, width: 1, dash: 'dot' }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, 'Secante — convergencia', xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   NEWTON-RAPHSON
// ══════════════════════════════════════════════════════
function plotNewton(fxExpr, iters, divId) {
  if (!iters || !iters.length) return;

  const xs_all = iters.map(it => it.x);
  const xMin = Math.min(...xs_all), xMax = Math.max(...xs_all);
  const margin = Math.max((xMax - xMin) * 0.6, 1.0);

  const xs = linspace(xMin - margin, xMax + margin, 500);
  const ys = evalArr(fxExpr, xs);
  const { xrange, yrange } = autoRange(xs, ys, 0.3);

  const traces = [
    traceFx(xs, ys)
  ];

  // Tangentes (máximo 5, las primeras)
  iters.slice(0, Math.min(5, iters.length)).forEach((it, idx) => {
    const halfSpan = margin * 0.5;
    const tang_x = [it.x - halfSpan, it.x + halfSpan];
    const tang_y = tang_x.map(x => it.fx + it.dfx * (x - it.x));
    traces.push({ x: tang_x, y: tang_y, type: 'scatter', mode: 'lines',
      name: `Tangente n=${it.n}`,
      line: { color: `rgba(107,90,30,${0.9 - idx * 0.15})`, width: 1.5, dash: 'dot' } });
  });

  traces.push({
    x: iters.map(it => it.x), y: iters.map(it => it.fx),
    type: 'scatter', mode: 'markers', name: 'Puntos xₙ',
    marker: { color: C_FOURTH, size: 8, symbol: 'circle',
              line: { color: C_FOURTH, width: 1 } }
  });
  traces.push(traceRoot(iters[iters.length - 1].x1, 0));

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, 'Newton-Raphson — líneas tangentes', xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   PUNTO FIJO
// ══════════════════════════════════════════════════════
function plotPuntoFijo(gxExpr, iters, divId) {
  if (!iters || !iters.length) return;

  const xs_all = iters.map(it => it.x);
  const xMin = Math.min(...xs_all), xMax = Math.max(...xs_all);
  const margin = Math.max((xMax - xMin) * 0.4, 0.5);

  const xs = linspace(xMin - margin, xMax + margin, 400);
  const gys = evalArr(gxExpr, xs);
  const { xrange, yrange } = autoRange(xs, [...xs, ...gys.filter(Boolean)], 0.3);

  const last = iters[iters.length - 1];

  const traces = [
    { x: xs, y: xs, type: 'scatter', mode: 'lines', name: 'y = x',
      line: { color: C_GRID, width: 1.5, dash: 'dash' } },
    { x: xs, y: gys, type: 'scatter', mode: 'lines', name: 'y = g(x)',
      line: { color: C_SECOND, width: 2.5 } },
    { x: iters.map(it => it.x), y: iters.map(it => it.gx),
      type: 'scatter', mode: 'markers+lines', name: 'Iteraciones',
      line: { color: C_FOURTH, width: 1, dash: 'dot' },
      marker: { color: C_FOURTH, size: 6 } },
    { x: [last.gx], y: [last.gx], type: 'scatter', mode: 'markers', name: 'Punto fijo x*',
      marker: { color: C_PRIMARY, size: 13, symbol: 'star',
                line: { color: '#5a1a0a', width: 1 } } }
  ];

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, 'Punto Fijo — y=x e y=g(x)', xrange, yrange),
    CONFIG);
}

// Newton Modificado reutiliza Newton (misma lógica visual)
function plotNewtonMod(fxExpr, iters, divId) { plotNewton(fxExpr, iters, divId); }

// ══════════════════════════════════════════════════════
//   INTERPOLACIÓN
// ══════════════════════════════════════════════════════
function plotInterpolation(xs, ys, evalFn, divId, title = 'Interpolación') {
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const margin = (xMax - xMin) * 0.15;
  const xPlot = linspace(xMin - margin, xMax + margin, 500);
  const yPlot = xPlot.map(x => { try { return evalFn(x); } catch { return null; } });
  const { xrange, yrange } = autoRange(xPlot, yPlot, 0.25);

  const traces = [
    { x: xPlot, y: yPlot, type: 'scatter', mode: 'lines', name: 'P(x)',
      line: { color: C_SECOND, width: 2.5 } },
    { x: xs, y: ys, type: 'scatter', mode: 'markers', name: 'Puntos dados',
      marker: { color: C_PRIMARY, size: 9, symbol: 'circle',
                line: { color: C_PRIMARY, width: 2 } } }
  ];

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, title, xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   CUADRADOS MÍNIMOS
// ══════════════════════════════════════════════════════
function plotCuadMin(xs, ys, evalFn, divId, titulo = 'Cuadrados Mínimos') {
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const margin = (xMax - xMin) * 0.25;
  const xPlot = linspace(xMin - margin, xMax + margin, 400);
  const yPlot = xPlot.map(x => { try { return evalFn(x); } catch { return null; } });
  const { xrange, yrange } = autoRange(xPlot, [...yPlot.filter(Boolean), ...ys], 0.3);

  const traces = [
    { x: xs, y: ys, type: 'scatter', mode: 'markers', name: 'Datos',
      marker: { color: C_PRIMARY, size: 9, symbol: 'circle',
                line: { color: C_PRIMARY, width: 1 } } },
    { x: xPlot, y: yPlot, type: 'scatter', mode: 'lines', name: 'Ajuste',
      line: { color: C_SECOND, width: 2.5 } }
  ];

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, titulo, xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   DIFERENCIACIÓN — barra con punto marcado y tangente
// ══════════════════════════════════════════════════════
function plotDiff(fxExpr, x0, h, points, aprox, divId, title) {
  const margin = Math.max(Math.abs(h) * 5, 0.8);
  const xs = linspace(x0 - margin, x0 + margin, 400);
  const ys = evalArr(fxExpr, xs);
  const { xrange, yrange } = autoRange(xs, ys, 0.3);

  const f0 = evalFx(fxExpr, x0);
  const tangSpan = margin * 0.65;
  const tang_x = [x0 - tangSpan, x0 + tangSpan];
  const tang_y = tang_x.map(x => f0 + aprox * (x - x0));

  const traces = [
    traceFx(xs, ys),
    { x: tang_x, y: tang_y, type: 'scatter', mode: 'lines', name: "f'(x₀) aprox.",
      line: { color: C_PRIMARY, width: 2, dash: 'dash' } },
    { x: points.map(p => p.x), y: points.map(p => p.fx),
      type: 'scatter', mode: 'markers', name: 'Puntos usados',
      marker: { color: C_FOURTH, size: 10, symbol: 'circle',
                line: { color: C_FOURTH, width: 2 } } },
    { x: [x0], y: [f0], type: 'scatter', mode: 'markers', name: 'x₀',
      marker: { color: C_PRIMARY, size: 13, symbol: 'star',
                line: { color: '#5a1a0a', width: 1 } } }
  ];

  // Líneas verticales desde los puntos usados al eje x
  points.forEach(p => {
    traces.push({ x: [p.x, p.x], y: [0, p.fx], type: 'scatter', mode: 'lines',
      line: { color: 'rgba(74,124,89,0.35)', width: 1, dash: 'dot' }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, title, xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   INTEGRACIÓN — área sombreada (compuesta)
// ══════════════════════════════════════════════════════
function plotIntegration(fxExpr, a, b, xs, ys, result, divId, methodName) {
  const margin = (b - a) * 0.2;
  const xFull = linspace(a - margin, b + margin, 500);
  const yFull = evalArr(fxExpr, xFull);
  const { xrange, yrange } = autoRange(xFull, yFull, 0.25);

  const xFill = [a, ...xs, b, a];
  const yFill = [0, ...ys, 0, 0];

  const traces = [
    { x: xFill, y: yFill, fill: 'toself', type: 'scatter', mode: 'none',
      fillcolor: 'rgba(42,92,139,0.13)', name: `Área ≈ ${result.toFixed(6)}`,
      line: { color: C_SECOND, width: 0.8 } },
    traceFx(xFull, yFull)
  ];

  // Líneas verticales de los trapezoides/tramos
  xs.forEach((xi, i) => {
    traces.push({ x: [xi, xi], y: [0, ys[i]], type: 'scatter', mode: 'lines',
      line: { color: 'rgba(42,92,139,0.22)', width: 1 }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, `${methodName} — ∫f(x)dx ≈ ${result.toFixed(8)}`, xrange, yrange),
    CONFIG);
}

// Plot para métodos simples (pocos puntos: trapecio simple, Simpson, Boole, Newton-Côtes)
function plotIntegrationSimple(fxExpr, a, b, pts, fpts, result, divId, methodName) {
  const margin = (b - a) * 0.25;
  const xFull = linspace(a - margin, b + margin, 500);
  const yFull = evalArr(fxExpr, xFull);
  const { xrange, yrange } = autoRange(xFull, yFull, 0.28);

  const xFill = [a, ...pts, b, a];
  const yFill = [0, ...fpts, 0, 0];

  const traces = [
    { x: xFill, y: yFill, fill: 'toself', type: 'scatter', mode: 'none',
      fillcolor: 'rgba(42,92,139,0.13)', name: `Área ≈ ${result.toFixed(6)}`,
      line: { color: C_SECOND, width: 0.8 } },
    traceFx(xFull, yFull),
    { x: pts, y: fpts, type: 'scatter', mode: 'markers', name: 'Puntos de evaluación',
      marker: { color: C_PRIMARY, size: 9, symbol: 'circle',
                line: { color: C_PRIMARY, width: 1 } } }
  ];

  pts.forEach((xi, i) => {
    traces.push({ x: [xi, xi], y: [0, fpts[i]], type: 'scatter', mode: 'lines',
      line: { color: 'rgba(42,92,139,0.32)', width: 1.5 }, showlegend: false });
  });

  Plotly.newPlot(divId, traces,
    applyLayout(PLOTLY_LAYOUT, `${methodName} — ∫f(x)dx ≈ ${result.toFixed(8)}`, xrange, yrange),
    CONFIG);
}

// ══════════════════════════════════════════════════════
//   EDO
// ══════════════════════════════════════════════════════
function plotODE(iters, divId, methodName) {
  if (!iters || !iters.length) return;

  const ts = iters.map(it => it.t);
  const ys = iters.map(it => it.y);
  const { xrange, yrange } = autoRange(ts, ys, 0.2);

  const traces = [{
    x: ts, y: ys,
    type: 'scatter', mode: 'lines+markers', name: `y(t) — ${methodName}`,
    line: { color: C_SECOND, width: 2.5 },
    marker: { color: C_PRIMARY, size: 5, symbol: 'circle' }
  }];

  const layout = applyLayout(PLOTLY_LAYOUT,
    `${methodName} — Solución numérica y(t)`, xrange, yrange);
  layout.xaxis = { ...layout.xaxis, title: { text: 't', font: { color: '#7a6e5f' } } };
  layout.yaxis = { ...layout.yaxis, title: { text: 'y(t)', font: { color: '#7a6e5f' } } };

  Plotly.newPlot(divId, traces, layout, CONFIG);
}