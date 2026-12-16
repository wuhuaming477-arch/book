/* 語音朗讀（Web Speech API）：劃詞朗讀、單句朗讀、整段播放。語速與音色存在閱讀設定，離線可用、不需金鑰 */
(function () {
  'use strict';
  const EBOOK = window.EBOOK;
  const { toast } = EBOOK.utils;

  const synth = window.speechSynthesis || null;
  const st = { voices: [], token: 0, playing: false, onVoices: [] };

  function refreshVoices() {
    if (!synth) return;
    try {
      st.voices = synth.getVoices() || [];
    } catch {
      st.voices = [];
    }
    for (const fn of st.onVoices) fn();
  }

  if (synth) {
    refreshVoices();
    if (typeof synth.addEventListener === 'function') synth.addEventListener('voiceschanged', refreshVoices);
    else synth.onvoiceschanged = refreshVoices;
  }

  function enVoices() {
    return st.voices.filter((v) => /^en([-_]|$)/i.test(v.lang || ''));
  }

  function pickVoice() {
    const want = EBOOK.settings.ttsVoice;
    if (want) {
      const hit = st.voices.find((v) => v.voiceURI === want);
      if (hit) return hit;
    }
    const en = enVoices();
    const us = en.filter((v) => /en[-_]US/i.test(v.lang));
    const nice = us.find((v) => /natural|neural|google|samantha|aria|jenny|guy|alex/i.test(v.name));
    return nice || us[0] || en[0] || null;
  }

  function rate() {
    const r = Number(EBOOK.settings.ttsRate);
    return Number.isFinite(r) && r > 0 ? r : 1;
  }

  // Chrome 對過長的 utterance 會在中途被截斷，因此依句切成小段
  function chunk(text) {
    const clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    if (clean.length <= 180) return [clean];
    const parts = clean.match(/[^.!?]+[.!?]*\s*/g) || [clean];
    const out = [];
    let cur = '';
    for (const p of parts) {
      if ((cur + p).length > 180 && cur) {
        out.push(cur.trim());
        cur = p;
      } else {
        cur += p;
      }
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function stop() {
    st.token += 1;
    st.playing = false;
    if (synth) {
      try {
        synth.cancel();
      } catch {
        /* 忽略 */
      }
    }
    document.querySelectorAll('.dlg-line.speaking').forEach((el) => el.classList.remove('speaking'));
  }

  function speakOnce(text, token) {
    return new Promise((resolve) => {
      if (!synth || token !== st.token) return resolve(false);
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en-US';
      u.rate = rate();
      const v = pickVoice();
      if (v) u.voice = v;
      let done = false;
      // 沒有語音包或被系統吞掉時，onend 不會觸發；用字數估時長當保險，避免整段播放卡死
      const timer = setTimeout(() => {
        try {
          synth.cancel();
        } catch {
          /* 忽略 */
        }
        finish(false);
      }, Math.max(5000, Math.round((text.length * 110) / rate())));
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        resolve(ok);
      };
      u.onend = () => finish(true);
      u.onerror = () => finish(false);
      synth.speak(u);
    });
  }

  async function speak(text) {
    if (!synth) {
      toast('這個瀏覽器不支援語音朗讀');
      return false;
    }
    stop();
    const token = st.token;
    st.playing = true;
    for (const part of chunk(text)) {
      if (token !== st.token) return false;
      await speakOnce(part, token);
    }
    if (token === st.token) st.playing = false;
    return true;
  }

  // lines: [{ text, el }]，逐句播放並高亮目前那句
  async function speakLines(lines, opts) {
    if (!synth) {
      toast('這個瀏覽器不支援語音朗讀');
      return;
    }
    stop();
    const token = st.token;
    st.playing = true;
    const gap = (opts && opts.gap) || 260;
    for (let i = 0; i < lines.length; i++) {
      if (token !== st.token) return;
      const item = lines[i];
      if (opts && opts.onLine) opts.onLine(item, i);
      if (item.el) item.el.classList.add('speaking');
      for (const part of chunk(item.text)) {
        if (token !== st.token) break;
        await speakOnce(part, token);
      }
      if (item.el) item.el.classList.remove('speaking');
      if (token !== st.token) return;
      await new Promise((r) => setTimeout(r, gap));
    }
    if (token === st.token) {
      st.playing = false;
      if (opts && opts.onDone) opts.onDone();
    }
  }

  EBOOK.speech = {
    get available() {
      return !!synth;
    },
    get playing() {
      return st.playing;
    },
    speak,
    speakLines,
    stop,
    voices: enVoices,
    pickVoice,
    rate,
    onVoices(fn) {
      st.onVoices.push(fn);
    },
  };
})();
