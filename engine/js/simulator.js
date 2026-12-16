/* 卷四：假設探針模擬器（通用）。書的 data 提供 SIM.sliders / attractors / presets / weights(values) */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc } = EBOOK.utils;

  const values = {};
  let root = null;

  function sim() {
    return EBOOK.data.sim;
  }

  function initValues() {
    const s = sim();
    if (!s) return;
    for (const sl of s.sliders) {
      if (values[sl.id] == null) values[sl.id] = sl.default != null ? sl.default : 50;
    }
  }

  function probabilities() {
    const s = sim();
    const raw = typeof s.weights === 'function' ? s.weights(Object.assign({}, values)) : {};
    const total = s.attractors.reduce((acc, a) => acc + Math.max(0, Number(raw[a.id]) || 0), 0) || 1;
    return s.attractors.map((a) => ({ attractor: a, p: Math.max(0, Number(raw[a.id]) || 0) / total }));
  }

  function dominant() {
    return probabilities().slice().sort((a, b) => b.p - a.p)[0];
  }

  function radarSvg(sliders) {
    const n = sliders.length;
    const size = 300;
    const cx = size / 2;
    const cy = size / 2;
    const r = 100;
    const angle = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
    const pt = (i, ratio) => [cx + Math.cos(angle(i)) * r * ratio, cy + Math.sin(angle(i)) * r * ratio];

    let rings = '';
    for (const k of [0.25, 0.5, 0.75, 1]) {
      rings += `<polygon points="${sliders.map((_, i) => pt(i, k).map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="var(--border)" stroke-width="1"></polygon>`;
    }
    let axes = '';
    sliders.forEach((sl, i) => {
      const [x, y] = pt(i, 1);
      const [lx, ly] = pt(i, 1.22);
      const anchor = Math.abs(lx - cx) < 6 ? 'middle' : lx > cx ? 'start' : 'end';
      axes += `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--border)" stroke-width="1"></line>
        <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" font-size="11" text-anchor="${anchor}" fill="var(--muted)">${esc(sl.shortName || sl.name)}</text>`;
    });
    const shape = sliders
      .map((sl, i) => pt(i, Math.max(0, Math.min(100, values[sl.id])) / 100).map((v) => v.toFixed(1)).join(','))
      .join(' ');
    const dots = sliders
      .map((sl, i) => {
        const [x, y] = pt(i, Math.max(0, Math.min(100, values[sl.id])) / 100);
        return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="var(--accent)"></circle>`;
      })
      .join('');
    return `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="假設雷達圖">${rings}${axes}
      <polygon points="${shape}" fill="var(--accent)" fill-opacity="0.22" stroke="var(--accent)" stroke-width="2"></polygon>${dots}</svg>`;
  }

  function renderDynamic() {
    const s = sim();
    const probs = probabilities();
    const top = probs.slice().sort((a, b) => b.p - a.p)[0];
    const radar = document.getElementById('sim-radar');
    const bars = document.getElementById('sim-bars');
    const box = document.getElementById('sim-attractor');
    if (radar) radar.innerHTML = radarSvg(s.sliders);
    if (bars) {
      bars.innerHTML = probs
        .slice()
        .sort((a, b) => b.p - a.p)
        .map(({ attractor, p }) => {
          const pct = Math.round(p * 100);
          const color = attractor.color || 'var(--accent)';
          return `<div class="prob-row">
            <div class="prob-head"><span>${esc(attractor.name)}</span><span style="font:600 12px/1 var(--font-mono);color:${color}">${pct}%</span></div>
            <div class="prob-bar"><div class="prob-fill" style="width:${pct}%;background:${color}"></div></div>
          </div>`;
        })
        .join('');
    }
    if (box && top) {
      const a = top.attractor;
      box.innerHTML = `
        <div style="font:600 10.5px/1 var(--font-mono);color:var(--muted);letter-spacing:.08em">主導結論 · ${Math.round(top.p * 100)}%</div>
        <div class="attractor-name" style="margin-top:8px">${esc(a.name)}</div>
        <div class="attractor-kv"><b>形態：</b>${esc(a.form || '')}</div>
        <div class="attractor-kv"><b>成立條件：</b>${esc(a.legitimacy || '')}</div>
        <div class="attractor-kv"><b>個體處境：</b>${esc(a.agency || '')}</div>`;
    }
    document.querySelectorAll('[data-sim-val]').forEach((el) => {
      el.textContent = values[el.dataset.simVal];
    });
  }

  function mount(main) {
    const s = sim();
    if (!s) return;
    initValues();
    root = main.querySelector('#sim-root');
    if (!root) return;
    root.innerHTML = `
      <div class="card pad-lg">
        <div class="preset-row">
          ${(s.presets || [])
            .map((p, i) => `<button class="btn" data-act="simPreset" data-idx="${i}">${esc(p.name)}</button>`)
            .join('')}
        </div>
        <div class="sim-layout">
          <div>
            ${s.sliders
              .map(
                (sl) => `
              <div class="slider-row">
                <div class="slider-head">
                  <span class="slider-name">${esc(sl.name)}</span>
                  <span class="slider-val" data-sim-val="${sl.id}">${values[sl.id]}</span>
                </div>
                ${sl.hint ? `<div class="slider-hint">${esc(sl.hint)}</div>` : ''}
                <input type="range" min="0" max="100" step="1" value="${values[sl.id]}" data-sim-slider="${sl.id}" />
              </div>`
              )
              .join('')}
          </div>
          <div>
            <div class="lab-canvas-wrap" id="sim-radar" style="display:grid;place-items:center"></div>
            <div style="margin-top:14px" id="sim-bars"></div>
            <div class="attractor-box" id="sim-attractor"></div>
          </div>
        </div>
        ${s.note ? `<div class="lab-note">${esc(s.note)}</div>` : ''}
      </div>
    `;
    root.querySelectorAll('[data-sim-slider]').forEach((input) => {
      input.addEventListener('input', (e) => {
        values[input.dataset.simSlider] = Number(e.target.value);
        renderDynamic();
      });
    });
    renderDynamic();
  }

  EBOOK.simulator = {
    mount,
    snapshot() {
      const s = sim();
      if (!s) return null;
      const top = dominant();
      return {
        sliders: s.sliders.map((sl) => ({ name: sl.name, value: values[sl.id] })),
        dominant: top ? { name: top.attractor.name, p: top.p } : null,
      };
    },
  };

  EBOOK.on('simPreset', (el) => {
    const s = sim();
    const preset = (s.presets || [])[Number(el.dataset.idx)];
    if (!preset) return;
    Object.assign(values, preset.values);
    document.querySelectorAll('[data-sim-slider]').forEach((input) => {
      input.value = values[input.dataset.simSlider];
    });
    renderDynamic();
  });
})();
