/* main.js — Controlador de UI
   UNPA UACO 2026 — Ignacio Joel Mercado
   Maneja: navegación SPA, captura de inputs,
   llamadas a math_functions.js + plot_functions.js,
   renderizado de tablas y resultados.
*/

'use strict';

// ══════════════════════════════════════════
//   NAVEGACIÓN SPA
// ══════════════════════════════════════════

function showSection(id) {
  document.querySelectorAll('.panel').forEach(p => {
    p.classList.remove('active');
    p.classList.add('hidden');
  });
  const target = document.getElementById(id);
  if (target) {
    target.classList.remove('hidden');
    target.classList.add('active');
    requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Re-renderizar MathJax en la sección visible
      if (window.MathJax && MathJax.typesetPromise) {
        MathJax.typesetPromise([target]).catch(err => console.log(err));
      }
    });
  }
  document.getElementById('navMenu').classList.remove('open');
}

document.addEventListener('click', function(e) {
  const item = e.target.closest('.dropdown-item');
  if (item) {
    e.preventDefault();
    e.stopPropagation();
    const section = item.dataset.section;
    if (section) showSection(section);
    const parentDropdown = item.closest('.dropdown');
    if (parentDropdown) parentDropdown.classList.remove('open');
  }
});

document.getElementById('hamburger').addEventListener('click', () => {
  document.getElementById('navMenu').classList.toggle('open');
});

document.querySelectorAll('.dropdown-toggle').forEach(toggle => {
  toggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const dd = toggle.closest('.dropdown');
    document.querySelectorAll('.dropdown.open').forEach(other => {
      if (other !== dd) other.classList.remove('open');
    });
    dd.classList.toggle('open');
  });
});

document.addEventListener('mousedown', (e) => {
  if (!e.target.closest('.dropdown')) {
    document.querySelectorAll('.dropdown.open').forEach(dd => dd.classList.remove('open'));
  }
});

// ══════════════════════════════════════════
//   HELPERS UI
// ══════════════════════════════════════════

function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearError(id) { setError(id, ''); }

function parsePoints(str) {
  return str.split(';').map(p => {
    const parts = p.trim().split(',').map(Number);
    if (parts.length < 2 || parts.some(isNaN)) throw new Error('Formato de puntos inválido.');
    return parts;
  });
}

function fmtNum(v, decimals = 8) {
  if (v === null || v === undefined || !isFinite(v)) return '—';
  return parseFloat(v.toFixed(decimals)).toString();
}

function makeResultCard(items) {
  const div = document.createElement('div');
  div.className = 'result-card';
  items.forEach(({ label, value, secondary }) => {
    div.innerHTML += `
      <div class="result-item">
        <span class="result-label">${label}</span>
        <span class="result-value${secondary ? ' secondary' : ''}">${value}</span>
      </div>`;
  });
  return div;
}

function makeIterTable(columns, rows) {
  const wrap = document.createElement('div');
  wrap.className = 'iter-table-wrap';
  const table = document.createElement('table');
  table.className = 'iter-table';
  table.innerHTML = `<thead><tr>${columns.map(c => `<th>${c}</th>`).join('')}</tr></thead>`;
  const tbody = document.createElement('tbody');
  rows.forEach((row, idx) => {
    const tr = document.createElement('tr');
    if (idx === rows.length - 1) tr.classList.add('highlight');
    tr.innerHTML = row.map(v => `<td>${typeof v === 'number' ? fmtNum(v) : v}</td>`).join('');
    tbody.appendChild(tr);
  });
  table.appendChild(tbody);
  wrap.appendChild(table);
  return wrap;
}

function renderResults(divId, cardItems, columns, rows) {
  const div = document.getElementById(divId);
  div.innerHTML = '';
  div.appendChild(makeResultCard(cardItems));
  if (columns && rows) div.appendChild(makeIterTable(columns, rows));
}

// ══════════════════════════════════════════
//   MATRICES INPUT BUILDER
// ══════════════════════════════════════════

function buildMatrixInput(prefix) {
  const n = parseInt(document.getElementById(`${prefix}-n`).value);
  const container = document.getElementById(`${prefix}-matrix`);
  container.innerHTML = '';

  const defaultA = Array.from({length: n}, (_, i) =>
    Array.from({length: n}, (_, j) => i === j ? n + 1 : (Math.abs(i-j) === 1 ? -1 : 0))
  );
  const defaultB = Array.from({length: n}, (_, i) => i + 1);

  const label = document.createElement('div');
  label.className = 'matrix-label';
  label.textContent = 'Matriz A augmentada [A | b]';
  container.appendChild(label);

  const grid = document.createElement('div');
  grid.className = 'matrix-grid';

  for (let i = 0; i < n; i++) {
    const row = document.createElement('div');
    row.className = 'matrix-row';
    for (let j = 0; j < n; j++) {
      const inp = document.createElement('input');
      inp.type = 'number'; inp.step = 'any';
      inp.value = defaultA[i][j];
      inp.id = `${prefix}-a-${i}-${j}`;
      row.appendChild(inp);
    }
    const sep = document.createElement('span');
    sep.className = 'matrix-sep'; sep.textContent = '|';
    row.appendChild(sep);
    const binp = document.createElement('input');
    binp.type = 'number'; binp.step = 'any';
    binp.value = defaultB[i];
    binp.id = `${prefix}-b-${i}`;
    binp.style.borderColor = 'var(--accent2)';
    row.appendChild(binp);
    grid.appendChild(row);
  }
  container.appendChild(grid);
}

function readMatrix(prefix) {
  const n = parseInt(document.getElementById(`${prefix}-n`).value);
  const A = [], b = [];
  for (let i = 0; i < n; i++) {
    const row = [];
    for (let j = 0; j < n; j++) row.push(parseFloat(document.getElementById(`${prefix}-a-${i}-${j}`).value));
    A.push(row);
    b.push(parseFloat(document.getElementById(`${prefix}-b-${i}`).value));
  }
  return { A, b, n };
}

function renderLinearResult(divId, result, extra = '') {
  const div = document.getElementById(divId);
  div.innerHTML = '';
  const card = makeResultCard(result.map((v, i) => ({ label: `x${i+1}`, value: fmtNum(v, 8) })));
  if (extra) {
    const p = document.createElement('p');
    p.style.cssText = 'color:var(--muted);font-size:0.82rem;margin-top:0.5rem;font-family:var(--font-mono)';
    p.textContent = extra;
    div.appendChild(p);
  }
  div.appendChild(card);
}

function renderIterativeLinear(divId, res) {
  const div = document.getElementById(divId);
  div.innerHTML = '';
  if (!res.result) return;
  const n = res.result.length;
  const card = makeResultCard(res.result.map((v, i) => ({ label: `x${i+1}`, value: fmtNum(v, 8) })));
  div.appendChild(card);
  if (res.iterations && res.iterations.length) {
    const cols = ['n', ...Array.from({length: n}, (_, i) => `x${i+1}`), 'Error'];
    const rows = res.iterations.map(it => [it.n, ...it.x, it.error]);
    div.appendChild(makeIterTable(cols, rows));
  }
}

// ══════════════════════════════════════════
//   UNIDAD II — MÉTODOS CERRADOS
// ══════════════════════════════════════════

function solveBiseccion() {
  clearError('bis-error');
  try {
    const fx = document.getElementById('bis-fx').value;
    const a = parseFloat(document.getElementById('bis-a').value);
    const b = parseFloat(document.getElementById('bis-b').value);
    const tol = parseFloat(document.getElementById('bis-tol').value);
    const max = parseInt(document.getElementById('bis-max').value);
    const res = biseccion(fx, a, b, tol, max);
    if (res.error) return setError('bis-error', res.error);
    renderResults('biseccion-results',
      [{ label: 'Raíz aproximada', value: fmtNum(res.result, 10) },
       { label: 'Iteraciones', value: res.iterations.length, secondary: true },
       { label: 'Error final', value: fmtNum(res.iterations[res.iterations.length-1].error), secondary: true }],
      ['n', 'a', 'f(a)', 'b', 'f(b)', 'c', 'f(c)', 'f(a)·f(c)', 'Error'],
      res.iterations.map(it => [
        it.n, it.a, it.fa, it.b, it.fb, it.c, it.fc,
        Number((it.fa * it.fc).toFixed(6)), it.error
      ])
    );
    plotBiseccion(fx, res.iterations, 'biseccion-plot');
  } catch(e) { setError('bis-error', 'Error: ' + e.message); }
}

function solveRegulaFalsi() {
  clearError('rf-error');
  try {
    const fx = document.getElementById('rf-fx').value;
    const a = parseFloat(document.getElementById('rf-a').value);
    const b = parseFloat(document.getElementById('rf-b').value);
    const tol = parseFloat(document.getElementById('rf-tol').value);
    const max = parseInt(document.getElementById('rf-max').value);
    const res = regulaFalsi(fx, a, b, tol, max);
    if (res.error) return setError('rf-error', res.error);
    renderResults('regulaFalsi-results',
      [{ label: 'Raíz aproximada', value: fmtNum(res.result, 10) },
       { label: 'Iteraciones', value: res.iterations.length, secondary: true },
       { label: 'Error final', value: fmtNum(res.iterations[res.iterations.length-1].error), secondary: true }],
      ['n', 'a', 'f(a)', 'b', 'f(b)', 'c', 'f(c)', 'f(a)·f(c)', 'Error'],
      res.iterations.map(it => [
        it.n, it.a, it.fa, it.b, it.fb, it.c, it.fc,
        Number((it.fa * it.fc).toFixed(6)), it.error
      ])
    );
    plotRegulaFalsi(fx, res.iterations, 'regulaFalsi-plot');
  } catch(e) { setError('rf-error', 'Error: ' + e.message); }
}

// ══════════════════════════════════════════
//   UNIDAD II — MÉTODOS ABIERTOS
// ══════════════════════════════════════════

function solveSecante() {
  clearError('sec-error');
  try {
    const fx = document.getElementById('sec-fx').value;
    const x0 = parseFloat(document.getElementById('sec-x0').value);
    const x1 = parseFloat(document.getElementById('sec-x1').value);
    const tol = parseFloat(document.getElementById('sec-tol').value);
    const max = parseInt(document.getElementById('sec-max').value);
    const res = secante(fx, x0, x1, tol, max);
    if (res.error && !res.iterations) return setError('sec-error', res.error);
    renderResults('secante-results',
      [{ label: 'Raíz aproximada', value: fmtNum(res.result, 10) },
       { label: 'Iteraciones', value: res.iterations.length, secondary: true }],
      ['n', 'x₀', 'f(x₀)', 'x₁', 'f(x₁)', 'x₂', 'f(x₂)', 'Error'],
      res.iterations.map(it => [it.n, it.x0, it.fx0, it.x1, it.fx1, it.x2, it.fx2, it.error])
    );
    plotSecante(fx, res.iterations, 'secante-plot');
  } catch(e) { setError('sec-error', 'Error: ' + e.message); }
}

function solveNewton() {
  clearError('nr-error');
  try {
    const fx = document.getElementById('nr-fx').value;
    const x0 = parseFloat(document.getElementById('nr-x0').value);
    const tol = parseFloat(document.getElementById('nr-tol').value);
    const max = parseInt(document.getElementById('nr-max').value);
    const res = newtonRaphson(fx, x0, tol, max);
    if (res.error && !res.iterations) return setError('nr-error', res.error);
    renderResults('newton-results',
      [{ label: 'Raíz aproximada', value: fmtNum(res.result, 10) },
       { label: 'Iteraciones', value: res.iterations.length, secondary: true }],
      ['n', 'xₙ', 'f(xₙ)', "f'(xₙ)", 'xₙ₊₁', 'Error'],
      res.iterations.map(it => [it.n, it.x, it.fx, it.dfx, it.x1, it.error])
    );
    plotNewton(fx, res.iterations, 'newton-plot');
  } catch(e) { setError('nr-error', 'Error: ' + e.message); }
}

function solvePuntoFijo() {
  clearError('pf-error');
  try {
    const gx = document.getElementById('pf-gx').value;
    const x0 = parseFloat(document.getElementById('pf-x0').value);
    const tol = parseFloat(document.getElementById('pf-tol').value);
    const max = parseInt(document.getElementById('pf-max').value);
    const res = puntoFijo(gx, x0, tol, max);
    if (res.error) return setError('pf-error', res.error);
    renderResults('puntoFijo-results',
      [{ label: 'Punto fijo x*', value: fmtNum(res.result, 10) },
       { label: 'Iteraciones', value: res.iterations.length, secondary: true }],
      ['n', 'xₙ', 'g(xₙ)', 'Error'],
      res.iterations.map(it => [it.n, it.x, it.gx, it.error])
    );
    plotPuntoFijo(gx, res.iterations, 'puntoFijo-plot');
  } catch(e) { setError('pf-error', 'Error: ' + e.message); }
}

function solveNewtonMod() {

  clearError('nm-error');

  try {

    const fx = document.getElementById('nm-fx').value;
    const x0 = parseFloat(document.getElementById('nm-x0').value);
    const tol = parseFloat(document.getElementById('nm-tol').value);
    const max = parseInt(document.getElementById('nm-max').value);

    const res = newtonMod(fx, x0, tol, max);
    console.log(res);
    if (res.error && !res.iterations)
      return setError('nm-error', res.error);

    renderResults(
      'newtonMod-results',

      [
        { label: 'Raíz aproximada', value: fmtNum(res.result, 10) },
        { label: 'Iteraciones', value: res.iterations.length, secondary: true }
      ],

      ['n', 'xₙ', 'f(xₙ)', "f'(xₙ)", "f''(xₙ)", 'xₙ₊₁', 'Error'],

      res.iterations.map(it => [
        it.n,
        it.x,
        it.fx,
        it.dfx,
        it.ddfx,
        it.x1,
        it.error
      ])
    );

    plotNewtonMod(fx, res.iterations, 'newtonMod-plot');

  }

  catch(e) {
    setError('nm-error', 'Error: ' + e.message);
  }
}
// ══════════════════════════════════════════
//   UNIDAD III — SISTEMAS LINEALES
// ══════════════════════════════════════════

function solveGaussiana() {
  clearError('gauss-error');
  try {
    const { A, b } = readMatrix('gauss');
    const res = gaussElimination(A, b);
    if (res.error) return setError('gauss-error', res.error);
    renderLinearResult('gaussiana-results', res.result, `Sistema resuelto en ${res.iterations.length} pasos de eliminación.`);
  } catch(e) { setError('gauss-error', 'Error: ' + e.message); }
}

function solveLU() {
  clearError('lu-error');
  try {
    const { A, b, n } = readMatrix('lu');
    const res = luFactorization(A, b);
    if (res.error) return setError('lu-error', res.error);

    const div = document.getElementById('lu-results');
    div.innerHTML = '';

    // ── Recalcular y ──
    const yv = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      yv[i] = b[i];
      for (let j = 0; j < i; j++) yv[i] -= res.L[i][j] * yv[j];
    }

    function fmt(v) {
      if (Math.abs(v) < 1e-9) return '0';
      return parseFloat(v.toFixed(6)).toString();
    }

    // ── Corchete ──
    function bk(side) {
      const d = document.createElement('div');
      d.style.cssText = `display:flex;flex-direction:column;justify-content:stretch;width:9px;flex-shrink:0;`;
      const tStyle = side === 'l'
        ? 'border-top:2px solid var(--text);border-left:2px solid var(--text);border-radius:2px 0 0 0;'
        : 'border-top:2px solid var(--text);border-right:2px solid var(--text);border-radius:0 2px 0 0;';
      const mStyle = side === 'l'
        ? 'border-left:2px solid var(--text);'
        : 'border-right:2px solid var(--text);';
      const bStyle = side === 'l'
        ? 'border-bottom:2px solid var(--text);border-left:2px solid var(--text);border-radius:0 0 0 2px;'
        : 'border-bottom:2px solid var(--text);border-right:2px solid var(--text);border-radius:0 0 2px 0;';
      d.innerHTML = `<div style="height:8px;${tStyle}"></div><div style="flex:1;${mStyle}"></div><div style="height:8px;${bStyle}"></div>`;
      return d;
    }

    // ── Matriz numérica ──
    function numMat(M, label) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;';
      const lbl = document.createElement('div');
      lbl.style.cssText = 'font-size:12px;font-weight:500;color:var(--muted);font-family:var(--font-mono);text-align:center;';
      lbl.textContent = label;
      const mat = document.createElement('div');
      mat.style.cssText = 'display:flex;align-items:stretch;';
      const g = document.createElement('div');
      g.style.cssText = `display:grid;grid-template-columns:repeat(${M[0].length},auto);padding:6px 14px;`;
      M.forEach((row, i) => row.forEach((v, j) => {
        const c = document.createElement('div');
        c.style.cssText = 'padding:5px 10px;text-align:center;font-family:var(--font-mono);font-size:14px;min-width:44px;min-height:32px;display:flex;align-items:center;justify-content:center;';
        const isZero = Math.abs(v) < 1e-9;
        const isDiag = i === j;
        if (isZero) { c.style.color = 'var(--muted)'; c.style.opacity = '0.35'; c.textContent = '0'; }
        else if (isDiag) { c.style.color = 'var(--accent2)'; c.style.fontWeight = '500'; c.textContent = fmt(v); }
        else { c.style.color = 'var(--text)'; c.textContent = fmt(v); }
        g.appendChild(c);
      }));
      mat.appendChild(bk('l')); mat.appendChild(g); mat.appendChild(bk('r'));
      wrap.appendChild(lbl); wrap.appendChild(mat);
      return wrap;
    }

    // ── Vector de variables ──
    function varVec(names, label) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;';
      const lbl = document.createElement('div');
      lbl.style.cssText = 'font-size:12px;font-weight:500;color:var(--muted);font-family:var(--font-mono);text-align:center;';
      lbl.textContent = label;
      const mat = document.createElement('div');
      mat.style.cssText = 'display:flex;align-items:stretch;';
      const g = document.createElement('div');
      g.style.cssText = 'display:grid;grid-template-columns:auto;padding:6px 14px;';
      names.forEach(name => {
        const c = document.createElement('div');
        c.style.cssText = 'padding:5px 10px;text-align:center;font-family:var(--font-mono);font-size:14px;min-width:44px;min-height:32px;display:flex;align-items:center;justify-content:center;color:var(--accent2);font-style:italic;';
        c.textContent = name;
        g.appendChild(c);
      });
      mat.appendChild(bk('l')); mat.appendChild(g); mat.appendChild(bk('r'));
      wrap.appendChild(lbl); wrap.appendChild(mat);
      return wrap;
    }

    // ── Vector numérico ──
    function numVec(vals, label) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:5px;';
      const lbl = document.createElement('div');
      lbl.style.cssText = 'font-size:12px;font-weight:500;color:var(--muted);font-family:var(--font-mono);text-align:center;';
      lbl.textContent = label;
      const mat = document.createElement('div');
      mat.style.cssText = 'display:flex;align-items:stretch;';
      const g = document.createElement('div');
      g.style.cssText = 'display:grid;grid-template-columns:auto;padding:6px 14px;';
      vals.forEach(v => {
        const c = document.createElement('div');
        c.style.cssText = 'padding:5px 10px;text-align:center;font-family:var(--font-mono);font-size:14px;min-width:44px;min-height:32px;display:flex;align-items:center;justify-content:center;color:var(--text);';
        c.textContent = fmt(v);
        g.appendChild(c);
      });
      mat.appendChild(bk('l')); mat.appendChild(g); mat.appendChild(bk('r'));
      wrap.appendChild(lbl); wrap.appendChild(mat);
      return wrap;
    }

    // ── Operador ──
    function opEl(s) {
      const d = document.createElement('div');
      d.style.cssText = 'font-size:22px;color:var(--muted);font-weight:300;align-self:center;padding:0 2px;';
      d.textContent = s;
      return d;
    }

    // ── Fila de ecuación ──
    function eqRow(...els) {
      const row = document.createElement('div');
      row.style.cssText = 'display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:1.4rem;overflow-x:auto;padding-bottom:4px;';
      els.forEach(e => row.appendChild(e));
      return row;
    }

    // ── Tabla de pasos ──
    function stepTable(headers, rows) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'overflow-x:auto;margin-bottom:1.6rem;';
      const t = document.createElement('table');
      t.style.cssText = 'width:100%;border-collapse:collapse;font-size:13px;';
      t.innerHTML = `<thead><tr>${headers.map(h =>
        `<th style="text-align:left;padding:6px 10px;font-size:11px;font-weight:500;letter-spacing:0.05em;color:var(--muted);border-bottom:1px solid var(--border);">${h}</th>`
      ).join('')}</tr></thead>`;
      const tbody = document.createElement('tbody');
      rows.forEach((row, ri) => {
        const tr = document.createElement('tr');
        row.forEach((cell, ci) => {
          const td = document.createElement('td');
          td.style.cssText = `padding:7px 10px;border-bottom:${ri === rows.length-1 ? 'none' : '1px solid var(--border)'};font-family:var(--font-mono);font-size:${ci === 1 ? '12px' : '12.5px'};color:${ci === row.length-1 ? 'var(--accent2)' : ci === 1 ? 'var(--muted)' : 'var(--text)'};${ci === row.length-1 ? 'font-weight:500;' : ''}`;
          td.textContent = cell;
          tr.appendChild(td);
        });
        tbody.appendChild(tr);
      });
      t.appendChild(tbody);
      wrap.appendChild(t);
      return wrap;
    }

    // ── Sección ──
    function section(num, title, subtitle) {
      const wrap = document.createElement('div');
      wrap.innerHTML = `<p style="font-size:15px;font-weight:500;color:var(--text);margin:0 0 4px 0;">${num}. ${title}</p><p style="font-size:13px;color:var(--muted);margin:0 0 16px 0;line-height:1.5;">${subtitle}</p>`;
      return wrap;
    }

    function divider() {
      const hr = document.createElement('hr');
      hr.style.cssText = 'border:none;border-top:1px solid var(--border);margin:0.2rem 0 1.8rem 0;';
      return hr;
    }

    const yNames = Array.from({length:n}, (_,i) => `y${i+1}`);
    const xNames = Array.from({length:n}, (_,i) => `x${i+1}`);

    // ── 1. A = L·U ──
    div.appendChild(section('1', 'Factorización  A = L · U',
      'A se descompone en triangular inferior L (con 1s en diagonal) y triangular superior U.'));
    div.appendChild(eqRow(numMat(res.L,'L'), opEl('·'), numMat(res.U,'U'), opEl('='), numMat(A,'A')));
    div.appendChild(divider());

    // ── 2. L·y = b → tabla ──
    div.appendChild(section('2', 'Sustitución directa  L · y = b',
      'Se plantea el sistema con la incógnita y, luego se resuelve fila por fila hacia adelante.'));
    div.appendChild(eqRow(numMat(res.L,'L'), opEl('·'), varVec(yNames,'y'), opEl('='), numVec(b,'b')));
    const lyRows = yv.map((yi, i) => {
      const terms = res.L[i].slice(0,i).map((v,j) => `${fmt(v)}·y${j+1}`);
      const eq = !terms.length
        ? `y${i+1} = ${fmt(b[i])}`
        : `y${i+1} = ${fmt(b[i])} − (${terms.join(' + ')})`;
      return [i+1, eq, fmt(yi)];
    });
    div.appendChild(stepTable(['i', 'Ecuación', 'yᵢ'], lyRows));
    div.appendChild(divider());

    // ── 3. U·x = y → tabla ──
    div.appendChild(section('3', 'Sustitución regresiva  U · x = y',
      'Se plantea el sistema con la incógnita x, luego se resuelve fila por fila hacia atrás.'));
    div.appendChild(eqRow(numMat(res.U,'U'), opEl('·'), varVec(xNames,'x'), opEl('='), numVec(yv,'y')));
    const uxRows = res.result.map((xi, i) => {
      const row = res.U[i];
      const terms = row.slice(i+1).map((v,k) => `${fmt(v)}·x${i+k+2}`);
      const eq = !terms.length
        ? `x${i+1} = ${fmt(yv[i])} / ${fmt(row[i])}`
        : `x${i+1} = (${fmt(yv[i])} − ${terms.join(' − ')}) / ${fmt(row[i])}`;
      return [i+1, eq, fmt(xi)];
    });
    div.appendChild(stepTable(['i', 'Ecuación', 'xᵢ'], uxRows));
    div.appendChild(divider());

    // ── Resultado ──
    const slbl = document.createElement('p');
    slbl.style.cssText = 'font-size:15px;font-weight:500;color:var(--text);margin:0 0 12px 0;';
    slbl.textContent = 'Solución';
    div.appendChild(slbl);
    const grid = document.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(72px,1fr));gap:8px;';
    res.result.forEach((v, i) => {
      grid.innerHTML += `<div style="background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:8px 12px;display:flex;flex-direction:column;gap:3px;">
        <span style="font-size:11px;color:var(--muted);font-family:var(--font-mono);">x${i+1}</span>
        <span style="font-size:15px;font-weight:500;font-family:var(--font-mono);color:var(--accent2);">${fmt(v)}</span>
      </div>`;
    });
    div.appendChild(grid);

  } catch(e) { setError('lu-error', 'Error: ' + e.message); }
}

function solveJacobi() {
  clearError('jac-error');
  try {
    const { A, b } = readMatrix('jac');
    const tol = parseFloat(document.getElementById('jac-tol').value);
    const max = parseInt(document.getElementById('jac-max').value);
    
    const res = jacobiMethod(A, b, tol, max);
    renderIterativeLinear('jacobi-results', res);
    
    // Mostrar la cantidad de iteraciones
    const resultsDiv = document.getElementById('jacobi-results');
    resultsDiv.insertAdjacentHTML('afterbegin', `
      <div style="margin-bottom: 1rem; color: #0056b3; font-weight: bold;">
        ✓ Método finalizado en ${res.iterations.length} iteraciones.
      </div>
    `);
  } catch(e) { setError('jac-error', 'Error: ' + e.message); }
}

function solveGaussSeidel() {
  clearError('gs-error');
  try {
    const { A, b } = readMatrix('gs');
    const tol = parseFloat(document.getElementById('gs-tol').value);
    const max = parseInt(document.getElementById('gs-max').value);
    
    const res = gaussSeidelMethod(A, b, tol, max);
    renderIterativeLinear('gaussSeidel-results', res);
    
    // Mostrar la cantidad de iteraciones
    const resultsDiv = document.getElementById('gaussSeidel-results');
    resultsDiv.insertAdjacentHTML('afterbegin', `
      <div style="margin-bottom: 1rem; color: #0056b3; font-weight: bold;">
        ✓ Método finalizado en ${res.iterations.length} iteraciones.
      </div>
    `);
  } catch(e) { setError('gs-error', 'Error: ' + e.message); }
}

function solveSOR() {
  clearError('sor-error');
  try {
    const { A, b } = readMatrix('sor');
    const omega = parseFloat(document.getElementById('sor-omega').value);
    const tol = parseFloat(document.getElementById('sor-tol').value);
    const max = parseInt(document.getElementById('sor-max').value);
    
    const res = sorMethod(A, b, omega, tol, max);
    renderIterativeLinear('sor-results', res);
    
    // Mostrar la cantidad de iteraciones
    const resultsDiv = document.getElementById('sor-results');
    resultsDiv.insertAdjacentHTML('afterbegin', `
      <div style="margin-bottom: 1rem; color: #0056b3; font-weight: bold;">
        ✓ Método finalizado en ${res.iterations.length} iteraciones.
      </div>
    `);
  } catch(e) { setError('sor-error', 'Error: ' + e.message); }
}

// ══════════════════════════════════════════
//   UNIDAD V — INTERPOLACIÓN
// ══════════════════════════════════════════

function solveLagrange() {
  clearError('lag-error');
  try {
    const pts = parsePoints(document.getElementById('lag-pts').value);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const xEval = parseFloat(document.getElementById('lag-xeval').value);
    const res = lagrangeInterp(xs, ys, xEval);
    const div = document.getElementById('lagrange-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `P(${xEval})`, value: fmtNum(res.result, 10) },
      { label: 'Puntos', value: xs.length, secondary: true }
    ]));
    div.appendChild(makeIterTable(['i', 'xᵢ', 'yᵢ', 'Lᵢ(x)', 'yᵢ·Lᵢ(x)'],
      res.table.map(r => [r.i, r.xi, r.yi, r.Li, r.contrib])
    ));
    plotInterpolation(xs, ys, (x) => lagrangeInterp(xs, ys, x).result, 'lagrange-plot', 'Interpolación de Lagrange');
  } catch(e) { setError('lag-error', 'Error: ' + e.message); }
}

function solveNewtonInterp() {
  clearError('ni-error');
  try {
    const pts = parsePoints(document.getElementById('ni-pts').value);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const xEval = parseFloat(document.getElementById('ni-xeval').value);
    const res = newtonDividedDiff(xs, ys);
    const val = res.evalPoly(xEval);
    const div = document.getElementById('newtonInterp-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `P(${xEval})`, value: fmtNum(val, 10) },
      { label: 'Grado del polinomio', value: xs.length - 1, secondary: true }
    ]));
    div.appendChild(makeIterTable(['i', 'xᵢ', 'yᵢ', 'Coef. [x₀..xᵢ]'],
      res.table.map(r => [r.i, r.xi, r.yi, r.coeff])
    ));
    plotInterpolation(xs, ys, res.evalPoly, 'newtonInterp-plot', 'Interpolación de Newton (Dif. Divididas)');
  } catch(e) { setError('ni-error', 'Error: ' + e.message); }
}

function solveInterpPolinomica() {
  clearError('ip-error');
  try {
    const pts = parsePoints(document.getElementById('ip-pts').value);
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const xEval = parseFloat(document.getElementById('ip-xeval').value);
    const res = interpolacionPolinomica(xs, ys);
    if (res.error) return setError('ip-error', res.error);
    const val = res.evalPoly(xEval);
    const div = document.getElementById('interpPolinomica-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `P(${xEval})`, value: fmtNum(val, 10) },
      { label: 'Grado del polinomio', value: res.degree, secondary: true },
      { label: 'Puntos', value: xs.length, secondary: true }
    ]));
    // Mostrar coeficientes
    div.appendChild(makeIterTable(['Potencia xⁱ', 'Coeficiente cᵢ', 'xᵢ dato', 'f(xᵢ)', 'Error nodo'],
      res.table.map(r => [r.i, res.coeffs[r.i] !== undefined ? fmtNum(res.coeffs[r.i], 8) : '—', r.xi, r.yi, r.error])
    ));
    plotInterpolation(xs, ys, res.evalPoly, 'interpPolinomica-plot', 'Interpolación Polinómica (Vandermonde)');
  } catch(e) { setError('ip-error', 'Error: ' + e.message); }
}

function solveCuadMin() {
  clearError('cm-error');
  try {
    const pts = parsePoints(document.getElementById('cm-pts').value);
    const xs = pts.map(p => p[0]), ys_data = pts.map(p => p[1]);
    const tipo = document.getElementById('cm-tipo').value;
    // Si es lineal, forzamos el grado a 1. Si no, leemos lo que dice el input
    const deg = (tipo === 'lineal') ? 1 : parseInt(document.getElementById('cm-deg').value);
    const res = cuadradosMinimos(xs, ys_data, deg, tipo);
    if (res.error) return setError('cm-error', res.error);
    const div = document.getElementById('cuadMin-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: 'R²', value: res.r2 },
      { label: 'SSE', value: fmtNum(res.sse, 8), secondary: true },
      { label: 'Tipo', value: res.tipo, secondary: true },
      { label: 'Fórmula', value: res.formula, secondary: true }
    ]));
    if (tipo === 'exponencial' || tipo === 'potencial') {
      div.appendChild(makeIterTable(['Parámetro', 'Valor'],
        [['a', fmtNum(res.coeffs[0], 8)], ['b', fmtNum(res.coeffs[1], 8)]]
      ));
    } else {
      div.appendChild(makeIterTable(['Potencia xⁱ', 'Coeficiente'],
        res.coeffs.map((c, i) => [i, c])
      ));
    }
    const titulo = { polinomica: 'Cuadrados Mínimos — Ajuste Polinómico', lineal: 'Cuadrados Mínimos — Ajuste Lineal',
                     exponencial: 'Cuadrados Mínimos — Ajuste Exponencial', potencial: 'Cuadrados Mínimos — Ajuste Potencial' }[tipo] || 'Cuadrados Mínimos';
    plotCuadMin(xs, ys_data, res.evalPoly, 'cuadMin-plot', titulo);
  } catch(e) { setError('cm-error', 'Error: ' + e.message); }
}

// ══════════════════════════════════════════
//   UNIDAD VI — DIFERENCIACIÓN
// ══════════════════════════════════════════

function solveDiff3() {
  clearError('d3-error');
  try {
    const fx = document.getElementById('d3-fx').value;
    const x0 = parseFloat(document.getElementById('d3-x0').value);
    const h  = parseFloat(document.getElementById('d3-h').value);
    const tipo = document.getElementById('d3-tipo').value;
    const res = diff3Points(fx, x0, h, tipo);
    const div = document.getElementById('diff3-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: 'Fórmula', value: res.nombre },
      { label: "f'(x₀) ≈", value: fmtNum(res.aprox, 10) },
      { label: 'Valor exacto (aprox.)', value: fmtNum(res.exact, 10), secondary: true },
      { label: 'Error', value: fmtNum(res.error, 12), secondary: true }
    ]));
    div.appendChild(makeIterTable(['x', 'f(x)'],
      res.points.map(p => [fmtNum(p.x, 6), fmtNum(p.fx, 10)])
    ));
    plotDiff(fx, x0, h, res.points, res.aprox, 'diff3-plot', `Diferenciación 3 Puntos — ${res.nombre}`);
  } catch(e) { setError('d3-error', 'Error: ' + e.message); }
}

function solveDiff5() {
  clearError('d5-error');
  try {
    const fx = document.getElementById('d5-fx').value;
    const x0 = parseFloat(document.getElementById('d5-x0').value);
    const h  = parseFloat(document.getElementById('d5-h').value);
    const tipo = document.getElementById('d5-tipo').value;
    
    const res = diff5Points(fx, x0, h, tipo);
    const div = document.getElementById('diff5-results');
    div.innerHTML = '';
    
    // 1. Dibuja las tarjetas de resultados
    div.appendChild(makeResultCard([
      { label: 'Fórmula', value: res.nombre },
      { label: "f'(x₀) ≈", value: fmtNum(res.aprox, 10) },
      { label: 'Valor exacto (aprox.)', value: fmtNum(res.exact, 10), secondary: true },
      { label: 'Error', value: fmtNum(res.error, 12), secondary: true }
    ]));
    
    // 2. AÑADIDO: Dibuja la tabla de los 5 puntos usados
    div.appendChild(makeIterTable(['x', 'f(x)'],
      res.points.map(p => [fmtNum(p.x, 6), fmtNum(p.fx, 10)])
    ));
    
    // 3. CORREGIDO: Pasa res.points a plotDiff en lugar del array de 1 solo punto
    plotDiff(fx, x0, h, res.points, res.aprox, 'diff5-plot', `Diferenciación 5 Puntos — ${res.nombre}`);
    
  } catch(e) { 
    setError('d5-error', 'Error: ' + e.message); 
  }
}

// ══════════════════════════════════════════
//   UNIDAD VI — INTEGRACIÓN
// ══════════════════════════════════════════

function solveTrapecioSimple() {
  clearError('trs-error');
  try {
    const fx = document.getElementById('trs-fx').value;
    const a = parseFloat(document.getElementById('trs-a').value);
    const b = parseFloat(document.getElementById('trs-b').value);
    const res = trapecioSimple(fx, a, b);
    const div = document.getElementById('trapecioSimple-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'f(a)', value: fmtNum(res.fa, 8), secondary: true },
      { label: 'f(b)', value: fmtNum(res.fb, 8), secondary: true },
      { label: 'h = b−a', value: fmtNum(res.h, 8), secondary: true }
    ]));
    plotIntegrationSimple(fx, a, b, [a, b], [res.fa, res.fb], res.result, 'trapecioSimple-plot', 'Trapecio Simple');
  } catch(e) { setError('trs-error', 'Error: ' + e.message); }
}

function solveTrapecio() {
  clearError('tr-error');
  try {
    const fx = document.getElementById('tr-fx').value;
    const a = parseFloat(document.getElementById('tr-a').value);
    const b = parseFloat(document.getElementById('tr-b').value);
    const n = parseInt(document.getElementById('tr-n').value);
    const res = trapecio(fx, a, b, n);
    const div = document.getElementById('trapecio-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'n subintervalos', value: n, secondary: true },
      { label: 'h', value: fmtNum(res.h, 8), secondary: true }
    ]));
    plotIntegration(fx, a, b, res.xs, res.ys, res.result, 'trapecio-plot', 'Trapecio Compuesto');
  } catch(e) { setError('tr-error', 'Error: ' + e.message); }
}

function solveNewtonCotes() {
  clearError('nc-error');
  try {
    const fx = document.getElementById('nc-fx').value;
    const a = parseFloat(document.getElementById('nc-a').value);
    const b = parseFloat(document.getElementById('nc-b').value);
    const orden = parseInt(document.getElementById('nc-orden').value);
    const res = newtonCotes(fx, a, b, orden);
    if (res.error) return setError('nc-error', res.error);
    const nombres = {1:'Trapecio (orden 1)', 2:'Simpson 1/3 (orden 2)', 3:'Simpson 3/8 (orden 3)', 4:'Boole (orden 4)'};
    const div = document.getElementById('newtonCotes-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'Regla', value: nombres[orden] || `Orden ${orden}`, secondary: true },
      { label: 'Fórmula', value: res.formula, secondary: true },
      { label: 'h', value: fmtNum(res.h, 8), secondary: true }
    ]));
    div.appendChild(makeIterTable(['i', 'xᵢ', 'f(xᵢ)'],
      res.table.map(r => [r.i, r.x, r.fx])
    ));
    plotIntegrationSimple(fx, a, b, res.pts, res.fpts, res.result, 'newtonCotes-plot', `Newton-Côtes — ${nombres[orden]}`);
  } catch(e) { setError('nc-error', 'Error: ' + e.message); }
}

function solveSimpson13() {
  clearError('s13-error');
  try {
    const fx = document.getElementById('s13-fx').value;
    const a = parseFloat(document.getElementById('s13-a').value);
    const b = parseFloat(document.getElementById('s13-b').value);
    const res = simpsonSimple13(fx, a, b);
    const div = document.getElementById('simpson13-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'f(a)', value: fmtNum(res.fa, 8), secondary: true },
      { label: 'f(mid)', value: fmtNum(res.fm, 8), secondary: true },
      { label: 'f(b)', value: fmtNum(res.fb, 8), secondary: true },
      { label: 'h', value: fmtNum(res.h, 8), secondary: true }
    ]));
    plotIntegrationSimple(fx, a, b, [a, res.mid, b], [res.fa, res.fm, res.fb], res.result, 'simpson13-plot', 'Simpson 1/3 Simple');
  } catch(e) { setError('s13-error', 'Error: ' + e.message); }
}

function solveSimpson38() {
  clearError('s38-error');
  try {
    const fx = document.getElementById('s38-fx').value;
    const a = parseFloat(document.getElementById('s38-a').value);
    const b = parseFloat(document.getElementById('s38-b').value);
    const res = simpsonSimple38(fx, a, b);
    const h = res.h;
    const div = document.getElementById('simpson38-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'f(a)', value: fmtNum(res.fa, 8), secondary: true },
      { label: 'f(a+h)', value: fmtNum(res.f1, 8), secondary: true },
      { label: 'f(a+2h)', value: fmtNum(res.f2, 8), secondary: true },
      { label: 'f(b)', value: fmtNum(res.fb, 8), secondary: true },
      { label: 'h', value: fmtNum(h, 8), secondary: true }
    ]));
    plotIntegrationSimple(fx, a, b, [a, a+h, a+2*h, b], [res.fa, res.f1, res.f2, res.fb], res.result, 'simpson38-plot', 'Simpson 3/8 Simple');
  } catch(e) { setError('s38-error', 'Error: ' + e.message); }
}

function solveSimpson() {
  clearError('simp-error');
  try {
    const fx = document.getElementById('simp-fx').value;
    const a = parseFloat(document.getElementById('simp-a').value);
    const b = parseFloat(document.getElementById('simp-b').value);
    let n = parseInt(document.getElementById('simp-n').value);
    if (n % 2 !== 0) n++;
    const res = simpson(fx, a, b, n);
    const div = document.getElementById('simpson-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'n subintervalos', value: n, secondary: true },
      { label: 'h', value: fmtNum(res.h, 8), secondary: true }
    ]));
    plotIntegration(fx, a, b, res.xs, res.ys, res.result, 'simpson-plot', 'Simpson 1/3 Compuesta');
  } catch(e) { setError('simp-error', 'Error: ' + e.message); }
}

function solveBoole() {
  clearError('boo-error');
  try {
    const fx = document.getElementById('boo-fx').value;
    const a = parseFloat(document.getElementById('boo-a').value);
    const b = parseFloat(document.getElementById('boo-b').value);
    const res = boole(fx, a, b);
    const div = document.getElementById('boole-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 10) },
      { label: 'h', value: fmtNum(res.h, 8), secondary: true },
      { label: 'Puntos', value: 5, secondary: true }
    ]));
    div.appendChild(makeIterTable(['i', 'xᵢ', 'f(xᵢ)'],
      res.pts.map((x, i) => [i, fmtNum(x, 8), fmtNum(res.fpts[i], 8)])
    ));
    plotIntegrationSimple(fx, a, b, res.pts, res.fpts, res.result, 'boole-plot', 'Regla de Boole');
  } catch(e) { setError('boo-error', 'Error: ' + e.message); }
}

function solveGauss() {
  clearError('gq-error');
  try {
    const fx = document.getElementById('gq-fx').value;
    const a = parseFloat(document.getElementById('gq-a').value);
    const b = parseFloat(document.getElementById('gq-b').value);
    const n = parseInt(document.getElementById('gq-n').value);
    const res = gaussQuadrature(fx, a, b, n);
    if (res.error) return setError('gq-error', res.error);
    const div = document.getElementById('gauss-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: '∫f(x)dx ≈', value: fmtNum(res.result, 12) },
      { label: 'Puntos Gauss', value: n, secondary: true }
    ]));
    div.appendChild(makeIterTable(['i', 'tᵢ', 'wᵢ', 'xᵢ', 'f(xᵢ)', 'wᵢ·f(xᵢ)'],
      res.points.map((p, i) => [i+1, p.t, p.w, p.xi, p.fxi, p.contrib])
    ));
  } catch(e) { setError('gq-error', 'Error: ' + e.message); }
}

// ══════════════════════════════════════════
//   UNIDAD VII — EDO
// ══════════════════════════════════════════

function solveEuler() {
  clearError('eu-error');
  try {
    const ft = document.getElementById('eu-ft').value;
    const t0 = parseFloat(document.getElementById('eu-t0').value);
    const y0 = parseFloat(document.getElementById('eu-y0').value);
    const tf = parseFloat(document.getElementById('eu-tf').value);
    const h  = parseFloat(document.getElementById('eu-h').value);
    const res = eulerMethod(ft, t0, y0, tf, h);
    const div = document.getElementById('euler-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `y(${tf}) ≈`, value: fmtNum(res.result, 10) },
      { label: 'Pasos', value: res.iterations.length - 1, secondary: true },
      { label: 'h', value: h, secondary: true }
    ]));
    div.appendChild(makeIterTable(['n', 't', 'y', "f(t,y)"],
      res.iterations.map(it => [it.n, it.t, it.y, it.ft ?? ''])
    ));
    plotODE(res.iterations, 'euler-plot', 'Euler');
  } catch(e) { setError('eu-error', 'Error: ' + e.message); }
}

function solveEulerMejorado() {
  clearError('em-error');
  try {
    const ft = document.getElementById('em-ft').value;
    const t0 = parseFloat(document.getElementById('em-t0').value);
    const y0 = parseFloat(document.getElementById('em-y0').value);
    const tf = parseFloat(document.getElementById('em-tf').value);
    const h  = parseFloat(document.getElementById('em-h').value);
    
    const res = eulerMejoradoMethod(ft, t0, y0, tf, h);
    
    const div = document.getElementById('eulerMejorado-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `y(${tf}) ≈`, value: fmtNum(res.result, 10) },
      { label: 'Pasos', value: res.iterations.length - 1, secondary: true },
      { label: 'h', value: h, secondary: true }
    ]));
    
    // Mostramos k1 (pendiente inicial), yPred (Euler básico), y k2 (pendiente final)
    div.appendChild(makeIterTable(['n', 't', 'y', 'f(tₙ, yₙ)', 'y* (Pred)', 'f(tₙ₊₁, y*)'],
      res.iterations.map(it => [
        it.n, 
        it.t, 
        it.y, 
        it.k1 !== undefined ? it.k1 : '', 
        it.yPred !== undefined ? it.yPred : '', 
        it.k2 !== undefined ? it.k2 : ''
      ])
    ));
    
    plotODE(res.iterations, 'eulerMejorado-plot', 'Euler Mejorado');
    
  } catch(e) { 
    setError('em-error', 'Error: ' + e.message); 
  }
}


function solveRK4() {
  clearError('rk-error');
  try {
    const ft = document.getElementById('rk-ft').value;
    const t0 = parseFloat(document.getElementById('rk-t0').value);
    const y0 = parseFloat(document.getElementById('rk-y0').value);
    const tf = parseFloat(document.getElementById('rk-tf').value);
    const h  = parseFloat(document.getElementById('rk-h').value);
    const res = rk4Method(ft, t0, y0, tf, h);
    const div = document.getElementById('rk4-results');
    div.innerHTML = '';
    div.appendChild(makeResultCard([
      { label: `y(${tf}) ≈`, value: fmtNum(res.result, 10) },
      { label: 'Pasos', value: res.iterations.length - 1, secondary: true },
      { label: 'h', value: h, secondary: true }
    ]));
    div.appendChild(makeIterTable(['n', 't', 'y', 'k₁', 'k₂', 'k₃', 'k₄'],
      res.iterations.map(it => [it.n, it.t, it.y, it.k1 ?? '', it.k2 ?? '', it.k3 ?? '', it.k4 ?? ''])
    ));
    plotODE(res.iterations, 'rk4-plot', 'Runge-Kutta 4');
  } catch(e) { setError('rk-error', 'Error: ' + e.message); }
}

// ══════════════════════════════════════════
//   INIT
// ══════════════════════════════════════════

window.addEventListener('DOMContentLoaded', () => {
  ['gauss','lu','jac','gs','sor'].forEach(p => {
    const el = document.getElementById(`${p}-n`);
    if (el) buildMatrixInput(p);
  });
});