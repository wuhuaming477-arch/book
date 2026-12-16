/* 卷五：互動實驗室。書的 data/labs.js 提供 LABS = [{ id, title, desc, tag, nodeId, mount(body, kit) }] */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { esc } = EBOOK.utils;

  function cssVar(name) {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#38bdf8';
  }

  function createKit(body) {
    const stage = document.createElement('div');
    stage.className = 'lab-canvas-wrap';
    const controls = document.createElement('div');
    controls.className = 'lab-controls';
    const readout = document.createElement('div');
    readout.className = 'lab-readout';
    body.append(stage, controls, readout);

    const kit = {
      stage,
      controls,
      readout,
      cssVar,
      canvas(width, height) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cv = document.createElement('canvas');
        cv.width = Math.round(width * dpr);
        cv.height = Math.round(height * dpr);
        cv.style.width = `${width}px`;
        cv.style.height = `${height}px`;
        const ctx = cv.getContext('2d');
        ctx.scale(dpr, dpr);
        stage.appendChild(cv);
        return { el: cv, ctx, w: width, h: height };
      },
      svg(html, width, height) {
        const wrap = document.createElement('div');
        wrap.innerHTML = html.trim();
        const el = wrap.firstElementChild;
        if (width && height) {
          el.setAttribute('viewBox', `0 0 ${width} ${height}`);
          el.setAttribute('width', width);
          el.setAttribute('height', height);
        }
        stage.appendChild(el);
        return el;
      },
      slider(opts) {
        const wrap = document.createElement('div');
        wrap.className = 'slider-row';
        wrap.style.marginBottom = '0';
        const id = `lab-slider-${Math.random().toString(36).slice(2, 8)}`;
        wrap.innerHTML = `
          <div class="slider-head">
            <span class="slider-name">${esc(opts.label)}</span>
            <span class="slider-val" id="${id}-val">${opts.value}${opts.unit || ''}</span>
          </div>
          ${opts.hint ? `<div class="slider-hint">${esc(opts.hint)}</div>` : ''}
          <input type="range" min="${opts.min}" max="${opts.max}" step="${opts.step || 1}" value="${opts.value}" />`;
        controls.appendChild(wrap);
        const input = wrap.querySelector('input');
        const valEl = wrap.querySelector(`#${id}-val`);
        const api = {
          el: wrap,
          get: () => Number(input.value),
          set(v, silent) {
            input.value = v;
            valEl.textContent = `${v}${opts.unit || ''}`;
            if (!silent && opts.onInput) opts.onInput(Number(v));
          },
        };
        input.addEventListener('input', () => {
          valEl.textContent = `${input.value}${opts.unit || ''}`;
          if (opts.onInput) opts.onInput(Number(input.value));
        });
        return api;
      },
      button(label, onClick) {
        const b = document.createElement('button');
        b.className = 'btn';
        b.textContent = label;
        b.addEventListener('click', onClick);
        controls.appendChild(b);
        return b;
      },
      stat(label, value) {
        const el = document.createElement('div');
        el.className = 'stat';
        el.innerHTML = `<div class="stat-num">${esc(value == null ? '' : String(value))}</div><div class="stat-label">${esc(label)}</div>`;
        readout.appendChild(el);
        const num = el.querySelector('.stat-num');
        return { el, set(v) { num.textContent = v; } };
      },
      note(text) {
        const el = document.createElement('div');
        el.className = 'lab-note';
        el.textContent = text;
        body.appendChild(el);
        return el;
      },
    };
    return kit;
  }

  function mount(main) {
    const labs = EBOOK.data.labs || [];
    const root = main.querySelector('#lab-root');
    if (!root) return;
    const lab = labs.find((l) => l.id === EBOOK.state.labId);
    if (!lab) {
      root.innerHTML = '';
      return;
    }
    root.innerHTML = `
      <div class="lab-stage">
        <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap">
          <div>
            <div style="font:600 11px/1 var(--font-mono);color:var(--muted)">${esc(lab.tag || '互動實驗室')}${lab.nodeId ? ` · 對應節點 ${esc(lab.nodeId)}` : ''}</div>
            <div style="font-size:18px;font-weight:700;margin:8px 0 6px">${esc(lab.title)}</div>
            <div style="font-size:13.5px;color:var(--muted);line-height:1.8;max-width:70ch">${esc(lab.desc || '')}</div>
          </div>
          <div style="display:flex;gap:6px">
            ${lab.nodeId ? `<button class="btn" data-act="openNode" data-node="${lab.nodeId}">${EBOOK.icon('book-open')}<span>讀對應節</span></button>` : ''}
            <button class="btn" data-act="closeLab">${EBOOK.icon('x')}<span>收起</span></button>
          </div>
        </div>
        <div id="lab-body" style="margin-top:16px"></div>
      </div>`;
    const body = root.querySelector('#lab-body');
    try {
      lab.mount(body, createKit(body));
    } catch (err) {
      console.error(err);
      body.innerHTML = `<div class="empty">實驗室載入失敗：${esc(err.message)}</div>`;
    }
    if (window.lucide) window.lucide.createIcons();
  }

  EBOOK.labs = { mount };
  EBOOK.on('closeLab', () => EBOOK.setState({ labId: null }, { scroll: false }));
})();
