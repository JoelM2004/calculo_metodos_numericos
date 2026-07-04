/* math_functions.js — Núcleo matemático puro
   UNPA UACO 2026 — Ignacio Joel Mercado
   Todas las funciones devuelven { result, iterations, error? }
*/

'use strict';

// ══════════════════════════════════════════
//   UTILIDADES
// ══════════════════════════════════════════



function evalFx(expr, x) {
  return math.evaluate(expr, { x });
}
function evalFxy(expr, x, y) {
  return math.evaluate(expr, { x, y });
}
function derivFx(expr, x, h = 1e-7) {
  return (evalFx(expr, x + h) - evalFx(expr, x - h)) / (2 * h);
}
function derivFxSecond(expr, x, h = 1e-5) {
  return (evalFx(expr, x + h) - 2 * evalFx(expr, x) + evalFx(expr, x - h)) / (h * h);
}

// ══════════════════════════════════════════
//   UNIDAD II — MÉTODOS CERRADOS
// ══════════════════════════════════════════

function biseccion(fxExpr, a, b, tol = 1e-4, maxIter = 100) {
  const iters = [];
  let fa = evalFx(fxExpr, a);
  let fb = evalFx(fxExpr, b);
  if (fa * fb > 0) return { error: 'f(a) y f(b) deben tener signos opuestos.' };
  let c, fc, error;
  for (let n = 1; n <= maxIter; n++) {
    c = (a + b) / 2;
    fc = evalFx(fxExpr, c);
    error = (b - a) / 2;
    iters.push({ n, a: +a.toFixed(10), fa: +fa.toFixed(10),
                 b: +b.toFixed(10), fb: +fb.toFixed(10),
                 c: +c.toFixed(10), fc: +fc.toFixed(10), error: +error.toFixed(10) });
    if (Math.abs(fc) < tol || error < tol) break;
    if (fa * fc < 0) { b = c; fb = fc; }
    else { a = c; fa = fc; }
  }
  return { result: c, iterations: iters };
}

function regulaFalsi(fxExpr, a, b, tol = 1e-4, maxIter = 100) {
  const iters = [];
  let fa = evalFx(fxExpr, a);
  let fb = evalFx(fxExpr, b);
  if (fa * fb > 0) return { error: 'f(a) y f(b) deben tener signos opuestos.' };
  let c, fc, error, cPrev = a;
  for (let n = 1; n <= maxIter; n++) {
    // Regula Falsi: intersección de la secante con el eje x
    c = (a * fb - b * fa) / (fb - fa);
    fc = evalFx(fxExpr, c);
    error = Math.abs(c - cPrev);
    iters.push({ n, a: +a.toFixed(10), fa: +fa.toFixed(10),
                 b: +b.toFixed(10), fb: +fb.toFixed(10),
                 c: +c.toFixed(10), fc: +fc.toFixed(10), error: +error.toFixed(10) });
    cPrev = c;
    if (Math.abs(fc) < tol || error < tol) break;
    if (fa * fc < 0) { b = c; fb = fc; }
    else { a = c; fa = fc; }
  }
  return { result: c, iterations: iters };
}

// ══════════════════════════════════════════
//   UNIDAD II — MÉTODOS ABIERTOS
// ══════════════════════════════════════════

function secante(fxExpr, x0, x1, tol = 1e-4, maxIter = 50) {
  const iters = [];
  let fx0 = evalFx(fxExpr, x0);
  let fx1 = evalFx(fxExpr, x1);
  for (let n = 1; n <= maxIter; n++) {
    const denom = fx1 - fx0;
    if (Math.abs(denom) < 1e-14) return { error: 'División por cero en la iteración.', iterations: iters };
    const x2 = x1 - fx1 * (x1 - x0) / denom;
    const fx2 = evalFx(fxExpr, x2);
    const error = Math.abs(x2 - x1);
    // Guardamos los valores de ESTA iteración antes de rotar
    iters.push({ n,
      x0: +x0.toFixed(10), fx0: +fx0.toFixed(10),
      x1: +x1.toFixed(10), fx1: +fx1.toFixed(10),
      x2: +x2.toFixed(10), fx2: +fx2.toFixed(10),
      error: +error.toFixed(10) });
    if (error < tol || Math.abs(fx2) < tol) return { result: x2, iterations: iters };
    // Rotar para siguiente iteración
    x0 = x1; fx0 = fx1;
    x1 = x2; fx1 = fx2;
  }
  return { result: x1, iterations: iters };
}

function newtonRaphson(fxExpr, x0, tol = 1e-5, maxIter = 50) {
  const iters = [];
  let x = x0;
  for (let n = 1; n <= maxIter; n++) {
    const fx = evalFx(fxExpr, x);
    const dfx = derivFx(fxExpr, x);
    if (Math.abs(dfx) < 1e-14) return { error: "f'(x) ≈ 0. Derivada nula.", iterations: iters };
    const x1 = x - fx / dfx;
    const error = Math.abs(x1 - x);
    iters.push({ n, x: +x.toFixed(10), fx: +fx.toFixed(10), dfx: +dfx.toFixed(10),
                 x1: +x1.toFixed(10), error: +error.toFixed(10) });
    x = x1;
    if (error < tol || Math.abs(evalFx(fxExpr, x)) < tol) break;
  }
  return { result: x, iterations: iters };
}

function puntoFijo(gxExpr, x0, tol = 1e-4, maxIter = 100) {
  const iters = [];
  let x = x0;
  for (let n = 1; n <= maxIter; n++) {
    const gx = evalFx(gxExpr, x);
    const error = Math.abs(gx - x);
    iters.push({ n, x: +x.toFixed(10), gx: +gx.toFixed(10), error: +error.toFixed(10) });
    x = gx;
    if (error < tol) break;
    if (!isFinite(x)) return { error: 'Divergencia detectada.', iterations: iters };
  }
  return { result: x, iterations: iters };
}

function newtonMod(fxExpr, x0, tol = 1e-5, maxIter = 50) {

  const iters = [];
  let x = x0;

  for (let n = 1; n <= maxIter; n++) {

    const fx = evalFx(fxExpr, x);
    const dfx = derivFx(fxExpr, x);
    const ddfx = derivFxSecond(fxExpr, x);

    const denom = (dfx * dfx) - (fx * ddfx);

    if (Math.abs(denom) < 1e-14) {
      return {
        result: x, // <-- AÑADIR ESTA LÍNEA
        error: "Denominador ≈ 0.",
        iterations: iters
      };
    }

    const x1 = x - ((fx * dfx) / denom);

    const error = Math.abs(x1 - x);

    iters.push({
      n,
      x: +x.toFixed(10),
      fx: +fx.toFixed(10),
      dfx: +dfx.toFixed(10),
      ddfx: +ddfx.toFixed(10),
      x1: +x1.toFixed(10),
      error: +error.toFixed(10)
    });

    // TERMINAR ANTES DE LA SIGUIENTE ITERACIÓN
    if (error < tol) {
      return {
        result: x1,
        iterations: iters
      };
    }

    x = x1;
  }

  return {
    result: x,
    iterations: iters
  };
}

// ══════════════════════════════════════════
//   UNIDAD III — SISTEMAS LINEALES
// ══════════════════════════════════════════

function gaussElimination(A, b) {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  const steps = [];

  for (let col = 0; col < n; col++) {
    let maxRow = col;
    for (let row = col + 1; row < n; row++) {
      if (Math.abs(M[row][col]) > Math.abs(M[maxRow][col])) maxRow = row;
    }
    [M[col], M[maxRow]] = [M[maxRow], M[col]];
    if (Math.abs(M[col][col]) < 1e-14) return { error: 'Matriz singular o casi singular.' };
    for (let row = col + 1; row < n; row++) {
      const factor = M[row][col] / M[col][col];
      for (let k = col; k <= n; k++) M[row][k] -= factor * M[col][k];
    }
    steps.push({ pivot: col + 1, matrix: M.map(r => [...r]) });
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = M[i][n];
    for (let j = i + 1; j < n; j++) x[i] -= M[i][j] * x[j];
    x[i] /= M[i][i];
  }
  return { result: x, iterations: steps };
}

function luFactorization(A, b) {
  const n = b.length;
  const L = Array.from({length: n}, (_, i) => Array.from({length: n}, (_, j) => i === j ? 1 : 0));
  const U = A.map(r => [...r]);

  for (let col = 0; col < n; col++) {
    if (Math.abs(U[col][col]) < 1e-14) return { error: 'Pivote nulo. Use Gaussiana con pivoteo.' };
    for (let row = col + 1; row < n; row++) {
      L[row][col] = U[row][col] / U[col][col];
      for (let k = col; k < n; k++) U[row][k] -= L[row][col] * U[col][k];
    }
  }
  const y = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    y[i] = b[i];
    for (let j = 0; j < i; j++) y[i] -= L[i][j] * y[j];
  }
  const x = new Array(n).fill(0);
  for (let i = n - 1; i >= 0; i--) {
    x[i] = y[i];
    for (let j = i + 1; j < n; j++) x[i] -= U[i][j] * x[j];
    x[i] /= U[i][i];
  }
  return { result: x, L, U, iterations: [] };
}

function jacobiMethod(A, b, tol = 1e-4, maxIter = 100) {
  const n = b.length;
  let x = new Array(n).fill(0);
  const iters = [];
  for (let k = 1; k <= maxIter; k++) {
    const xNew = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      let s = b[i];
      for (let j = 0; j < n; j++) if (j !== i) s -= A[i][j] * x[j];
      xNew[i] = s / A[i][i];
    }
    const error = Math.max(...xNew.map((v, i) => Math.abs(v - x[i])));
    iters.push({ n: k, x: xNew.map(v => +v.toFixed(8)), error: +error.toFixed(10) });
    x = xNew;
    if (error < tol) break;
  }
  return { result: x, iterations: iters };
}

function gaussSeidelMethod(A, b, tol = 1e-4, maxIter = 100) {
  const n = b.length;
  let x = new Array(n).fill(0);
  const iters = [];
  for (let k = 1; k <= maxIter; k++) {
    const xOld = [...x];
    for (let i = 0; i < n; i++) {
      let s = b[i];
      for (let j = 0; j < n; j++) if (j !== i) s -= A[i][j] * x[j];
      x[i] = s / A[i][i];
    }
    const error = Math.max(...x.map((v, i) => Math.abs(v - xOld[i])));
    iters.push({ n: k, x: x.map(v => +v.toFixed(8)), error: +error.toFixed(10) });
    if (error < tol) break;
  }
  return { result: x, iterations: iters };
}

function sorMethod(A, b, omega = 1.25, tol = 1e-4, maxIter = 100) {
  const n = b.length;
  let x = new Array(n).fill(0);
  const iters = [];
  for (let k = 1; k <= maxIter; k++) {
    const xOld = [...x];
    for (let i = 0; i < n; i++) {
      let s = b[i];
      for (let j = 0; j < n; j++) if (j !== i) s -= A[i][j] * x[j];
      const xGS = s / A[i][i];
      x[i] = (1 - omega) * xOld[i] + omega * xGS;
    }
    const error = Math.max(...x.map((v, i) => Math.abs(v - xOld[i])));
    iters.push({ n: k, x: x.map(v => +v.toFixed(8)), error: +error.toFixed(10) });
    if (error < tol) break;
  }
  return { result: x, iterations: iters };
}

// ══════════════════════════════════════════
//   UNIDAD V — INTERPOLACIÓN
// ══════════════════════════════════════════

function lagrangeInterp(xs, ys, xEval) {
  const n = xs.length;
  const table = [];
  let Px = 0;
  for (let i = 0; i < n; i++) {
    let Li = 1;
    for (let j = 0; j < n; j++) {
      if (j !== i) Li *= (xEval - xs[j]) / (xs[i] - xs[j]);
    }
    const contrib = ys[i] * Li;
    Px += contrib;
    table.push({ i, xi: xs[i], yi: ys[i], Li: +Li.toFixed(8), contrib: +contrib.toFixed(8) });
  }
  return { result: Px, table };
}

function newtonDividedDiff(xs, ys) {
  const n = xs.length;
  const dd = Array.from({length: n}, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) dd[i][0] = ys[i];
  for (let j = 1; j < n; j++) {
    for (let i = 0; i < n - j; i++) {
      dd[i][j] = (dd[i+1][j-1] - dd[i][j-1]) / (xs[i+j] - xs[i]);
    }
  }
  const coeffs = Array.from({length: n}, (_, i) => dd[0][i]);
  const evalPoly = (x) => {
    let result = coeffs[n-1];
    for (let i = n-2; i >= 0; i--) result = result * (x - xs[i]) + coeffs[i];
    return result;
  };
  const table = xs.map((xi, i) => ({ i, xi, yi: ys[i], coeff: +coeffs[i].toFixed(8) }));
  return { coeffs, evalPoly, table, dd };
}

// ─── Interpolación Polinómica (base de Vandermonde con eliminación Gaussiana) ───
function interpolacionPolinomica(xs, ys) {
  const n = xs.length;
  // Sistema de Vandermonde: A·c = y
  const A = xs.map(x => Array.from({length: n}, (_, j) => Math.pow(x, j)));
  const sol = gaussElimination(A, [...ys]);
  if (sol.error) return { error: sol.error };
  const coeffs = sol.result; // coeffs[i] = coeficiente de x^i
  const evalPoly = (x) => coeffs.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
  const table = xs.map((xi, i) => ({
    i, xi, yi: ys[i],
    pxi: +evalPoly(xi).toFixed(8),
    error: +Math.abs(ys[i] - evalPoly(xi)).toFixed(10)
  }));
  return { coeffs, evalPoly, table, degree: n - 1 };
}

// ─── Cuadrados Mínimos (lineal, polinómica, exponencial, potencial) ───
function cuadradosMinimos(xs, ys, degree = 1, tipo = 'polinomica') {
  const n = xs.length;

  if (tipo === 'exponencial') {
    // y = a·e^(bx)  →  ln(y) = ln(a) + b·x  →  ajuste lineal en ln(y)
    if (ys.some(y => y <= 0)) return { error: 'Para ajuste exponencial todos los y deben ser positivos.' };
    const lnY = ys.map(y => Math.log(y));
    const res = cuadradosMinimos(xs, lnY, 1, 'polinomica');
    if (res.error) return res;
    const b = res.coeffs[1];
    const a = Math.exp(res.coeffs[0]);
    const evalPoly = (x) => a * Math.exp(b * x);
    const residuals = xs.map((x, i) => ys[i] - evalPoly(x));
    const sse = residuals.reduce((s, r) => s + r**2, 0);
    const yMean = ys.reduce((s, y) => s + y, 0) / n;
    const sst = ys.reduce((s, y) => s + (y - yMean)**2, 0);
    const r2 = 1 - sse / sst;
    return {
      coeffs: [a, b], evalPoly, sse: +sse.toFixed(8), r2: +r2.toFixed(6),
      formula: `y = ${a.toFixed(6)} · e^(${b.toFixed(6)}x)`, tipo
    };
  }

  if (tipo === 'potencial') {
    // y = a·x^b  →  ln(y) = ln(a) + b·ln(x)  →  ajuste lineal en ln(x), ln(y)
    if (xs.some(x => x <= 0) || ys.some(y => y <= 0))
      return { error: 'Para ajuste potencial todos los x e y deben ser positivos.' };
    const lnX = xs.map(x => Math.log(x));
    const lnY = ys.map(y => Math.log(y));
    const res = cuadradosMinimos(lnX, lnY, 1, 'polinomica');
    if (res.error) return res;
    const b = res.coeffs[1];
    const a = Math.exp(res.coeffs[0]);
    const evalPoly = (x) => a * Math.pow(x, b);
    const residuals = xs.map((x, i) => ys[i] - evalPoly(x));
    const sse = residuals.reduce((s, r) => s + r**2, 0);
    const yMean = ys.reduce((s, y) => s + y, 0) / n;
    const sst = ys.reduce((s, y) => s + (y - yMean)**2, 0);
    const r2 = 1 - sse / sst;
    return {
      coeffs: [a, b], evalPoly, sse: +sse.toFixed(8), r2: +r2.toFixed(6),
      formula: `y = ${a.toFixed(6)} · x^(${b.toFixed(6)})`, tipo
    };
  }

  // Polinómica (incluye lineal con degree=1)
  const m = degree + 1;
  const A = xs.map(x => Array.from({length: m}, (_, j) => Math.pow(x, j)));
  const ATA = Array.from({length: m}, (_, i) =>
    Array.from({length: m}, (_, j) => A.reduce((s, row) => s + row[i]*row[j], 0))
  );
  const ATy = Array.from({length: m}, (_, i) => A.reduce((s, row, k) => s + row[i]*ys[k], 0));
  const sol = gaussElimination(ATA, ATy);
  if (sol.error) return { error: sol.error };
  const coeffs = sol.result;
  const evalPoly = (x) => coeffs.reduce((s, c, i) => s + c * Math.pow(x, i), 0);
  const residuals = xs.map((x, i) => ys[i] - evalPoly(x));
  const sse = residuals.reduce((s, r) => s + r**2, 0);
  const yMean = ys.reduce((s, y) => s + y, 0) / n;
  const sst = ys.reduce((s, y) => s + (y - yMean)**2, 0);
  const r2 = 1 - sse / sst;
  const formulaParts = coeffs.map((c, i) => {
    if (i === 0) return c.toFixed(6);
    return `${c.toFixed(6)}x${i > 1 ? '^'+i : ''}`;
  });
  return {
    coeffs, evalPoly, sse: +sse.toFixed(8), r2: +r2.toFixed(6),
    formula: `y = ${formulaParts.join(' + ')}`, tipo
  };
}

// ══════════════════════════════════════════
//   UNIDAD VI — DIFERENCIACIÓN
// ══════════════════════════════════════════

// ─── 3 Puntos ───
// tipo: 'progresiva' | 'regresiva' | 'central' | 'no_central_der' | 'no_central_izq'
function diff3Points(fxExpr, x0, h, tipo = 'central') {
  const f = (t) => evalFx(fxExpr, t);
  const exact = derivFx(fxExpr, x0, 1e-8);
  let aprox, nombre;

  switch (tipo) {
    case 'progresiva':
      // Fórmula progresiva (extremo izquierdo): [-3f(x) + 4f(x+h) - f(x+2h)] / (2h)
      aprox = (-3*f(x0) + 4*f(x0+h) - f(x0+2*h)) / (2*h);
      nombre = 'Progresiva 3 puntos (extremo izquierdo)';
      break;
    case 'regresiva':
      // Fórmula regresiva (extremo derecho): [f(x-2h) - 4f(x-h) + 3f(x)] / (2h)
      aprox = (f(x0-2*h) - 4*f(x0-h) + 3*f(x0)) / (2*h);
      nombre = 'Regresiva 3 puntos (extremo derecho)';
      break;
    case 'central':
      // Diferencia centrada: [f(x+h) - f(x-h)] / (2h)
      aprox = (f(x0+h) - f(x0-h)) / (2*h);
      nombre = 'Central 3 puntos (punto medio)';
      break;
    case 'no_central_der':
      // No central desplazada a la derecha: [-f(x) + f(x+2h)] / (2h)  — O(h)
      aprox = (-f(x0) + f(x0+2*h)) / (2*h);
      nombre = 'No central 3 puntos (desplazada derecha)';
      break;
    case 'no_central_izq':
      // No central desplazada a la izquierda: [-f(x-2h) + f(x)] / (2h) — O(h)
      aprox = (-f(x0-2*h) + f(x0)) / (2*h);
      nombre = 'No central 3 puntos (desplazada izquierda)';
      break;
    default:
      aprox = (f(x0+h) - f(x0-h)) / (2*h);
      nombre = 'Central 3 puntos';
  }

  return {
    aprox: +aprox.toFixed(10),
    exact: +exact.toFixed(10),
    error: +Math.abs(aprox - exact).toFixed(12),
    tipo, nombre,
    // puntos usados para mostrar en tabla
    points: buildDiff3Points(f, x0, h, tipo)
  };
}

function buildDiff3Points(f, x0, h, tipo) {
  switch (tipo) {
    case 'progresiva':    return [{x: x0, fx: f(x0)}, {x: x0+h, fx: f(x0+h)}, {x: x0+2*h, fx: f(x0+2*h)}];
    case 'regresiva':     return [{x: x0-2*h, fx: f(x0-2*h)}, {x: x0-h, fx: f(x0-h)}, {x: x0, fx: f(x0)}];
    case 'central':       return [{x: x0-h, fx: f(x0-h)}, {x: x0, fx: f(x0)}, {x: x0+h, fx: f(x0+h)}];
    case 'no_central_der':return [{x: x0, fx: f(x0)}, {x: x0+h, fx: f(x0+h)}, {x: x0+2*h, fx: f(x0+2*h)}];
    case 'no_central_izq':return [{x: x0-2*h, fx: f(x0-2*h)}, {x: x0-h, fx: f(x0-h)}, {x: x0, fx: f(x0)}];
    default:              return [{x: x0-h, fx: f(x0-h)}, {x: x0, fx: f(x0)}, {x: x0+h, fx: f(x0+h)}];
  }
}

// ─── 5 Puntos ───
// tipo: 'central' | 'progresiva' | 'regresiva' | 'no_central_der' | 'no_central_izq'
function diff5Points(fxExpr, x0, h, tipo = 'central') {
  const f = (t) => evalFx(fxExpr, t);
  const exact = derivFx(fxExpr, x0, 1e-9);
  let aprox, nombre;

  switch (tipo) {
    case 'central':
      // ¡CORREGIDO! Los signos estaban invertidos.
      // La fórmula correcta es: [f(x-2h) - 8f(x-h) + 8f(x+h) - f(x+2h)] / (12h)
      aprox = (f(x0-2*h) - 8*f(x0-h) + 8*f(x0+h) - f(x0+2*h)) / (12*h);
      nombre = 'Central 5 puntos';
      break;
    case 'progresiva':
      aprox = (-25*f(x0) + 48*f(x0+h) - 36*f(x0+2*h) + 16*f(x0+3*h) - 3*f(x0+4*h)) / (12*h);
      nombre = 'Progresiva 5 puntos (extremo izquierdo)';
      break;
    case 'regresiva':
      aprox = (3*f(x0-4*h) - 16*f(x0-3*h) + 36*f(x0-2*h) - 48*f(x0-h) + 25*f(x0)) / (12*h);
      nombre = 'Regresiva 5 puntos (extremo derecho)';
      break;
    case 'no_central_der':
      aprox = (-3*f(x0) - 10*f(x0+h) + 18*f(x0+2*h) - 6*f(x0+3*h) + f(x0+4*h)) / (12*h);
      nombre = 'No central 5 puntos (desplazada derecha)';
      break;
    case 'no_central_izq':
      aprox = (-f(x0-4*h) + 6*f(x0-3*h) - 18*f(x0-2*h) + 10*f(x0-h) + 3*f(x0)) / (12*h);
      nombre = 'No central 5 puntos (desplazada izquierda)';
      break;
    default:
      aprox = (f(x0-2*h) - 8*f(x0-h) + 8*f(x0+h) - f(x0+2*h)) / (12*h);
      nombre = 'Central 5 puntos';
  }

  return {
    aprox: +aprox.toFixed(10),
    exact: +exact.toFixed(10),
    error: +Math.abs(aprox - exact).toFixed(12),
    tipo, nombre,
    // Llamamos a la función constructora para tener el array de puntos en el resultado
    points: buildDiff5Points(f, x0, h, tipo) 
  };
}

// NUEVA FUNCIÓN: Construye el arreglo de los 5 puntos evaluados según la fórmula
function buildDiff5Points(f, x0, h, tipo) {
  switch (tipo) {
    case 'progresiva':
    case 'no_central_der':
      // Usan los puntos desde x0 hasta x0 + 4h
      return [0, 1, 2, 3, 4].map(i => ({ x: x0 + i*h, fx: f(x0 + i*h) }));
    case 'regresiva':
    case 'no_central_izq':
      // Usan los puntos desde x0 - 4h hasta x0
      return [-4, -3, -2, -1, 0].map(i => ({ x: x0 + i*h, fx: f(x0 + i*h) }));
    case 'central':
    default:
      // Usa los puntos desde x0 - 2h hasta x0 + 2h
      return [-2, -1, 0, 1, 2].map(i => ({ x: x0 + i*h, fx: f(x0 + i*h) }));
  }
}

// ══════════════════════════════════════════
//   UNIDAD VI — INTEGRACIÓN
// ══════════════════════════════════════════

// ─── Trapecio simple ───
function trapecioSimple(fxExpr, a, b) {
  const fa = evalFx(fxExpr, a);
  const fb = evalFx(fxExpr, b);
  const h = b - a;
  const result = (h / 2) * (fa + fb);
  return { result, fa: +fa.toFixed(8), fb: +fb.toFixed(8), h: +h.toFixed(8) };
}

// ─── Trapecio compuesto ───
function trapecio(fxExpr, a, b, n) {
  const h = (b - a) / n;
  let sum = evalFx(fxExpr, a) + evalFx(fxExpr, b);
  const xs = [a], ys = [evalFx(fxExpr, a)];
  for (let i = 1; i < n; i++) {
    const xi = a + i * h;
    const fi = evalFx(fxExpr, xi);
    sum += 2 * fi;
    xs.push(xi); ys.push(fi);
  }
  xs.push(b); ys.push(evalFx(fxExpr, b));
  const result = (h / 2) * sum;
  return { result, xs, ys, h };
}

// ─── Newton-Côtes orden 1..4 ───
// orden 1 = Trapecio, 2 = Simpson 1/3, 3 = Simpson 3/8, 4 = Boole
function newtonCotes(fxExpr, a, b, orden = 3) {
  const f = (x) => evalFx(fxExpr, x);
  const h = (b - a) / orden;
  const pts = Array.from({length: orden + 1}, (_, i) => a + i * h);
  const fpts = pts.map(x => f(x));

  let result, formula;
  switch (orden) {
    case 1: // Trapecio
      result = (h / 2) * (fpts[0] + fpts[1]);
      formula = '(h/2)[f₀ + f₁]';
      break;
    case 2: // Simpson 1/3
      result = (h / 3) * (fpts[0] + 4*fpts[1] + fpts[2]);
      formula = '(h/3)[f₀ + 4f₁ + f₂]';
      break;
    case 3: // Simpson 3/8
      result = (3*h / 8) * (fpts[0] + 3*fpts[1] + 3*fpts[2] + fpts[3]);
      formula = '(3h/8)[f₀ + 3f₁ + 3f₂ + f₃]';
      break;
    case 4: // Boole
      result = (2*h / 45) * (7*fpts[0] + 32*fpts[1] + 12*fpts[2] + 32*fpts[3] + 7*fpts[4]);
      formula = '(2h/45)[7f₀ + 32f₁ + 12f₂ + 32f₃ + 7f₄]';
      break;
    default:
      return { error: 'Orden debe ser 1, 2, 3 o 4.' };
  }

  const table = pts.map((x, i) => ({
    i, x: +x.toFixed(8), fx: +fpts[i].toFixed(8)
  }));

  return { result, h: +h.toFixed(8), pts, fpts, table, formula, orden };
}

// ─── Simpson 1/3 simple (un par de subintervalos) ───
function simpsonSimple13(fxExpr, a, b) {
  const h = (b - a) / 2;
  const mid = (a + b) / 2;
  const fa = evalFx(fxExpr, a);
  const fm = evalFx(fxExpr, mid);
  const fb = evalFx(fxExpr, b);
  const result = (h / 3) * (fa + 4*fm + fb);
  return { result, fa: +fa.toFixed(8), fm: +fm.toFixed(8), fb: +fb.toFixed(8), h: +h.toFixed(8), mid: +mid.toFixed(8) };
}

// ─── Simpson 3/8 simple ───
function simpsonSimple38(fxExpr, a, b) {
  const h = (b - a) / 3;
  const x1 = a + h, x2 = a + 2*h;
  const fa  = evalFx(fxExpr, a);
  const f1  = evalFx(fxExpr, x1);
  const f2  = evalFx(fxExpr, x2);
  const fb  = evalFx(fxExpr, b);
  const result = (3*h / 8) * (fa + 3*f1 + 3*f2 + fb);
  return { result, fa: +fa.toFixed(8), f1: +f1.toFixed(8), f2: +f2.toFixed(8), fb: +fb.toFixed(8), h: +h.toFixed(8) };
}

// ─── Simpson 1/3 Compuesta ───
function simpson(fxExpr, a, b, n) {
  if (n % 2 !== 0) n++;
  const h = (b - a) / n;
  let sum = evalFx(fxExpr, a) + evalFx(fxExpr, b);
  const xs = [a], ys = [evalFx(fxExpr, a)];
  for (let i = 1; i < n; i++) {
    const xi = a + i * h;
    const fi = evalFx(fxExpr, xi);
    sum += (i % 2 === 0 ? 2 : 4) * fi;
    xs.push(xi); ys.push(fi);
  }
  xs.push(b); ys.push(evalFx(fxExpr, b));
  const result = (h / 3) * sum;
  return { result, xs, ys, h };
}

// ─── Regla de Boole simple ───
function boole(fxExpr, a, b) {
  const h = (b - a) / 4;
  const pts = [a, a+h, a+2*h, a+3*h, b];
  const fpts = pts.map(x => evalFx(fxExpr, x));
  const result = (2*h/45) * (7*fpts[0] + 32*fpts[1] + 12*fpts[2] + 32*fpts[3] + 7*fpts[4]);
  return { result, pts, fpts, h: +h.toFixed(8) };
}

// ─── Gauss-Legendre ───
const GL_DATA = {
  2: { t: [-0.5773502691896, 0.5773502691896], w: [1, 1] },
  3: { t: [-0.7745966692415, 0, 0.7745966692415], w: [0.5555555555556, 0.8888888888889, 0.5555555555556] },
  4: { t: [-0.8611363115941, -0.3399810435849, 0.3399810435849, 0.8611363115941],
       w: [0.3478548451374, 0.6521451548626, 0.6521451548626, 0.3478548451374] },
  5: { t: [-0.9061798459386, -0.5384693101057, 0, 0.5384693101057, 0.9061798459386],
       w: [0.2369268850562, 0.4786286704994, 0.5688888888889, 0.4786286704994, 0.2369268850562] }
};

function gaussQuadrature(fxExpr, a, b, n) {
  const data = GL_DATA[n];
  if (!data) return { error: 'n debe ser 2, 3, 4 o 5.' };
  let sum = 0;
  const points = [];
  for (let i = 0; i < n; i++) {
    const xi = (b + a) / 2 + (b - a) / 2 * data.t[i];
    const fxi = evalFx(fxExpr, xi);
    sum += data.w[i] * fxi;
    points.push({ t: +data.t[i].toFixed(8), w: +data.w[i].toFixed(8),
                  xi: +xi.toFixed(8), fxi: +fxi.toFixed(8), contrib: +(data.w[i]*fxi).toFixed(8) });
  }
  const result = (b - a) / 2 * sum;
  return { result, points };
}

// ══════════════════════════════════════════
//   UNIDAD VII — ECUACIONES DIFERENCIALES
// ══════════════════════════════════════════

function eulerMethod(ftExpr, t0, y0, tf, h) {
  const iters = [];
  let t = t0, y = y0;
  iters.push({ n: 0, t: +t.toFixed(6), y: +y.toFixed(10) });
  while (t < tf - h * 1e-9) {
    const ft = math.evaluate(ftExpr, { t, y });
    const yNew = y + h * ft;
    const tNew = t + h;
    iters.push({ n: iters.length, t: +tNew.toFixed(6), y: +yNew.toFixed(10), ft: +ft.toFixed(10) });
    t = tNew; y = yNew;
    if (iters.length > 2000) break;
  }
  return { result: y, iterations: iters };
}

function eulerMejoradoMethod(ftExpr, t0, y0, tf, h) {
  const iters = [];
  let t = t0, y = y0;
  
  // Creamos un atajo para evaluar la función fácilmente
  const f = (t, y) => math.evaluate(ftExpr, { t, y });
  
  // Iteración inicial (0)
  iters.push({ n: 0, t: +t.toFixed(6), y: +y.toFixed(10) });
  
  while (t < tf - h * 1e-9) {
    // 1. Calcular pendiente al inicio (k1)
    const k1 = f(t, y);
    
    // 2. Predecir y al final del intervalo (Euler básico)
    const yPred = y + h * k1;
    const tNew = t + h;
    
    // 3. Calcular pendiente al final del intervalo (k2) usando la predicción
    const k2 = f(tNew, yPred);
    
    // 4. Corregir y promediando ambas pendientes
    const yNew = y + (h / 2) * (k1 + k2);
    
    iters.push({ 
      n: iters.length, 
      t: +tNew.toFixed(6), 
      y: +yNew.toFixed(10), 
      k1: +k1.toFixed(8), 
      yPred: +yPred.toFixed(8), 
      k2: +k2.toFixed(8) 
    });
    
    t = tNew; 
    y = yNew;
    
    if (iters.length > 2000) break; // Seguro contra bucles infinitos
  }
  
  return { result: y, iterations: iters };
}

function rk4Method(ftExpr, t0, y0, tf, h) {
  const iters = [];
  let t = t0, y = y0;
  const f = (t, y) => math.evaluate(ftExpr, { t, y });
  iters.push({ n: 0, t: +t.toFixed(6), y: +y.toFixed(10) });
  while (t < tf - h * 1e-9) {
    const k1 = h * f(t, y);
    const k2 = h * f(t + h/2, y + k1/2);
    const k3 = h * f(t + h/2, y + k2/2);
    const k4 = h * f(t + h, y + k3);
    const yNew = y + (k1 + 2*k2 + 2*k3 + k4) / 6;
    const tNew = t + h;
    iters.push({ n: iters.length, t: +tNew.toFixed(6), y: +yNew.toFixed(10),
                 k1: +k1.toFixed(8), k2: +k2.toFixed(8), k3: +k3.toFixed(8), k4: +k4.toFixed(8) });
    t = tNew; y = yNew;
    if (iters.length > 2000) break;
  }
  return { result: y, iterations: iters };
}