// ============================================
// B站起名网 · 应用逻辑
// 分区选择(≤3) + 结构多选 + 个性化问卷 + 高随机拼字拼词引擎
// ============================================

(() => {
  const DATA = window.NAME_DATA;
  const state = {
    partitions: new Set(),
    structures: new Set(),
    cnLen: 2,       // 中文部分字数
    enLen: 5,       // 英文部分字母数
    cnMode: "random",  // 中文: meaning(有意义) / random(随机拼字)
    enMode: "random",  // 英文: meaning(有意义) / random(随机拼词)
    gender: "none",    // male / female / neutral / none
    cnFix: { first: "", last: "" },  // 中文指定字
    enFix: { first: "", last: "" },  // 英文指定字母
  };

  // 用户输入 → 风格偏好映射(用户填的字绝不直接出现,只影响选字方向)
  const STYLE_KEYWORDS = {
    "甜美": ["甜","糖","奶茶","蛋糕","布丁","冰淇淋","果冻","巧克力","草莓","可爱","软萌","元气"],
    "自然": ["猫","狗","兔","狐狸","鹿","海豚","花","草","树","海","山","雨","云","风","太阳","向日葵","森林","清新"],
    "热血": ["路飞","火影","战斗","冒险","燃","热血","海贼","拳","酷","飒"],
    "高冷": ["冷","夜","黑暗","神秘","酷","高冷","影","月","雪"],
    "文艺": ["书","诗","画","文艺","琴","茶","墨","阅读","写字","文学"],
    "古典": ["古","汉服","琴棋书画","诗词","雅","汉","琴"],
  };

  // ---------- 工具 ----------
  const $ = (sel) => document.querySelector(sel);
  const rand = (n) => Math.floor(Math.random() * n);
  const pick = (arr) => arr[rand(arr.length)];
  const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const hasCJK = (s) => /[一-鿿]/.test(s);
  const hasLat = (s) => /[A-Za-z]/.test(s);

  // ---------- 问卷题目定义 ----------
  const FORM_FIELDS = [
    { key: "oldname", label: "曾用名 / 旧昵称", ph: "", hint: "会在新名字里保留或变化" },
    { key: "realname", label: "真实姓名", ph: "", hint: "选填，仅本地处理" },
    { key: "birthday", label: "生日", type: "date", ph: "", hint: "可衍生数字/星座" },
    { key: "food", label: "喜欢的食物", ph: "", hint: "" },
    { key: "flower", label: "喜欢的花 / 植物", ph: "", hint: "" },
    { key: "animal", label: "喜欢的动物", ph: "", hint: "" },
    { key: "anime", label: "喜欢的二次元角色", ph: "", hint: "" },
    { key: "color", label: "喜欢的颜色", ph: "", hint: "" },
    { key: "vibe", label: "想要的气质", type: "select", options: ["酷", "甜", "文艺", "高冷", "温柔", "沙雕", "治愈", "热血", "神秘", "清新", "慵懒", "元气"], ph: "", hint: "影响用字风格" },
    { key: "hobby", label: "爱好 / 兴趣", ph: "", hint: "" },
    { key: "hometown", label: "想去的地方", ph: "", hint: "" },
    { key: "idol", label: "偶像 / 想成为的人", ph: "", hint: "" },
    { key: "motto", label: "一句想说的话 / 座右铭", ph: "", hint: "可拆词参与" },
    { key: "petname", label: "宠物名字", ph: "", hint: "" },
    { key: "crush", label: "心仪对象的昵称", ph: "", hint: "" },
    { key: "number", label: "幸运数字", ph: "", hint: "可加在名字后" },
  ];

  // ---------- 渲染分区 ----------
  function renderPartitions() {
    const grid = $("#part-grid");
    grid.innerHTML = DATA.partitions.map(p => `
      <div class="part-item" data-id="${p.id}">
        <div class="part-icon">${p.icon}</div>
        <div class="part-name">${p.name}</div>
        <div class="part-check"><span class="material-symbols-rounded">check</span></div>
      </div>
    `).join("");
    grid.addEventListener("click", (e) => {
      const item = e.target.closest(".part-item");
      if (!item) return;
      const id = Number(item.dataset.id);
      if (state.partitions.has(id)) {
        state.partitions.delete(id);
      } else {
        if (state.partitions.size >= 3) {
          $("#gen-hint").textContent = "最多选 3 个分区哦~";
          return;
        }
        state.partitions.add(id);
      }
      item.classList.toggle("active", state.partitions.has(id));
      $("#part-count").textContent = `${state.partitions.size} / 3`;
    });
  }

  // ---------- 渲染结构 ----------
  function renderStructures() {
    const grid = $("#struct-grid");
    grid.innerHTML = DATA.structures.map(s => `
      <button class="struct-chip" data-struct="${s}">
        <span class="struct-icon">${s === "纯中文" ? "中" : s === "纯英文" ? "EN" : s === "中文+英文" ? "中英" : "英中"}</span>
        <span class="struct-name">${s}</span>
      </button>
    `).join("");
    grid.addEventListener("click", (e) => {
      const chip = e.target.closest(".struct-chip");
      if (!chip) return;
      const s = chip.dataset.struct;
      state.structures.has(s) ? state.structures.delete(s) : state.structures.add(s);
      chip.classList.toggle("active", state.structures.has(s));
    });
  }

  // ---------- 生成方式选择(中文/英文 有意义 vs 随机) ----------
  function bindModeControls() {
    document.querySelectorAll(".mode-options").forEach(container => {
      container.addEventListener("click", (e) => {
        const chip = e.target.closest(".mode-chip");
        if (!chip) return;
        const key = container.id === "cn-mode" ? "cnMode" : "enMode";
        state[key] = chip.dataset.mode;
        container.querySelectorAll(".mode-chip").forEach(c => c.classList.toggle("active", c === chip));
      });
    });
  }

  // ---------- 性别选择 ----------
  function bindGender() {
    const row = $("#gender-row");
    row.addEventListener("click", (e) => {
      const chip = e.target.closest(".gender-chip");
      if (!chip) return;
      state.gender = chip.dataset.gender;
      row.querySelectorAll(".gender-chip").forEach(c => c.classList.toggle("active", c === chip));
    });
  }

  // ---------- 长度自定义控件 ----------
  function bindLenControls() {
    document.querySelectorAll(".len-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.lenkey;
        const d = Number(btn.dataset.d);
        const min = key === "cnLen" ? 1 : 2;
        const max = 10;  // 中文、英文都最高 10
        state[key] = Math.min(max, Math.max(min, state[key] + d));
        const el = document.getElementById(key === "cnLen" ? "cn-len-val" : "en-len-val");
        if (el) el.textContent = state[key];
      });
    });
  }

  // ---------- 渲染问卷 ----------
  function renderForm() {
    const grid = $("#form-grid");
    grid.innerHTML = FORM_FIELDS.map(f => {
      const label = `<label for="f-${f.key}">${f.label}</label>`;
      let input;
      if (f.type === "select") {
        input = `<select id="f-${f.key}"><option value="">未选择</option>${f.options.map(o => `<option value="${o}">${o}</option>`).join("")}</select>`;
      } else if (f.type === "date") {
        input = `<input type="date" id="f-${f.key}">`;
      } else {
        input = `<input type="text" id="f-${f.key}" placeholder="${f.ph || ""}" autocomplete="off">`;
      }
      const hint = f.hint ? `<span class="hint">${f.hint}</span>` : "";
      return `<div class="form-item">${label}${input}${hint}</div>`;
    }).join("");
  }

  // ---------- 收集问卷输入 ----------
  function collectForm() {
    const vals = {};
    FORM_FIELDS.forEach(f => {
      const el = document.getElementById(`f-${f.key}`);
      vals[f.key] = el ? el.value.trim() : "";
    });
    // 读取指定字
    const g = (id) => (document.getElementById(id)?.value || "").trim();
    state.cnFix.first = g("cn-fix-first").slice(0, 1);
    state.cnFix.last = g("cn-fix-last").slice(0, 1);
    state.enFix.first = g("en-fix-first").toUpperCase().slice(0, 1);
    state.enFix.last = g("en-fix-last").toUpperCase().slice(0, 1);
    return vals;
  }

  // ---------- 起名引擎 ----------
  const cnChars = () => DATA.nameChars;
  const cnByVibe = (vibe) => DATA.cnStyle[vibe] || cnChars();

  // 用户输入 → 偏向的风格(绝不直接取用输入的字)
  function styleFromPrefs(p) {
    if (p.vibe && DATA.cnStyle[p.vibe]) return p.vibe;   // 气质 select 直接命中
    const text = [p.food, p.flower, p.animal, p.anime, p.hobby, p.motto,
                  p.hometown, p.idol, p.petname, p.crush, p.oldname].join("");
    for (const [style, kws] of Object.entries(STYLE_KEYWORDS)) {
      if (kws.some(kw => text.includes(kw))) return style;
    }
    return null;
  }

  // 拼中文:精确指定字数
  function genCn(p, len) {
    const style = styleFromPrefs(p) || p.vibe;
    if (state.cnMode === "meaning") {
      // 有意义模式:双字词拼接
      let pool;
      if (state.gender !== "none") pool = DATA.cnWords[state.gender] || DATA.cnWordsAll;
      else pool = DATA.cnWordsAll;
      let name = "";
      let guard = 0;
      while (name.length < len && guard++ < 20) {
        const word = pick(pool);
        // 若加这个词会溢出且当前有 2 字,改用单字补齐
        if (name.length + word.length > len) {
          if (name.length >= len - 1) {
            const extra = pick(cnByVibe(style));
            name += extra;
            break;
          }
          continue;
        }
        name += word;
        if (name.length === len) break;
      }
      let res = name.slice(0, len);
      // 应用指定字约束
      if (state.cnFix.first && res.length) res = state.cnFix.first + res.slice(1);
      if (state.cnFix.last && res.length) res = res.slice(0, -1) + state.cnFix.last;
      return res;
    }
    // 随机拼字模式:用风格字库拼无意义名字
    const base = cnByVibe(style);
    let name = "";
    for (let i = 0; i < len; i++) name += pick(base);
    // 应用指定字约束
    if (state.cnFix.first && name.length) name = state.cnFix.first + name.slice(1);
    if (state.cnFix.last && name.length) name = name.slice(0, -1) + state.cnFix.last;
    // 避免全同字
    if (new Set(name).size < Math.min(2, len)) {
      name = "";
      for (let i = 0; i < len; i++) name += pick(base);
      if (state.cnFix.first && name.length) name = state.cnFix.first + name.slice(1);
      if (state.cnFix.last && name.length) name = name.slice(0, -1) + state.cnFix.last;
    }
    return name;
  }

  // 拼英文:精确指定字母数
  function genEn(p, targetLen) {
    if (state.enMode === "meaning") {
      // 有意义模式:优先给完整单词,尽量匹配目标长度(相差≤2)
      let pool;
      if (state.gender !== "none") pool = DATA.enWords[state.gender] || DATA.enWordsAll;
      else pool = DATA.enWordsAll;
      // 尝试 3 次找长度接近 targetLen(±2)的完整词
      let best = pick(pool);
      for (let i = 0; i < 3; i++) {
        const w = pick(pool);
        // 有指定首/尾字母时优先找匹配的词
        const firstOk = !state.enFix.first || w.charAt(0).toUpperCase() === state.enFix.first;
        const lastOk = !state.enFix.last || w.charAt(w.length - 1).toUpperCase() === state.enFix.last;
        if (firstOk && lastOk && w.length >= targetLen - 2 && w.length <= targetLen + 2) { best = w; break; }
        if (firstOk && lastOk && Math.abs(w.length - targetLen) < Math.abs(best.length - targetLen)) best = w;
      }
      let w = best;
      // 若最终仍有首/尾不匹配,强制替换(可能牺牲"有意义"但保证约束)
      if (state.enFix.first) w = state.enFix.first + w.slice(1);
      if (state.enFix.last) w = w.slice(0, -1) + state.enFix.last;
      return w;
    }
    // 随机拼词模式:按长度分组拼接
    return genEnRandom(targetLen);
  }

  // 随机拼词(原逻辑)
  function genEnRandom(targetLen) {
    const parts = DATA.enParts;
    const lens = [4, 3, 2, 1];
    let segs = [];
    let rem = targetLen;
    let guard = 0;
    while (rem > 0 && guard++ < 20) {
      const avail = lens.filter(L => L <= rem);
      if (!avail.length) {
        segs.push(pick(DATA.enTail)); rem--;
        continue;
      }
      const L = pick(avail);
      const pool = parts[L];
      let s = pick(pool);
      let g2 = 0;
      while (segs.length && s === segs[segs.length - 1] && g2++ < 8) s = pick(pool);
      segs.push(s); rem -= L;
    }
    let root = segs.join("");
    if (!root) root = "Nova";
    // 应用首尾字母约束
    if (state.enFix.first && root.length) root = state.enFix.first + root.slice(1);
    if (state.enFix.last && root.length) root = root.slice(0, -1) + state.enFix.last;
    return root.charAt(0).toUpperCase() + root.slice(1);
  }

  // 补英文尾部(凑长度)
  function genEnTail(n) {
    if (n <= 0) return "";
    return genEnRandom(n);
  }

  // 主生成函数
  function generate() {
    const p = collectForm();
    const results = [];
    const structures = [...state.structures].length ? [...state.structures] : ["纯中文"];
    const cnLen = state.cnLen, enLen = state.enLen;

    // 每个结构生成 10/n 个
    const perStruct = Math.ceil(10 / structures.length);
    for (const st of structures) {
      for (let i = 0; i < perStruct && results.length < 10; i++) {
        let name;
        if (st === "纯中文") {
          name = genCn(p, cnLen);
        } else if (st === "纯英文") {
          name = genEn(p, enLen);
        } else if (st === "中文+英文") {
          name = genCn(p, cnLen) + genEn(p, enLen);
        } else { // 英文+中文
          name = genEn(p, enLen) + genCn(p, cnLen);
        }
        // 去重
        if (!results.includes(name)) results.push(name);
      }
    }
    // 补足到 10 个
    while (results.length < 10) {
      const st = pick(structures);
      let n;
      if (st === "纯中文") n = genCn(p, cnLen);
      else if (st === "纯英文") n = genEn(p, enLen);
      else if (st === "中文+英文") n = genCn(p, cnLen) + genEn(p, enLen);
      else n = genEn(p, enLen) + genCn(p, cnLen);
      if (!results.includes(n)) results.push(n);
    }
    return results.slice(0, 10);
  }

  // ---------- 渲染结果 ----------
  function renderResults(names) {
    const section = $("#result-section");
    const grid = $("#result-grid");
    grid.innerHTML = names.map((n, i) => `
      <div class="result-card" style="animation-delay:${i * 40}ms">
        <div class="result-name">${n}</div>
        <span class="result-tag">${hasCJK(n) && hasLat(n) ? (hasCJK(n.charAt(0)) ? "中文+英文" : "英文+中文") : hasCJK(n) ? "纯中文" : "纯英文"}</span>
      </div>
    `).join("");
    section.hidden = false;
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ---------- 校验与事件 ----------
  function bindGenerate() {
    $("#btn-generate").addEventListener("click", () => {
      $("#gen-hint").textContent = "";
      if (!state.partitions.size) {
        $("#gen-hint").textContent = "请至少选择 1 个分区";
        return;
      }
      if (!state.structures.size) {
        $("#gen-hint").textContent = "请选择至少 1 种名字结构";
        return;
      }
      renderResults(generate());
    });
    $("#btn-again").addEventListener("click", () => renderResults(generate()));
  }

  // ---------- 初始化 ----------
  function init() {
    renderPartitions();
    renderStructures();
    renderForm();
    bindLenControls();
    bindModeControls();
    bindGender();
    bindGenerate();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
