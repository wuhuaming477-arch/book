window.BOOK = window.BOOK || {};

/* 互動實驗室：語域滑桿 / 禮貌策略 / 聽力辨義。
   全部純前端、確定性、無外部依賴；滑桿變動只更新文字與重畫 canvas，不重建 DOM。 */

(function () {
  "use strict";

  const UI_FONT = "\"Segoe UI\",\"PingFang TC\",\"Microsoft JhengHei\",\"Noto Sans CJK TC\",system-ui,sans-serif";
  const MONO_FONT = "\"Cascadia Mono\",Consolas,\"SF Mono\",Menlo,monospace";

  function stageWidth(body, min, max) {
    const raw = body && body.clientWidth ? body.clientWidth - 2 : max;
    return Math.max(min, Math.min(max, Math.round(raw)));
  }

  // 讓 canvas 在窄容器下等比縮放，不變形
  function softCanvas(kit, w, h) {
    const c = kit.canvas(w, h);
    c.el.style.width = "100%";
    c.el.style.height = "auto";
    c.el.style.maxWidth = w + "px";
    return c;
  }

  // 顏色優先讀佈景變數；kit 沒有提供時退回固定色
  function tone(kit, name, fallback) {
    if (kit && typeof kit.cssVar === "function") {
      const v = kit.cssVar(name);
      if (v) return v;
    }
    return fallback;
  }

  function tones(kit) {
    return {
      accent: tone(kit, "--accent", "#38bdf8"),
      soft: tone(kit, "--bg-soft", "#10141d"),
      muted: tone(kit, "--muted", "#8f9bb0"),
      text: tone(kit, "--text", "#e7eaf0"),
      border: tone(kit, "--border", "rgba(148,163,184,0.18)"),
      critical: tone(kit, "--critical", "#f43f5e"),
      paradigm: tone(kit, "--paradigm", "#34d399"),
    };
  }

  // 建立一個文字面板（放在 stage 裡），回傳可更新的節點
  function panel(kit, title) {
    const box = document.createElement("div");
    box.style.border = "1px solid var(--border)";
    box.style.borderRadius = "12px";
    box.style.background = "var(--bg-soft)";
    box.style.padding = "14px 16px";
    box.style.marginTop = "12px";
    kit.stage.appendChild(box);

    const head = document.createElement("div");
    head.style.font = "600 11px/1 var(--font-mono)";
    head.style.color = "var(--muted)";
    head.style.letterSpacing = ".06em";
    head.textContent = title;
    box.appendChild(head);

    function line(size, color, weight, marginTop) {
      const d = document.createElement("div");
      d.style.fontSize = size;
      d.style.color = color;
      d.style.fontWeight = weight || "400";
      d.style.marginTop = marginTop;
      d.style.lineHeight = "1.7";
      box.appendChild(d);
      return d;
    }

    return { box: box, head: head, line: line };
  }

  function bar(ctx, t, label, value, y, labelW, trackW) {
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.font = "11px " + UI_FONT;
    ctx.fillStyle = t.muted;
    ctx.fillText(label, labelW - 8, y);

    ctx.fillStyle = "rgba(148,163,184,0.16)";
    ctx.fillRect(labelW, y - 6, trackW, 12);
    ctx.fillStyle = t.accent;
    ctx.fillRect(labelW, y - 6, Math.max(1, (trackW * value) / 100), 12);

    ctx.textAlign = "left";
    ctx.font = "600 11px " + MONO_FONT;
    ctx.fillStyle = t.text;
    ctx.fillText(Math.round(value) + "／100", labelW + trackW + 8, y);
  }

  /* =========================================================
     Lab 1：語域滑桿
     ========================================================= */
  const REGISTER_TAGS = ["極 casual", "casual", "neutral", "formal", "極 formal"];

  const REGISTER_INTENTS = [
    {
      label: "請對方小聲一點",
      zh: "在公共場合請對方降低音量",
      levels: [
        {
          en: "Hey, keep it down a bit?",
          place: "室友、熟朋友、一起看球賽的同學",
          heard: "親近的提醒，帶一點玩笑成分；對陌生人用會被聽成嗆聲。",
          distance: 15,
          risk: 62,
        },
        {
          en: "Sorry, could you keep it down a little?",
          place: "咖啡店鄰桌、同車乘客、飯店走廊",
          heard: "一般人的請求，帶抱歉但不失禮；對方多半會立刻降低音量。",
          distance: 35,
          risk: 28,
        },
        {
          en: "Excuse me, would you mind lowering your voice a bit?",
          place: "圖書館、餐廳、辦公室",
          heard: "標準的公共請求：既沒有攻擊性，也沒有把責任推給對方。",
          distance: 50,
          risk: 14,
        },
        {
          en: "I'm sorry to bother you, but would you mind speaking a little more quietly?",
          place: "正式餐廳、會議中、對長輩或主管",
          heard: "客氣但明顯在要求；對方會照做，也會記住你把話講得很重。",
          distance: 72,
          risk: 10,
        },
        {
          en: "I apologize for the interruption, but I would be grateful if we could keep the volume down.",
          place: "正式宴會、學術研討會、對不熟的長輩",
          heard: "距離感很重、像在寫信；熟人之間用會被聽成你在生氣。",
          distance: 90,
          risk: 22,
        },
      ],
    },
    {
      label: "請對方等一下",
      zh: "自己還沒準備好，請對方稍等",
      levels: [
        {
          en: "Hang on a sec.",
          place: "熟人、家人、一起排隊的朋友",
          heard: "親近的暫停訊號；對陌生人用會被聽成不耐煩。",
          distance: 12,
          risk: 55,
        },
        {
          en: "Give me a second, okay?",
          place: "同事、同學、櫃檯後面的店員",
          heard: "輕鬆的請求，但把選擇權拿走了；對方通常還是會等。",
          distance: 30,
          risk: 32,
        },
        {
          en: "Could you give me just a moment?",
          place: "客服、醫護、任何正在處理你事情的人",
          heard: "標準的等待請求，把對方的時間算進去了。",
          distance: 48,
          risk: 12,
        },
        {
          en: "Would you mind waiting for just a moment?",
          place: "正式櫃檯、對長輩、跨部門的同事",
          heard: "把負擔講出來；對方會覺得被尊重，但也會覺得你動作慢。",
          distance: 68,
          risk: 9,
        },
        {
          en: "I would be grateful if you could bear with me for just a moment.",
          place: "正式場合、對不熟的長輩或客戶",
          heard: "距離感很重；用在日常小事上會被聽成你在拖延。",
          distance: 88,
          risk: 20,
        },
      ],
    },
    {
      label: "婉拒一個邀約",
      zh: "不想去，但不想傷到關係",
      levels: [
        {
          en: "Can't make it, sorry.",
          place: "熟朋友、同事、群組裡的邀約",
          heard: "直接但不傷感情；對不熟的人用會被聽成敷衍。",
          distance: 18,
          risk: 48,
        },
        {
          en: "Ah, I can't tonight. Rain check?",
          place: "朋友聚會、同事的非正式邀約",
          heard: "熟人的拒絕加上補償，對方會覺得你還想再約一次。",
          distance: 30,
          risk: 18,
        },
        {
          en: "Thanks so much for asking, but I can't make it this time.",
          place: "同事、鄰居、不太熟的朋友",
          heard: "把肯定放在前面的標準婉拒，關係不會受損。",
          distance: 52,
          risk: 10,
        },
        {
          en: "I would love to, but I already have plans that evening.",
          place: "主管、客戶、正式社交場合",
          heard: "先肯定再拒絕；對方會接受，但不會再追問細節。",
          distance: 70,
          risk: 8,
        },
        {
          en: "I really appreciate the invitation, but I'm afraid I have a prior commitment that evening.",
          place: "正式宴會、對長輩或客戶",
          heard: "措辭完整、距離感重；熟人之間用會被聽成你在疏遠。",
          distance: 90,
          risk: 16,
        },
      ],
    },
  ];

  function labRegister(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 196;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;
    const t = tones(kit);

    const st = { intent: 0, value: 50 };
    const sTag = kit.stat("目前語域", "neutral");
    const sWords = kit.stat("句長", "—");
    const sDist = kit.stat("距離感", "—");
    const sRisk = kit.stat("被聽成不友善", "—");

    const p = panel(kit, "同一個意圖，換一種說法");
    const intentLine = p.line("13px", "var(--muted)", "400", "8px");
    const enLine = p.line("18px", "var(--text)", "600", "8px");
    const placeLine = p.line("13.5px", "var(--text-soft)", "400", "10px");
    const heardLine = p.line("13.5px", "var(--text-soft)", "400", "6px");

    kit.slider({
      label: "語域位置（0 casual ↔ 100 formal）",
      min: 0,
      max: 100,
      step: 5,
      value: st.value,
      hint: "拖動滑桿，同一句話會換成不同語域的說法；右邊的兩個數值會跟著改變。",
      onInput(v) {
        st.value = v;
        draw();
      },
    });
    kit.button("換一個意圖", () => {
      st.intent = (st.intent + 1) % REGISTER_INTENTS.length;
      draw();
    });

    kit.note(
      "該觀察什麼：把滑桿從最左拖到最右，句子會從「Hey, keep it down a bit?」一路變成「I would be grateful if we could keep the volume down」。注意距離感一路上升，但被聽成不友善的風險卻是兩頭高、中間低——太隨便會被聽成嗆聲，太正式會被聽成在生氣。真正要練的是判斷場合落在哪一格，而不是把每一句都推到最安全的中間。"
    );

    function levelOf(v) {
      return Math.max(0, Math.min(4, Math.round(v / 25)));
    }

    function draw() {
      const item = REGISTER_INTENTS[st.intent];
      const idx = levelOf(st.value);
      const lv = item.levels[idx];
      const words = lv.en.split(" ").length;

      intentLine.textContent = "意圖：" + item.zh;
      enLine.textContent = lv.en;
      placeLine.textContent = "適用場合：" + lv.place;
      heardLine.textContent = "被聽成：" + lv.heard;

      sTag.set(REGISTER_TAGS[idx]);
      sWords.set(words + " 個詞");
      sDist.set(Math.round(lv.distance) + "／100");
      sRisk.set(Math.round(lv.risk) + "／100");

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = t.soft;
      ctx.fillRect(0, 0, W, H);

      const x0 = 44;
      const x1 = W - 44;
      const y = 48;

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillStyle = t.text;
      ctx.fillText("語域軸：同一個意圖的五種說法", 14, 20);

      ctx.strokeStyle = t.border;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, y + 0.5);
      ctx.lineTo(x1, y + 0.5);
      ctx.stroke();

      for (let i = 0; i < 5; i += 1) {
        const x = x0 + ((x1 - x0) * i) / 4;
        const active = i === idx;
        ctx.fillStyle = active ? t.accent : t.muted;
        ctx.beginPath();
        ctx.arc(x, y, active ? 6 : 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = (active ? "600 " : "") + "11px " + UI_FONT;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = active ? t.text : t.muted;
        ctx.fillText(REGISTER_TAGS[i], x, y + 12);
      }

      const mx = x0 + ((x1 - x0) * st.value) / 100;
      ctx.fillStyle = t.accent;
      ctx.beginPath();
      ctx.moveTo(mx, y - 8);
      ctx.lineTo(mx - 6, y - 20);
      ctx.lineTo(mx + 6, y - 20);
      ctx.closePath();
      ctx.fill();

      const labelW = 86;
      const trackW = Math.max(60, W - labelW - 76);
      bar(ctx, t, "距離感", lv.distance, 112, labelW, trackW);
      bar(ctx, t, "誤判風險", lv.risk, 142, labelW, trackW);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = t.muted;
      ctx.fillText("風險呈兩頭高、中間低：太隨便被聽成嗆聲，太正式被聽成在生氣。", 14, 180);
    }

    draw();
  }

  /* =========================================================
     Lab 2：禮貌策略
     ========================================================= */
  const POLITE_SCENES = [
    {
      label: "催一份報告",
      zh: "請同事在期限前把報告給你",
      levels: [
        {
          en: "Send me the report by Friday.",
          read: "命令。對方會照做，但會記住你是用什麼口氣講的。",
          when: "只適合你自己有權限、而且對方先前已經答應過的情況。",
          threat: 92,
          accept: 58,
        },
        {
          en: "Please send me the report by Friday.",
          read: "加了 please 仍然是命令，客氣只加了一層皮。",
          when: "對下屬，或已經有默契的同事。",
          threat: 78,
          accept: 64,
        },
        {
          en: "Could you send me the report by Friday?",
          read: "把命令變成徵詢，對方保有說不的空間。",
          when: "對平輩同事、跨部門的夥伴。",
          threat: 55,
          accept: 78,
        },
        {
          en: "Would you mind sending me the report by Friday?",
          read: "把負擔講出來，對方會覺得你知道這件事要花他的時間。",
          when: "對平輩或下屬，尤其是事情有點麻煩的時候。",
          threat: 42,
          accept: 84,
        },
        {
          en: "I was wondering if you could send me the report by Friday.",
          read: "試探語氣，對方不必立刻答應，可以先看一下自己的行程。",
          when: "對不熟的同事、跨團隊，或者你不確定對方忙不忙。",
          threat: 28,
          accept: 80,
        },
        {
          en: "Sorry to bug you. Any chance you could send me the report by Friday? No rush if that's tight.",
          read: "把期限鬆綁，對方反而更可能優先處理；但句長變長，講久了會被聽成在討好。",
          when: "關係需要維護，或者你之前已經催過一次。",
          threat: 16,
          accept: 88,
        },
      ],
    },
    {
      label: "請房東修東西",
      zh: "廚房水槽漏水，需要對方來處理",
      levels: [
        {
          en: "Fix the leak in the kitchen.",
          read: "命令。房東會照做，但下次報修會被排到比較後面。",
          when: "只適合合約明文寫著房東負責、而且你已經通知過一次的情況。",
          threat: 90,
          accept: 55,
        },
        {
          en: "Please fix the leak in the kitchen.",
          read: "加了 please 仍然是命令，客氣有限。",
          when: "對已經有默契的房東或管理員。",
          threat: 76,
          accept: 62,
        },
        {
          en: "Could you take a look at the leak in the kitchen?",
          read: "把請求包成徵詢；對方可以先排時間，不會覺得被指責。",
          when: "一般報修，對不熟的房東或管理公司。",
          threat: 52,
          accept: 76,
        },
        {
          en: "Would you mind taking a look at the kitchen leak when you get a chance?",
          read: "把對方的時間算進去，對方會覺得你講道理。",
          when: "非急件，而且對方手上還有其他事。",
          threat: 40,
          accept: 82,
        },
        {
          en: "I was wondering if you might be able to take a look at the leak in the kitchen.",
          read: "試探語氣；缺點是急件會被延後，漏水三天後才有人來。",
          when: "關係還要維持，但事情不急。",
          threat: 26,
          accept: 78,
        },
        {
          en: "Sorry to bother you. The kitchen sink is leaking. Any chance you could take a look when you have a moment?",
          read: "先講事實再請求，對方容易答應；但「when you have a moment」會讓急件失去急迫性。",
          when: "需要對方長期配合，或者你不想把關係弄僵。",
          threat: 15,
          accept: 86,
        },
      ],
    },
    {
      label: "借一個東西",
      zh: "手機快沒電，想借對方的充電線",
      levels: [
        {
          en: "Lend me your charger.",
          read: "命令。對方會借，但會覺得你把東西當成自己的。",
          when: "只適合很熟、而且對方一定會借的情況。",
          threat: 88,
          accept: 50,
        },
        {
          en: "Please lend me your charger.",
          read: "加了 please 仍然是命令。",
          when: "對熟人或同事。",
          threat: 72,
          accept: 58,
        },
        {
          en: "Could I borrow your charger for a bit?",
          read: "標準的借用請求，把選擇權留給對方。",
          when: "對同事、同學，任何你不確定對方意願的人。",
          threat: 48,
          accept: 80,
        },
        {
          en: "Would you mind if I borrowed your charger for a little while?",
          read: "把佔用的時間講清楚，對方比較容易答應。",
          when: "要借久一點，或者對方手上正在用。",
          threat: 36,
          accept: 84,
        },
        {
          en: "I was wondering if I could possibly borrow your charger for a bit.",
          read: "試探語氣；對熟人有點生分，對陌生人剛好。",
          when: "對不熟的人，或者你不確定對方有沒有多的。",
          threat: 24,
          accept: 76,
        },
        {
          en: "Sorry to bother you. Any chance I could borrow your charger for a few minutes? No worries if you need it.",
          read: "連退路都給了，對方幾乎一定會借；但太長的鋪陳會讓小事變成大事。",
          when: "對陌生人，或者你已經麻煩過對方一次。",
          threat: 14,
          accept: 88,
        },
      ],
    },
  ];

  function labPoliteness(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 236;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;
    const t = tones(kit);

    const st = { scene: 0, value: 40 };
    const sLevel = kit.stat("緩衝程度", "—");
    const sWords = kit.stat("句長", "—");
    const sThreat = kit.stat("面子威脅", "—");
    const sAccept = kit.stat("預估達成率", "—");

    const p = panel(kit, "把命令句改寫成請求");
    const sceneLine = p.line("13px", "var(--muted)", "400", "8px");
    const enLine = p.line("18px", "var(--text)", "600", "8px");
    const readLine = p.line("13.5px", "var(--text-soft)", "400", "10px");
    const whenLine = p.line("13.5px", "var(--text-soft)", "400", "6px");

    kit.slider({
      label: "緩衝程度（0 命令 ↔ 100 高度緩衝）",
      min: 0,
      max: 100,
      step: 5,
      value: st.value,
      hint: "緩衝越高，句子越長、面子威脅越低，但超過某個點之後達成率會開始下滑。",
      onInput(v) {
        st.value = v;
        draw();
      },
    });
    kit.button("換一個情境", () => {
      st.scene = (st.scene + 1) % POLITE_SCENES.length;
      draw();
    });

    kit.note(
      "該觀察什麼：把滑桿從最左拉到最右，你會看到兩條線朝相反方向走——面子威脅一路下降，預估達成率卻是先升後降。也就是說，緩衝不是越多越好：加到第五格時句子已經像在討好，對方反而會懷疑你是不是在要別的東西。真正要練的是停在「對方聽得懂你要什麼、又不必覺得被命令」的那一格，而且那一格會隨關係與事情的大小移動。"
    );

    function levelOf(v) {
      return Math.max(0, Math.min(5, Math.round(v / 20)));
    }

    function draw() {
      const scene = POLITE_SCENES[st.scene];
      const idx = levelOf(st.value);
      const lv = scene.levels[idx];
      const words = lv.en.split(" ").length;

      sceneLine.textContent = "情境：" + scene.zh;
      enLine.textContent = lv.en;
      readLine.textContent = "對方可能的解讀：" + lv.read;
      whenLine.textContent = "什麼時候用：" + lv.when;

      sLevel.set(idx + "／5");
      sWords.set(words + " 個詞");
      sThreat.set(Math.round(lv.threat) + "／100");
      sAccept.set(Math.round(lv.accept) + "／100");

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = t.soft;
      ctx.fillRect(0, 0, W, H);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillStyle = t.text;
      ctx.fillText("緩衝程度對上兩個結果", 14, 20);

      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = t.accent;
      ctx.fillText("● 預估達成率", 14, 40);
      ctx.fillStyle = t.critical;
      ctx.fillText("● 面子威脅", 106, 40);

      const x0 = 40;
      const x1 = W - 18;
      const yTop = 58;
      const yBot = H - 40;
      const yOf = (v) => yBot - ((yBot - yTop) * v) / 100;
      const xOf = (i) => x0 + ((x1 - x0) * i) / 5;

      ctx.strokeStyle = t.border;
      ctx.lineWidth = 1;
      ctx.font = "10px " + MONO_FONT;
      ctx.fillStyle = t.muted;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let g = 0; g <= 2; g += 1) {
        const v = g * 50;
        const y = yOf(v);
        ctx.beginPath();
        ctx.moveTo(x0, y + 0.5);
        ctx.lineTo(x1, y + 0.5);
        ctx.stroke();
        ctx.fillText(String(v), x0 - 6, y);
      }

      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      for (let i = 0; i <= 5; i += 1) {
        ctx.fillStyle = i === idx ? t.text : t.muted;
        ctx.fillText("第 " + i + " 格", xOf(i), yBot + 6);
      }

      // 目前位置
      ctx.strokeStyle = t.accent;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(xOf(idx) + 0.5, yTop);
      ctx.lineTo(xOf(idx) + 0.5, yBot);
      ctx.stroke();
      ctx.setLineDash([]);

      function curve(key, color) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i <= 5; i += 1) {
          const x = xOf(i);
          const y = yOf(scene.levels[i][key]);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        for (let i = 0; i <= 5; i += 1) {
          const x = xOf(i);
          const y = yOf(scene.levels[i][key]);
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, y, i === idx ? 5 : 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      curve("accept", t.accent);
      curve("threat", t.critical);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = t.muted;
      ctx.fillText("橫軸＝緩衝程度；虛線＝你目前的位置。", 14, H - 12);
    }

    draw();
  }

  /* =========================================================
     Lab 3：聽力辨義
     ========================================================= */
  const LISTEN_ITEMS = [
    {
      en: "Yeah, right.",
      note: "同一句話可以是同意、懷疑，也可以是反諷；決定它的是內容的合理性與語調。",
      contexts: [
        {
          ctx: "室友說他這個週末要讀完三本原文書。",
          options: [
            "真心贊同：覺得這是個好計畫",
            "反諷：其實不相信他做得到",
            "敷衍：隨口應一聲，心裡在想別的事",
          ],
          answer: 1,
          reason:
            "內容越不可能、語調越平坦，就越會被聽成反諷。這裡的回應不是同意，而是「我才不信」。",
          cues: { content: 20, tone: 85, risk: 35 },
        },
        {
          ctx: "面試官問：你確定你能在期限內完成這個專案嗎？",
          options: [
            "充滿自信的肯定：一定可以",
            "輕浮的玩笑：把嚴肅問題帶過",
            "委婉的保留：其實不太確定",
          ],
          answer: 1,
          reason:
            "在正式場合，沒有笑點也沒有訊號的「Yeah, right」會被聽成輕浮；同樣的句子換成朋友之間就只是玩笑。",
          cues: { content: 55, tone: 25, risk: 80 },
        },
        {
          ctx: "朋友問：你要不要來我們的派對？",
          options: [
            "真心答應：我一定會去",
            "反諷：其實覺得這派對很無聊",
            "拒絕前的緩衝：不太想去但不想直說",
          ],
          answer: 0,
          reason:
            "對邀約的肯定回答，關鍵在語調上揚與接下來的行動；只要後面沒有但書，這句就是答應。",
          cues: { content: 75, tone: 70, risk: 20 },
        },
      ],
    },
    {
      en: "I need to talk to you.",
      note: "這句話的重量來自關係與場合，不來自字面。",
      contexts: [
        {
          ctx: "主管在下班前傳訊息給你，沒有寫其他內容。",
          options: [
            "例行聯絡：想跟你確認一件小事",
            "壞消息預告：出事了，請先做好心理準備",
            "要稱讚你：有好消息要宣布",
          ],
          answer: 1,
          reason:
            "沒有附上內容、又來自上位者時，預設是最壞情況；母語者會先深呼吸再回。",
          cues: { content: 35, tone: 40, risk: 75 },
        },
        {
          ctx: "你在咖啡店遇到朋友，他笑著走過來這樣說。",
          options: [
            "壞消息預告：他要跟你說一個嚴重的事",
            "想聊天的開場：他要跟你坐下來敘舊",
            "要借錢：他要開口拜託你",
          ],
          answer: 1,
          reason:
            "笑著講、場合輕鬆、沒有緊迫感時，這句通常只是開啟一段對話的訊號。",
          cues: { content: 80, tone: 75, risk: 25 },
        },
        {
          ctx: "交往多年的伴侶在爭吵之後這樣說。",
          options: [
            "想修復關係：要認真談一次",
            "要分手的預告：他要結束這段關係",
            "只是要討論週末的安排",
          ],
          answer: 0,
          reason:
            "在衝突之後，這句話的功能是要求一個正式的對話；它通常是修復的起點，但內容要靠接下來的話決定。",
          cues: { content: 60, tone: 55, risk: 60 },
        },
      ],
    },
    {
      en: "That's fine.",
      note: "在美式英語裡，fine 可以是真的沒事，也可以是最生氣的那個字。",
      contexts: [
        {
          ctx: "你問同事要不要改時間，他說 That's fine，語調輕快。",
          options: [
            "真的沒問題：時間對他沒差",
            "其實不高興：他被迫配合",
            "他在敷衍：不想再討論",
          ],
          answer: 0,
          reason:
            "語調輕快、沒有停頓時，這是真的接受；關鍵在於他接下來有沒有繼續做自己的事。",
          cues: { content: 85, tone: 80, risk: 15 },
        },
        {
          ctx: "你臨時取消約會，對方沉默兩秒後說 That's fine。",
          options: [
            "真的沒問題：他完全不在意",
            "生氣：這是美式英語裡最常見的不爽訊號",
            "鬆一口氣：他本來也不想出門",
          ],
          answer: 1,
          reason:
            "停頓加上短句，會把 fine 變成反話；母語者聽到這句通常會追問一句 Are you sure?",
          cues: { content: 30, tone: 20, risk: 85 },
        },
        {
          ctx: "店員說餐點要等十五分鐘，你回答 That's fine。",
          options: [
            "真的沒問題：十五分鐘可以接受",
            "不耐煩：你其實不想等",
            "客套：你打算等一下再問",
          ],
          answer: 0,
          reason:
            "在服務腳本裡，這是標準的接受訊號；店員會把它當成同意，繼續往下走流程。",
          cues: { content: 80, tone: 65, risk: 20 },
        },
      ],
    },
    {
      en: "We should grab coffee sometime.",
      note: "這句話的預設是社交客套，不是邀約。",
      contexts: [
        {
          ctx: "你在研討會認識新朋友，結束時他這樣說。",
          options: [
            "社交客套：禮貌性的收尾，不會真的約",
            "正式邀約：他打算這週就約你",
            "委婉拒絕：他其實想結束對話",
          ],
          answer: 0,
          reason:
            "沒有提出時間、也沒有說明聯絡方式時，這句就是客套；把它當邀約去追問時間，會讓雙方都尷尬。",
          cues: { content: 25, tone: 70, risk: 30 },
        },
        {
          ctx: "同事在會議後這樣說，接著問你星期四下午有空嗎？",
          options: [
            "社交客套：他只是隨口一提",
            "正式邀約：他已經在安排時間",
            "委婉拒絕：他想結束這個話題",
          ],
          answer: 1,
          reason:
            "有時間、有具體安排就是真邀約；判斷依據不是句子本身，而是後面有沒有跟著行動。",
          cues: { content: 90, tone: 75, risk: 20 },
        },
        {
          ctx: "你想約一位很久沒聯絡的朋友，於是這樣開頭。",
          options: [
            "安全開場：先試探對方意願",
            "一定會被拒絕：這句話太客套",
            "不禮貌：對方會覺得你在敷衍",
          ],
          answer: 0,
          reason:
            "用客套句開頭是安全的試探；真的想約，就補一句 How about Thursday? 把球做給對方。",
          cues: { content: 70, tone: 65, risk: 25 },
        },
      ],
    },
  ];

  function labListening(body, kit) {
    const W = stageWidth(body, 300, 560);
    const H = 168;
    const cv = softCanvas(kit, W, H);
    const ctx = cv.ctx;
    const t = tones(kit);

    const st = { item: 0, ctx: 0, pick: null, answered: 0, correct: 0 };

    const sItem = kit.stat("目前句子", "—");
    const sCtx = kit.stat("情境", "—");
    const sDone = kit.stat("已作答", "0");
    const sScore = kit.stat("答對", "0");

    const p = panel(kit, "同一句英文，換一個情境");
    const enLine = p.line("20px", "var(--text)", "600", "8px");
    const noteLine = p.line("13px", "var(--muted)", "400", "6px");
    const ctxLine = p.line("14px", "var(--text-soft)", "400", "10px");
    const verdictLine = p.line("14px", "var(--text)", "600", "10px");
    const reasonLine = p.line("13.5px", "var(--text-soft)", "400", "6px");

    const canSpeak = !!(window.EBOOK && window.EBOOK.speech && typeof window.EBOOK.speech.speak === "function");

    const optButtons = [];
    for (let i = 0; i < 3; i += 1) {
      optButtons.push(
        kit.button("", () => {
          if (st.pick !== null) return;
          const item = LISTEN_ITEMS[st.item];
          const c = item.contexts[st.ctx];
          st.pick = i;
          st.answered += 1;
          if (i === c.answer) st.correct += 1;
          draw();
        })
      );
    }

    kit.button("朗讀句子", () => {
      if (canSpeak) {
        window.EBOOK.speech.speak(LISTEN_ITEMS[st.item].en);
      }
      draw();
    });
    kit.button("換一個情境", () => {
      st.ctx = (st.ctx + 1) % LISTEN_ITEMS[st.item].contexts.length;
      st.pick = null;
      draw();
    });
    kit.button("下一句", () => {
      st.item = (st.item + 1) % LISTEN_ITEMS.length;
      st.ctx = 0;
      st.pick = null;
      draw();
    });

    kit.note(
      "該觀察什麼：四個句子在字面上都很簡單，卻各自有三種可能的意義。先按「朗讀句子」聽一次，再看情境選一個意思；揭曉之後注意下方的三條線索——內容合理性、語調線索與關係風險——它們決定母語者會往哪一邊解讀。這個實驗室要練的不是背答案，而是把「這句話在這個場合做什麼」當成第一個要問的問題。" +
        (canSpeak ? "" : "（這個瀏覽器沒有可用的語音朗讀，請直接看文字作答。）")
    );

    function draw() {
      const item = LISTEN_ITEMS[st.item];
      const c = item.contexts[st.ctx];

      enLine.textContent = item.en;
      noteLine.textContent = item.note;
      ctxLine.textContent = "情境：" + c.ctx;

      if (st.pick === null) {
        verdictLine.textContent = "請選一個意思。";
        verdictLine.style.color = "var(--muted)";
        reasonLine.textContent = "";
      } else {
        const ok = st.pick === c.answer;
        verdictLine.textContent = (ok ? "答對了。" : "不是這個意思。") + "正確答案：" + c.options[c.answer];
        verdictLine.style.color = ok ? "var(--paradigm)" : "var(--critical)";
        reasonLine.textContent = "理由：" + c.reason;
      }

      for (let i = 0; i < 3; i += 1) {
        const b = optButtons[i];
        b.textContent = String.fromCharCode(65 + i) + ". " + c.options[i];
        b.style.borderColor = "";
        b.style.color = "";
        if (st.pick !== null) {
          if (i === c.answer) {
            b.style.borderColor = "var(--paradigm)";
            b.style.color = "var(--paradigm)";
          } else if (i === st.pick) {
            b.style.borderColor = "var(--critical)";
            b.style.color = "var(--critical)";
          }
        }
      }

      sItem.set(st.item + 1 + "／" + LISTEN_ITEMS.length);
      sCtx.set(st.ctx + 1 + "／" + item.contexts.length);
      sDone.set(String(st.answered));
      sScore.set(String(st.correct));

      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = t.soft;
      ctx.fillRect(0, 0, W, H);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "600 12px " + UI_FONT;
      ctx.fillStyle = t.text;
      ctx.fillText("這個情境的三條辨義線索", 14, 20);

      const labelW = 96;
      const trackW = Math.max(60, W - labelW - 76);
      bar(ctx, t, "內容合理性", c.cues.content, 62, labelW, trackW);
      bar(ctx, t, "語調線索", c.cues.tone, 96, labelW, trackW);
      bar(ctx, t, "關係風險", c.cues.risk, 130, labelW, trackW);

      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";
      ctx.font = "11px " + UI_FONT;
      ctx.fillStyle = t.muted;
      ctx.fillText("線索越極端，母語者的解讀就越不可能有第二種。", 14, H - 10);
    }

    draw();
  }

  window.BOOK.LABS = [
    {
      id: "lab-register",
      title: "語域滑桿：同一句話的五種說法",
      desc:
        "以「請對方小聲一點」「請對方等一下」「婉拒邀約」三個意圖為例，拖動語域滑桿看同一個意圖在極 casual 到極 formal 之間的說法，並讀出適用場合、被聽成什麼，以及距離感與誤判風險如何跟著移動。",
      tag: "語域",
      nodeId: "n1-3",
      mount: labRegister,
    },
    {
      id: "lab-politeness",
      title: "禮貌策略：把命令句改寫成請求",
      desc:
        "以催報告、報修、借東西三個情境為例，用滑桿控制緩衝程度，看同一句命令如何一步步變成請求，並讀出對方可能的解讀、面子威脅與預估達成率。",
      tag: "禮貌與面子",
      nodeId: "n7-4",
      mount: labPoliteness,
    },
    {
      id: "lab-listening",
      title: "聽力辨義：同一句英文的三種意思",
      desc:
        "四句字面簡單的英文（Yeah, right、I need to talk to you、That's fine、We should grab coffee sometime），各配三個情境。先朗讀再選意思，揭曉答案與理由，並看內容合理性、語調線索與關係風險三條線索如何決定解讀。",
      tag: "語用與反諷",
      nodeId: "n10-1",
      mount: labListening,
    },
  ];
})();
