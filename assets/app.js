(function () {
  "use strict";
  var D = window.I18N, P = window.PROJECTS, S = window.SITE;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
  };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var lang = store.get("lang") || ((navigator.language || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en");
  var filter = "all", query = "", current = null;

  var ICONS = {
    agent: '<circle cx="12" cy="9" r="4"/><path d="M5 21c0-4 3-6 7-6s7 2 7 6"/><path d="M12 2v2M3 9h2M19 9h2"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M8 11h6M11 8v6"/>',
    pipeline: '<rect x="2" y="8" width="5" height="8" rx="1"/><rect x="9.5" y="8" width="5" height="8" rx="1"/><rect x="17" y="8" width="5" height="8" rx="1"/><path d="M7 12h2.5M14.5 12H17"/>',
    text: '<path d="M4 6h16M4 11h16M4 16h10"/><path d="M17 15l2 2 3-4"/>',
    xray: '<path d="M12 3v18"/><path d="M12 8c-3-3-7-1-7 4 0 4 2 7 5 7M12 8c3-3 7-1 7 4 0 4-2 7-5 7"/>',
    grid: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>',
    ship: '<path d="M3 17l2 3h14l2-3-9-3z"/><path d="M12 14V4l6 8"/>',
    wave: '<path d="M2 12h3l2-6 3 12 3-9 2 3h7"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
    radio: '<circle cx="12" cy="12" r="2"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M4.9 4.9a10 10 0 0 0 0 14.2M19.1 4.9a10 10 0 0 1 0 14.2"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    factory: '<path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 17h2M12 17h2M17 17h2"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="m12 8 3 2-1 4h-4l-1-4z"/><path d="M12 3v5M15 10l5-2M14 14l3 5M10 14l-3 5M9 10 4 8"/>',
    heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/><path d="M7 12h3l1.5-3 2 5 1.5-2h2"/>',
    film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9h4M3 15h4M17 9h4M17 15h4"/>',
    workflow: '<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="9" y="15" width="6" height="6" rx="1"/><path d="M9 6h6M6 9v3h12V9M12 12v3"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="1"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M11 21v-3h2v3"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    network: '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="19" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M12 7.5v4M12 11.5l-5.5 5.5M12 11.5l5.5 5.5"/>',
    search2: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  };
  function icon(n, w) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || ICONS.grid) + "</svg>"; }
  /* dessins de cartes : une scène différente par projet vedette (viewBox 340x160) */
  function bars(heights, x0, step, w, base, hl) {
    return heights.map(function (h, i) {
      return '<rect class="' + (hl.indexOf(i) >= 0 ? "dot" : "bc") + '" x="' + (x0 + i * step) + '" y="' + (base - h) + '" width="' + w + '" height="' + h + '" rx="1.5"/>';
    }).join("");
  }
  var CELL = { b: "bx", G: "bgg", g: "g", r: "r", a: "amber", m: "bm" };
  function cells(rows, x0, y0, sx, sy, w, h) {
    var out = "";
    rows.forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        if (!CELL[ch]) return;
        out += '<rect class="' + CELL[ch] + '" x="' + (x0 + c * sx) + '" y="' + (y0 + r * sy) + '" width="' + w + '" height="' + h + '" rx="2"/>';
      });
    });
    return out;
  }
  function heat(rows, x0, y0) {
    var out = "";
    rows.forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        var v = +ch, x = x0 + c * 17, y = y0 + r * 15;
        out += v
          ? '<rect class="g" x="' + x + '" y="' + y + '" width="14" height="12" rx="3" opacity="' + (0.12 + v * 0.085).toFixed(2) + '"/>'
          : '<rect class="bx" x="' + x + '" y="' + y + '" width="14" height="12" rx="3"/>';
      });
    });
    return out;
  }
  function pix(rows, x0, y0, sz, gap) {
    var out = "";
    rows.forEach(function (row, r) {
      row.split("").forEach(function (ch, c) {
        out += '<rect class="' + (ch === "#" ? "g" : "bc") + '" x="' + (x0 + c * (sz + gap)) + '" y="' + (y0 + r * (sz + gap)) + '" width="' + sz + '" height="' + sz + '" rx="2"' + (ch === "#" ? "" : ' opacity=".35"') + "/>";
      });
    });
    return out;
  }
  var ART = {
    ocp:
      '<rect class="bx" x="18" y="12" width="304" height="136" rx="10"/><path class="ln" d="M18 34h304"/>' +
      '<circle class="dot" cx="32" cy="23" r="2.2"/><circle class="bm" cx="41" cy="23" r="2.2"/><circle class="bm" cx="50" cy="23" r="2.2"/>' +
      '<text class="s" x="64" y="26">JFC4 / COPILOT</text>' +
      '<rect class="bx" x="26" y="42" width="54" height="94" rx="6"/>' +
      '<rect class="bc" x="34" y="50" width="38" height="5" rx="2.5"/><rect class="bc" x="34" y="62" width="26" height="5" rx="2.5"/><rect class="bc" x="34" y="74" width="34" height="5" rx="2.5"/><rect class="bc" x="34" y="86" width="20" height="5" rx="2.5"/><rect class="bc" x="34" y="98" width="30" height="5" rx="2.5"/>' +
      '<rect class="bgg" x="90" y="42" width="74" height="20" rx="5"/><text class="k" x="98" y="55">RAG · BM25</text>' +
      '<rect class="bx" x="170" y="42" width="60" height="20" rx="5"/><text class="s" x="178" y="55">HSE</text>' +
      '<rect class="bx" x="236" y="42" width="74" height="20" rx="5"/><text class="s" x="244" y="55">INCIDENT</text>' +
      '<rect class="bc" x="90" y="74" width="210" height="5" rx="2.5"/><rect class="bc" x="90" y="86" width="172" height="5" rx="2.5"/><rect class="bc" x="90" y="98" width="194" height="5" rx="2.5"/><rect class="bc" x="90" y="110" width="140" height="5" rx="2.5"/>' +
      '<rect class="bgg" x="90" y="124" width="220" height="16" rx="5"/><text class="k" x="98" y="135">GROUNDED ANSWER · GUARDRAILS</text>',
    sensor:
      '<path class="ln" d="M22 124h296"/><path class="ln" d="M22 22v102"/><path class="fl" d="M22 62h296"/>' +
      '<text class="k" x="272" y="56">3σ</text>' +
      '<polyline class="sig" points="22,106 42,100 62,108 82,97 102,104 122,99 142,106 162,98 182,103 202,100 216,38 230,102 250,105 270,98 290,106 310,100"/>' +
      '<circle class="dot" cx="216" cy="38" r="3.4"/>' +
      '<rect class="bx" x="218" y="14" width="100" height="50" rx="8"/>' +
      '<text class="s" x="228" y="29">AUROC</text><text class="big" x="226" y="56">0.88</text>' +
      '<text class="s" x="22" y="146">SKAB · 8 SENSORS · 16 RUNS</text>' +
      '<text class="s" x="318" y="146" text-anchor="end">FP 34 %</text>',
    network:
      '<text class="s" x="22" y="30">5G ALARMS LOST</text>' +
      '<path class="ln" d="M24 128h190"/>' +
      '<rect class="bm" x="46" y="58" width="34" height="70" rx="4"/><rect class="bgg" x="100" y="125" width="34" height="3" rx="1.5"/>' +
      '<text class="s" x="46" y="146">PRIORITY</text><text class="s" x="100" y="146">+ MEM, 1 MSG</text>' +
      '<text class="s" x="46" y="50">81 %</text><text class="k" x="100" y="117">0.1 %</text>' +
      '<text class="big" x="222" y="74">85 ms</text><text class="s" x="224" y="90">P95 LATENCY</text>' +
      '<text class="s" x="222" y="114">M/G/1 · 0.8 %</text><text class="s" x="222" y="128">28 TESTS</text>',
    search:
      '<circle class="bx" cx="94" cy="82" r="30"/>' +
      '<text class="t" x="94" y="80" text-anchor="middle">PFE</text><text class="s" x="94" y="94" text-anchor="middle">FINDER</text>' +
      '<rect class="bx" x="140" y="14" width="66" height="20" rx="10"/><text class="s" x="150" y="27">PROFILE</text>' +
      '<rect class="bgg" x="166" y="72" width="52" height="20" rx="10"/><text class="k" x="175" y="85">MATCH</text>' +
      '<rect class="bx" x="138" y="126" width="54" height="20" rx="10"/><text class="s" x="148" y="139">DRAFT</text>' +
      '<rect class="bx" x="16" y="72" width="42" height="20" rx="10"/><text class="s" x="25" y="85">RAG</text>' +
      '<path class="ln" d="M120 62l22-28M122 100l46-20M118 100l22 24M64 82H58"/>' +
      '<text class="big" x="238" y="86">36.1</text><text class="s" x="240" y="100">SCORE</text><text class="s" x="240" y="116">+ GAPS</text>',
    rag:
      '<rect class="bx" x="14" y="56" width="60" height="44" rx="7"/><text class="s" x="24" y="74">QUERY</text><rect class="bc" x="24" y="82" width="38" height="5" rx="2.5"/>' +
      '<rect class="bgg" x="92" y="56" width="78" height="44" rx="7"/><text class="k" x="102" y="74">HYBRID</text><text class="s" x="102" y="88">CHROMA + BM25</text>' +
      '<rect class="bx" x="188" y="50" width="46" height="14" rx="3"/><rect class="bx" x="188" y="71" width="46" height="14" rx="3"/><rect class="bx" x="188" y="92" width="46" height="14" rx="3"/>' +
      '<rect class="bx" x="252" y="56" width="74" height="44" rx="7"/><text class="s" x="262" y="74">ANSWER</text><text class="k" x="262" y="88">CITED</text>' +
      '<path class="fl" d="M74 78h18M170 78h18M234 78h18"/>' +
      '<text class="s" x="14" y="146">TOP-K · RERANK · NO FRAMEWORK DEPENDENCY</text>',
    mlops:
      '<rect class="bx" x="16" y="56" width="62" height="48" rx="7"/><text class="s" x="25" y="76">TRAIN</text><text class="k" x="25" y="92">3 RUNS</text>' +
      '<rect class="bgg" x="94" y="56" width="66" height="48" rx="7"/><text class="s" x="103" y="76">MLFLOW</text><text class="k" x="103" y="92">RUN_ID</text>' +
      '<rect class="bx" x="176" y="56" width="66" height="48" rx="7"/><text class="s" x="185" y="76">FASTAPI</text><text class="k" x="185" y="92">/predict</text>' +
      '<rect class="bx" x="258" y="56" width="66" height="48" rx="7"/><text class="s" x="267" y="76">DOCKER</text><text class="k" x="267" y="92">IMAGE</text>' +
      '<path class="fl" d="M78 80h16M160 80h16M242 80h16"/>' +
      '<text class="s" x="16" y="146">98.3 % TEST · RUN 3 DEPLOYED</text>',
    sound:
      bars([10, 18, 26, 40, 58, 44, 30, 52, 72, 56, 38, 22, 16, 30, 48, 66, 50, 34, 24, 18, 26, 40, 30, 20], 22, 7, 4, 124, [4, 8, 13, 17]) +
      '<text class="big" x="206" y="76">58</text><text class="u" x="252" y="76">dB</text>' +
      '<rect class="bc" x="206" y="86" width="102" height="4" rx="2"/><rect class="dot" x="206" y="86" width="62" height="4" rx="2"/>' +
      '<text class="s" x="206" y="106">RAJAE · 0.91</text><text class="s" x="206" y="122">196 TESTS · 5 CI</text>' +
      '<text class="s" x="318" y="146" text-anchor="end">WHISPER · MFCC/GMM · 16 kHz</text>',
    traffic:
      '<rect class="bx" x="22" y="30" width="34" height="86" rx="8"/><rect class="bx" x="70" y="30" width="34" height="86" rx="8"/>' +
      '<circle class="r" cx="39" cy="48" r="6.5"/><circle class="amber dim" cx="39" cy="70" r="6.5"/><circle class="g dim" cx="39" cy="92" r="6.5"/>' +
      '<circle class="r dim" cx="87" cy="48" r="6.5"/><circle class="amber dim" cx="87" cy="70" r="6.5"/><circle class="g" cx="87" cy="92" r="6.5"/>' +
      '<text class="s" x="22" y="132">AXE 1</text><text class="s" x="70" y="132">AXE 2</text>' +
      '<rect class="bm" x="124" y="44" width="58" height="7" rx="3.5"/><text class="s" x="188" y="51">6</text>' +
      '<rect class="bm" x="124" y="60" width="34" height="7" rx="3.5"/><text class="s" x="164" y="67">3</text>' +
      '<rect class="bm" x="124" y="76" width="46" height="7" rx="3.5"/><text class="s" x="176" y="83">5</text>' +
      '<rect class="bm" x="124" y="92" width="20" height="7" rx="3.5"/><text class="s" x="150" y="99">2</text>' +
      '<text class="big" x="226" y="72">10.1</text><text class="u" x="294" y="72">s</text>' +
      '<text class="s" x="228" y="88">AVG WAIT</text><text class="k" x="228" y="106">−10 % · FIXED</text>' +
      '<text class="s" x="226" y="122">100 EP · γ 0.95</text>',
    pitch:
      '<rect class="bx" x="20" y="20" width="82" height="112" rx="10"/>' +
      '<rect class="bgg" x="28" y="28" width="66" height="18" rx="4"/><text class="k" x="36" y="40">MATCH</text>' +
      '<rect class="bm" x="28" y="54" width="50" height="5" rx="2.5"/><rect class="bm" x="28" y="64" width="38" height="5" rx="2.5"/><rect class="bm" x="28" y="74" width="44" height="5" rx="2.5"/>' +
      '<rect class="bx" x="28" y="86" width="30" height="16" rx="4"/><rect class="bx" x="64" y="86" width="30" height="16" rx="4"/>' +
      '<text class="s" x="28" y="120">5v5 · JWT</text>' +
      '<rect class="bx" x="126" y="32" width="190" height="94" rx="5"/><path class="ln" d="M221 32v94"/><circle class="ln" cx="221" cy="79" r="17"/>' +
      '<circle class="dot" cx="150" cy="56" r="3.5"/><circle class="dot" cx="164" cy="94" r="3.5"/><circle class="dot" cx="188" cy="68" r="3.5"/>' +
      '<circle class="bm" cx="256" cy="58" r="3.5"/><circle class="bm" cx="272" cy="96" r="3.5"/><circle class="bm" cx="292" cy="70" r="3.5"/>' +
      '<text class="s" x="126" y="146">TECHKILA · EXPRESS 5 + MONGO</text>',
    terramind:
      '<text class="s" x="18" y="22">TERRAMIND AI · ENVIRONMENTAL RISK</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">MOROCCO · SENTINEL-1/2</text>' +
      heat(["12332100", "24664210", "36896421", "24664210", "12332100"], 18, 38) +
      '<text class="s" x="18" y="126">SPATIAL BLOCK CV · 5 KM</text>' +
      '<text class="s" x="18" y="144">SENTINEL-1/2 · DEM · CHIRPS</text>' +
      '<rect class="bx" x="168" y="36" width="154" height="54" rx="8"/>' +
      '<text class="s" x="178" y="51">FLOOD · PR-AUC</text>' +
      '<text class="big" x="176" y="78">0.987</text>' +
      '<text class="k" x="312" y="78" text-anchor="end">SPATIAL CV</text>' +
      '<rect class="bx" x="168" y="96" width="154" height="38" rx="8"/>' +
      '<text class="s" x="178" y="111">TERRAIN ALONE</text>' +
      '<text class="k" x="312" y="111" text-anchor="end">0.983</text>' +
      '<rect class="bc" x="178" y="120" width="134" height="4" rx="2"/><rect class="dot" x="178" y="120" width="102" height="4" rx="2"/>' +
      '<text class="k" x="322" y="144" text-anchor="end">14 MODULES · MAPLIBRE</text>',
    nexus:
      '<text class="s" x="18" y="22">NEXUS / DIGITAL TWIN</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">WIP · C-MAPSS</text>' +
      '<rect class="bx" x="18" y="38" width="76" height="62" rx="6"/>' +
      '<circle class="ln" cx="56" cy="66" r="15"/><circle class="ln" cx="56" cy="66" r="8"/>' +
      '<circle class="dot" cx="56" cy="66" r="3.5"/>' +
      '<path class="ln" d="M56 43v8M56 81v8M33 66h8M71 66h8M40 50l6 6M66 76l6 6M72 50l-6 6M46 76l-6 6"/>' +
      '<text class="s" x="56" y="116" text-anchor="middle">SENSORS</text>' +
      '<path class="fl" d="M94 70h34M206 66h24"/>' +
      '<rect class="bgg" x="128" y="42" width="78" height="54" rx="8"/>' +
      '<text class="t" x="167" y="66" text-anchor="middle">TWIN</text>' +
      '<text class="k" x="167" y="82" text-anchor="middle">MQTT · KAFKA</text>' +
      '<rect class="bx" x="230" y="38" width="94" height="62" rx="8"/>' +
      '<text class="s" x="240" y="54">ENDPOINTS</text>' +
      '<text class="big" x="240" y="86">4</text>' +
      '<rect class="bx" x="18" y="124" width="66" height="20" rx="5"/><text class="s" x="27" y="137">FASTAPI</text>' +
      '<rect class="bx" x="92" y="124" width="72" height="20" rx="5"/><text class="s" x="101" y="137">INFLUXDB</text>' +
      '<rect class="bx" x="172" y="124" width="84" height="20" rx="5"/><text class="s" x="181" y="137">MQTT/KAFKA</text>' +
      '<rect class="bgg" x="264" y="124" width="62" height="20" rx="5"/><text class="k" x="273" y="137">C-MAPSS</text>',
    forge:
      '<text class="s" x="18" y="22">AGENTFORGE / MULTI-AGENT</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">WIP</text>' +
      '<rect class="bx" x="14" y="46" width="52" height="38" rx="6"/><text class="s" x="40" y="63" text-anchor="middle">SPEC</text><text class="k" x="40" y="76" text-anchor="middle">REQ</text>' +
      '<rect class="bx" x="79" y="46" width="52" height="38" rx="6"/><text class="s" x="105" y="63" text-anchor="middle">ARCH</text><text class="k" x="105" y="76" text-anchor="middle">PLAN</text>' +
      '<rect class="bgg" x="144" y="46" width="52" height="38" rx="6"/><text class="s" x="170" y="63" text-anchor="middle">CODE</text><text class="k" x="170" y="76" text-anchor="middle">DEV</text>' +
      '<rect class="bx" x="209" y="46" width="52" height="38" rx="6"/><text class="s" x="235" y="63" text-anchor="middle">TEST</text><text class="k" x="235" y="76" text-anchor="middle">QA</text>' +
      '<rect class="bx" x="274" y="46" width="52" height="38" rx="6"/><text class="s" x="300" y="63" text-anchor="middle">DEPLOY</text><text class="k" x="300" y="76" text-anchor="middle">SHIP</text>' +
      '<path class="fl" d="M66 65h13M131 65h13M196 65h13M261 65h13"/>' +
      '<path class="fl" d="M235 84v16H170v-16"/>' +
      '<text class="k" x="202" y="114" text-anchor="middle">TEST / DEBUG LOOP</text>' +
      '<rect class="bx" x="14" y="126" width="82" height="20" rx="5"/><text class="s" x="23" y="139">8 AGENTS</text>' +
      '<rect class="bx" x="102" y="126" width="100" height="20" rx="5"/><text class="s" x="111" y="139">HUMAN APPROVAL</text>' +
      '<rect class="bgg" x="208" y="126" width="118" height="20" rx="5"/><text class="k" x="217" y="139">MOCK MODE · NO KEY</text>',
    reliability:
      '<text class="s" x="18" y="22">AGENT RELIABILITY · TRACES</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">WIP</text>' +
      '<rect class="bx" x="16" y="36" width="168" height="94" rx="8"/>' +
      '<text class="s" x="26" y="50">TRACE</text><text class="k" x="174" y="50" text-anchor="end">SPANS</text>' +
      '<rect class="bgg" x="26" y="58" width="140" height="6" rx="3"/>' +
      '<rect class="bm" x="46" y="68" width="84" height="6" rx="3"/>' +
      '<rect class="bm" x="66" y="78" width="70" height="6" rx="3"/>' +
      '<rect class="bm" x="82" y="88" width="44" height="6" rx="3"/>' +
      '<rect class="dot" x="46" y="98" width="28" height="6" rx="3" opacity=".75"/>' +
      '<rect class="bm" x="110" y="108" width="32" height="6" rx="3"/>' +
      '<rect class="bgg" x="200" y="44" width="62" height="32" rx="7"/>' +
      '<text class="k" x="231" y="63" text-anchor="middle">ROUTER</text>' +
      '<path class="fl" d="M262 60h8V42h6M262 60h14M262 60h8v24h6"/>' +
      '<rect class="bx" x="276" y="33" width="50" height="18" rx="5"/><text class="s" x="301" y="45" text-anchor="middle">FAST</text>' +
      '<rect class="bx" x="276" y="54" width="50" height="18" rx="5"/><text class="s" x="301" y="66" text-anchor="middle">MID</text>' +
      '<rect class="bx" x="276" y="75" width="50" height="18" rx="5"/><text class="s" x="301" y="87" text-anchor="middle">BEST</text>' +
      '<text class="s" x="208" y="108">COST · LATENCY · QUALITY</text>' +
      '<text class="s" x="26" y="146">OTEL · PROMETHEUS · POSTGRES</text>' +
      '<text class="k" x="322" y="146" text-anchor="end">DOCKER COMPOSE</text>',
    sentiment:
      '<text class="s" x="18" y="22">IMDB REVIEWS · BiLSTM</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">PyTorch</text>' +
      '<rect class="bx" x="16" y="36" width="148" height="52" rx="8"/>' +
      '<text class="s" x="26" y="50">REVIEW · IMDB</text>' +
      '<rect class="bc" x="26" y="58" width="126" height="5" rx="2.5"/>' +
      '<rect class="bc" x="26" y="68" width="98" height="5" rx="2.5"/>' +
      '<rect class="bc" x="26" y="78" width="112" height="5" rx="2.5"/>' +
      '<path class="fl" d="M164 62h20"/>' +
      '<rect class="bgg" x="184" y="40" width="142" height="44" rx="8"/>' +
      '<text class="t" x="255" y="61" text-anchor="middle">BiLSTM</text>' +
      '<text class="s" x="255" y="75" text-anchor="middle">EMB 128 · 2 × 128</text>' +
      '<rect class="bx" x="16" y="100" width="70" height="20" rx="10"/><text class="s" x="51" y="113" text-anchor="middle">NEGATIVE</text>' +
      '<rect class="bgg" x="92" y="100" width="70" height="20" rx="10"/><text class="k" x="127" y="113" text-anchor="middle">POSITIVE</text>' +
      '<text class="big" x="184" y="130">73.8%</text>' +
      '<text class="s" x="186" y="144">HONEST TEST ACC</text>' +
      '<text class="k" x="322" y="144" text-anchor="end">EARLY STOP</text>',
    pneumonia:
      '<text class="s" x="18" y="22">CHEST X-RAY · CNN + MCP</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">SHIR TEAM</text>' +
      '<rect class="bx" x="18" y="34" width="76" height="92" rx="6"/>' +
      '<ellipse class="bm" cx="42" cy="76" rx="13" ry="25"/>' +
      '<ellipse class="bm" cx="70" cy="76" rx="13" ry="25"/>' +
      '<path class="ln" d="M56 46v66M28 62h56M28 76h56M28 90h56" opacity=".45"/>' +
      '<text class="s" x="56" y="142" text-anchor="middle">X-RAY</text>' +
      '<path class="fl" d="M94 74h26M188 70h20M188 120h20M154 96v14"/>' +
      '<rect class="bgg" x="120" y="48" width="68" height="48" rx="8"/>' +
      '<text class="t" x="154" y="70" text-anchor="middle">CNN</text>' +
      '<text class="s" x="154" y="84" text-anchor="middle">KERAS</text>' +
      '<rect class="bx" x="120" y="110" width="68" height="20" rx="5"/><text class="s" x="154" y="123" text-anchor="middle">FASTAPI</text>' +
      '<rect class="bx" x="208" y="34" width="118" height="50" rx="8"/>' +
      '<text class="s" x="218" y="49">CLASSIFIER</text>' +
      '<rect class="bx" x="216" y="56" width="102" height="15" rx="4"/><text class="s" x="224" y="67">NORMAL</text>' +
      '<rect class="bgg" x="216" y="74" width="102" height="15" rx="4"/><text class="k" x="224" y="85">PNEUMONIA</text>' +
      '<rect class="bgg" x="208" y="100" width="118" height="42" rx="10"/>' +
      '<text class="k" x="218" y="118">CHATBOT · MCP</text>' +
      '<text class="s" x="218" y="132">GOOGLE AI STUDIO</text>',
    digits:
      '<text class="s" x="18" y="22">DIGITS · CNN FROM SCRATCH</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">PyTorch</text>' +
      pix(["..####..", "##...##.", ".....##.", "...####.", ".....##.", ".....##.", "##...##.", ".#####.."], 22, 42, 9, 2) +
      '<text class="s" x="65" y="144" text-anchor="middle">8×8 · 1,797 IMAGES</text>' +
      '<path class="fl" d="M110 74h14M182 74h14M254 74h14"/>' +
      '<rect class="bgg" x="124" y="54" width="58" height="40" rx="7"/><text class="s" x="153" y="68" text-anchor="middle">CONV</text><text class="k" x="153" y="82" text-anchor="middle">16 FILTERS</text>' +
      '<rect class="bgg" x="196" y="54" width="58" height="40" rx="7"/><text class="s" x="225" y="68" text-anchor="middle">CONV</text><text class="k" x="225" y="82" text-anchor="middle">32 FILTERS</text>' +
      '<rect class="bx" x="268" y="54" width="54" height="40" rx="7"/><text class="s" x="295" y="66" text-anchor="middle">OUTPUT</text><text class="big" x="295" y="87" text-anchor="middle">3</text>' +
      '<text class="big" x="124" y="128">96.4%</text>' +
      '<text class="s" x="126" y="142">TEST ACC · 15 EPOCHS</text>' +
      '<text class="k" x="322" y="142" text-anchor="end">FIXED SEED</text>',
    titanic:
      '<text class="s" x="18" y="22">TITANIC · LOGISTIC REGRESSION</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">SEX › CLASS</text>' +
      '<path class="bx" d="M24 88h96l-14 22H40z"/>' +
      '<rect class="bx" x="42" y="72" width="62" height="16" rx="2"/>' +
      '<rect class="bm" x="50" y="54" width="10" height="18" rx="2"/><rect class="bm" x="68" y="54" width="10" height="18" rx="2"/><rect class="bm" x="86" y="54" width="10" height="18" rx="2"/>' +
      '<polyline class="ln" points="18,124 27,120 36,124 45,120 54,124 63,120 72,124 81,120 90,124 99,120 108,124 117,120 126,124"/>' +
      '<text class="s" x="72" y="142" text-anchor="middle">891 PASSENGERS</text>' +
      '<text class="big" x="150" y="72">80.4%</text>' +
      '<text class="s" x="152" y="86">ACCURACY</text>' +
      '<text class="s" x="150" y="106">PRECISION</text><text class="s" x="322" y="106" text-anchor="end">79.3</text>' +
      '<rect class="bm" x="150" y="112" width="130" height="6" rx="3"/><rect class="dot" x="150" y="112" width="103" height="6" rx="3"/>' +
      '<text class="s" x="150" y="132">RECALL</text><text class="s" x="322" y="132" text-anchor="end">66.7</text>' +
      '<rect class="bm" x="150" y="138" width="130" height="6" rx="3"/><rect class="dot" x="150" y="138" width="87" height="6" rx="3"/>',
    lora:
      '<text class="s" x="18" y="22">LoRaWAN / LPWAN SIMULATION</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">PLAYABLE SITE</text>' +
      heat(["12332100", "24664210", "36896421", "24664210", "12332100"], 18, 44) +
      '<circle class="dot" cx="76" cy="80" r="6" opacity=".3"/><circle class="dot" cx="76" cy="80" r="2.8"/>' +
      '<text class="big" x="170" y="76">25</text>' +
      '<text class="s" x="172" y="90">GRAPHS · 64 TESTS</text>' +
      '<text class="s" x="170" y="108">OKUMURA-HATA · ALOHA</text>' +
      '<text class="s" x="170" y="122">COLLISIONS · CAPTURE</text>' +
      '<rect class="bgg" x="18" y="126" width="76" height="20" rx="10"/><text class="k" x="56" y="139" text-anchor="middle">LoRaWAN</text>' +
      '<rect class="bx" x="100" y="126" width="64" height="20" rx="10"/><text class="s" x="132" y="139" text-anchor="middle">NB-IoT</text>' +
      '<rect class="bx" x="170" y="126" width="64" height="20" rx="10"/><text class="s" x="202" y="139" text-anchor="middle">Sigfox</text>' +
      '<text class="s" x="322" y="139" text-anchor="end">DUTY 1%</text>',
    ransom:
      '<text class="s" x="18" y="22">RANSOMWARE LAB · SONASID</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">ISOLATED VMS</text>' +
      '<rect class="bx" x="14" y="44" width="62" height="58" rx="7"/>' +
      '<text class="t" x="24" y="66">$</text>' +
      '<rect class="bc" x="24" y="74" width="34" height="4" rx="2"/><rect class="bc" x="24" y="82" width="24" height="4" rx="2"/>' +
      '<text class="s" x="45" y="118" text-anchor="middle">KALI</text>' +
      '<path class="fl" d="M76 72h30"/>' +
      '<rect class="bgg" x="106" y="38" width="40" height="74" rx="6"/>' +
      '<path class="ln" d="M106 52h40M106 66h40M106 80h40M106 94h40M126 38v14M116 52v14M136 52v14M126 66v14M116 80v14M136 80v14M126 94v18"/>' +
      '<text class="k" x="126" y="128" text-anchor="middle">UFW</text>' +
      '<text class="s" x="126" y="142" text-anchor="middle">DENY IN</text>' +
      '<path class="fl" d="M146 57h20M146 107h20"/>' +
      '<rect class="bx" x="166" y="38" width="158" height="38" rx="7"/>' +
      '<rect class="bgg" x="174" y="46" width="22" height="22" rx="5"/><circle class="dot" cx="185" cy="57" r="4"/>' +
      '<text class="s" x="204" y="54">UBUNTU · PROTECTED</text>' +
      '<text class="k" x="204" y="68">ATTACK BLOCKED</text>' +
      '<rect class="bx" x="166" y="88" width="158" height="38" rx="7"/>' +
      '<rect class="bx" x="174" y="96" width="22" height="22" rx="5"/><circle class="r" cx="185" cy="107" r="4"/>' +
      '<text class="s" x="204" y="104">UBUNTU · UNPROTECTED</text>' +
      '<text class="bad" x="204" y="118">FILES ENCRYPTED</text>' +
      '<text class="s" x="322" y="144" text-anchor="end">40-PAGE REPORT</text>',
    dms:
      '<text class="s" x="18" y="22">DMS · MULTISENSOR COLLECTOR</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">PyQt6</text>' +
      '<rect class="bgg" x="10" y="36" width="44" height="22" rx="6"/><text class="k" x="32" y="50" text-anchor="middle">EEG</text>' +
      '<rect class="bgg" x="10" y="92" width="44" height="22" rx="6"/><text class="k" x="32" y="106" text-anchor="middle">BLE</text>' +
      '<path class="fl" d="M54 47l15 14M54 103l15 12M232 47l-104 13M232 110l-104 2"/>' +
      '<circle class="ln" cx="96" cy="88" r="38"/><circle class="ln" cx="96" cy="88" r="30" opacity=".45"/>' +
      '<path class="ln" d="M96 78V50M86 92L60 108M106 92l26 16"/>' +
      '<circle class="dot" cx="96" cy="88" r="8"/>' +
      '<rect class="bgg" x="232" y="36" width="94" height="22" rx="6"/><text class="k" x="241" y="50">3D CAM · OpenCV</text>' +
      '<rect class="bx" x="232" y="66" width="94" height="22" rx="6"/><text class="s" x="241" y="80">SQLITE + HDF5</text>' +
      '<rect class="bx" x="232" y="94" width="94" height="44" rx="6"/>' +
      '<polyline class="sig" points="240,112 248,112 252,104 256,120 260,108 266,114 274,114 280,104 286,120 292,108 298,112 306,112 312,106 318,112"/>' +
      '<text class="s" x="241" y="132">EEG STREAM</text>' +
      '<text class="s" x="96" y="148" text-anchor="middle">PyQt6 · MULTITHREADED</text>',
    pbf:
      '<text class="s" x="18" y="22">PBF MANAGER · STEEL PLANT</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">SONASID</text>' +
      '<rect class="bx" x="14" y="36" width="120" height="78" rx="8"/>' +
      '<rect class="bm" x="24" y="48" width="46" height="20" rx="3"/>' +
      '<rect class="dot" x="74" y="56" width="18" height="12" rx="3"/>' +
      '<circle class="dot" cx="34" cy="74" r="4"/><circle class="dot" cx="58" cy="74" r="4"/><circle class="dot" cx="84" cy="74" r="4"/>' +
      '<path class="ln" d="M22 82h104"/>' +
      '<text class="s" x="24" y="102">WEIGHBRIDGE</text><text class="k" x="126" y="102" text-anchor="end">SAP</text>' +
      '<rect class="bx" x="144" y="36" width="88" height="78" rx="8"/>' +
      cells(["bGGb", "bGbb", "GbGb"], 152, 48, 18, 14, 14, 10) +
      '<text class="s" x="152" y="102">SCHEDULING</text>' +
      '<rect class="bx" x="242" y="36" width="84" height="78" rx="8"/>' +
      bars([16, 26, 20, 32, 24, 28], 252, 10, 6, 84, [3]) +
      '<text class="s" x="252" y="102">REPORTING</text>' +
      '<rect class="bgg" x="14" y="126" width="312" height="20" rx="5"/>' +
      '<text class="k" x="24" y="139">FASTAPI · REACT · SQLALCHEMY · SQLITE · SAP IMPORT</text>',
    health:
      '<text class="s" x="18" y="22">HEALTHYLIFE · FLUTTER</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">OFFLINE · SQLITE</text>' +
      '<rect class="bx" x="18" y="34" width="82" height="112" rx="12"/>' +
      '<rect class="bc" x="46" y="39" width="26" height="4" rx="2"/>' +
      '<text class="s" x="28" y="55">TODAY</text>' +
      '<polyline class="sig" points="28,68 36,68 40,60 44,76 48,64 53,68 62,68 66,58 71,68 80,68 86,68"/>' +
      '<rect class="bgg" x="28" y="82" width="36" height="14" rx="7"/><rect class="dot" x="46" y="82" width="18" height="14" rx="7"/>' +
      '<rect class="bc" x="28" y="104" width="50" height="5" rx="2.5"/><rect class="bc" x="28" y="114" width="36" height="5" rx="2.5"/>' +
      '<rect class="bm" x="48" y="132" width="22" height="3" rx="1.5"/>' +
      '<rect class="bx" x="114" y="36" width="92" height="20" rx="10"/><text class="s" x="160" y="49" text-anchor="middle">MEDICATIONS</text>' +
      '<rect class="bx" x="214" y="36" width="112" height="20" rx="10"/><text class="s" x="270" y="49" text-anchor="middle">APPOINTMENTS</text>' +
      '<rect class="bx" x="114" y="64" width="212" height="60" rx="8"/>' +
      '<text class="s" x="124" y="78">WEEKLY PROGRESS</text>' +
      bars([12, 20, 16, 26, 22, 30, 24], 128, 25, 12, 114, [5]) +
      '<rect class="bgg" x="114" y="132" width="212" height="16" rx="5"/><text class="k" x="124" y="143">LOCAL NOTIFICATIONS · SECURE AUTH</text>',
    cine:
      '<text class="s" x="18" y="22">CINEMAX · ANDROID · TMDB</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">FR · EN · AR</text>' +
      '<rect class="bm" x="18" y="46" width="54" height="76" rx="6"/>' +
      '<rect class="bx" x="28" y="40" width="54" height="76" rx="6"/>' +
      '<rect class="bx" x="38" y="34" width="58" height="84" rx="7"/>' +
      '<rect class="bc" x="46" y="42" width="42" height="44" rx="4"/>' +
      '<path class="dot" d="M62 55l16 9-16 9z"/>' +
      '<text class="s" x="46" y="103">100 FILMS</text>' +
      '<text class="s" x="32" y="134">MOVIE EXPLORER</text>' +
      '<rect class="bx" x="114" y="34" width="212" height="22" rx="11"/>' +
      '<circle class="ln" cx="127" cy="45" r="4"/><path class="ln" d="M130 48l4 4"/>' +
      '<text class="s" x="140" y="48">TEXT + VOICE SEARCH</text>' +
      '<rect class="bgg" x="114" y="64" width="84" height="20" rx="10"/><text class="k" x="156" y="77" text-anchor="middle">CineBot AI</text>' +
      '<rect class="bx" x="204" y="64" width="58" height="20" rx="10"/><text class="s" x="233" y="77" text-anchor="middle">NFC</text>' +
      '<rect class="bx" x="268" y="64" width="58" height="20" rx="10"/><text class="s" x="297" y="77" text-anchor="middle">MAPS</text>' +
      '<rect class="bx" x="114" y="92" width="212" height="54" rx="8"/>' +
      '<text class="s" x="124" y="106">6-SENSOR LIVE DASHBOARD</text>' +
      '<circle class="ln" cx="132" cy="126" r="8"/><circle class="dot" cx="132" cy="126" r="3"/>' +
      '<circle class="ln" cx="166" cy="126" r="8"/><circle class="dot" cx="166" cy="126" r="3"/>' +
      '<circle class="ln" cx="200" cy="126" r="8"/><circle class="dot" cx="200" cy="126" r="3"/>' +
      '<circle class="ln" cx="234" cy="126" r="8"/><circle class="dot" cx="234" cy="126" r="3"/>' +
      '<circle class="ln" cx="268" cy="126" r="8"/><circle class="dot" cx="268" cy="126" r="3"/>' +
      '<circle class="ln" cx="302" cy="126" r="8"/><circle class="dot" cx="302" cy="126" r="3"/>',
    raho:
      '<text class="s" x="18" y="22">RAHO TECH · REQUEST WORKFLOW</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">PHP · MYSQL</text>' +
      '<rect class="bx" x="14" y="38" width="94" height="36" rx="7"/><text class="s" x="61" y="54" text-anchor="middle">REQUESTER</text><text class="k" x="61" y="66" text-anchor="middle">CREATES</text>' +
      '<rect class="bgg" x="122" y="38" width="94" height="36" rx="7"/><text class="k" x="169" y="54" text-anchor="middle">VALIDATOR</text><text class="s" x="169" y="66" text-anchor="middle">APPROVES</text>' +
      '<rect class="bx" x="230" y="38" width="96" height="36" rx="7"/><text class="s" x="278" y="54" text-anchor="middle">ADMIN</text><text class="k" x="278" y="66" text-anchor="middle">DASHBOARDS</text>' +
      '<path class="fl" d="M108 56h14M216 56h14"/>' +
      '<rect class="bx" x="14" y="88" width="312" height="58" rx="8"/>' +
      '<path class="ln" d="M44 110h258"/><path class="fl" d="M44 110h172"/>' +
      '<circle class="dot" cx="44" cy="110" r="6"/><circle class="dot" cx="130" cy="110" r="6"/><circle class="dot" cx="216" cy="110" r="6"/>' +
      '<circle class="bx" cx="302" cy="110" r="6"/><circle class="dot" cx="302" cy="110" r="2.5"/>' +
      '<text class="s" x="44" y="132" text-anchor="middle">SUBMIT</text>' +
      '<text class="s" x="130" y="132" text-anchor="middle">REVIEW</text>' +
      '<text class="s" x="216" y="132" text-anchor="middle">VALIDATE</text>' +
      '<text class="k" x="302" y="132" text-anchor="middle">NOTIFY</text>',
    jee:
      '<text class="s" x="18" y="22">JEE · SPRING BOOT · JPA</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">2 APPS</text>' +
      '<rect class="bx" x="14" y="36" width="150" height="108" rx="8"/>' +
      '<text class="k" x="24" y="52">HOTEL BOOKING</text>' +
      cells(["bbbbbbb", "bGGGbbb", "bbbbGbb"], 24, 60, 16, 14, 13, 11) +
      '<text class="s" x="24" y="134">Thymeleaf · JPA/Hibernate</text>' +
      '<rect class="bx" x="174" y="36" width="152" height="108" rx="8"/>' +
      '<text class="k" x="184" y="52">SPORTS CLUB · REST</text>' +
      '<rect class="bgg" x="184" y="58" width="132" height="18" rx="5"/><text class="k" x="192" y="70">GET</text><text class="s" x="222" y="70">/clubs</text>' +
      '<rect class="bx" x="184" y="80" width="132" height="18" rx="5"/><text class="k" x="192" y="92">GET</text><text class="s" x="222" y="92">/members</text>' +
      '<rect class="bx" x="184" y="102" width="132" height="18" rx="5"/><text class="k" x="192" y="114">POST</text><text class="s" x="226" y="114">/activities</text>' +
      '<text class="s" x="184" y="134">Spring Boot · JPA/Hibernate</text>',
    chatbot:
      '<text class="s" x="18" y="22">CHATBOTS · TELEGRAM GUIDANCE</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">BOTFATHER</text>' +
      '<circle class="dot" cx="34" cy="54" r="14"/>' +
      '<path class="bx" d="M26 55l16-9-5 15-4-4-7-2z"/>' +
      '<rect class="bx" x="56" y="40" width="124" height="26" rx="10"/><text class="s" x="66" y="56">Which track fits you?</text>' +
      '<rect class="bgg" x="88" y="72" width="100" height="22" rx="10"/><text class="k" x="98" y="86">WEIGHTED QUIZ</text>' +
      '<rect class="bx" x="56" y="100" width="144" height="26" rx="10"/><text class="s" x="66" y="116">Tracks · resources · FAQ</text>' +
      '<rect class="bx" x="204" y="36" width="122" height="86" rx="8"/>' +
      '<text class="k" x="214" y="52">COMPARATIVE STUDY</text>' +
      '<circle class="dot" cx="218" cy="66" r="3"/><rect class="bc" x="228" y="63" width="76" height="5" rx="2.5"/>' +
      '<circle class="dot" cx="218" cy="80" r="3"/><rect class="bc" x="228" y="77" width="62" height="5" rx="2.5"/>' +
      '<circle class="dot" cx="218" cy="94" r="3"/><rect class="bc" x="228" y="91" width="70" height="5" rx="2.5"/>' +
      '<circle class="dot" cx="218" cy="108" r="3"/><rect class="bc" x="228" y="105" width="54" height="5" rx="2.5"/>' +
      '<rect class="bgg" x="204" y="128" width="122" height="18" rx="9"/><text class="k" x="265" y="140" text-anchor="middle">TEAM COORDINATION</text>' +
      '<text class="s" x="18" y="144">Python · BotFather</text>',
    qos:
      '<text class="s" x="18" y="22">QOS ANALYSIS · NETWORK</text>' +
      '<text class="k" x="322" y="22" text-anchor="end">WIRESHARK · IPERF</text>' +
      '<rect class="bx" x="14" y="36" width="182" height="86" rx="8"/>' +
      '<text class="s" x="24" y="50">LATENCY · PINGPLOTTER</text>' +
      '<path class="fl" d="M24 86h162"/>' +
      '<polyline class="sig" points="28,96 42,92 56,100 70,94 84,98 98,64 112,96 126,92 140,100 154,94 168,98 182,92"/>' +
      '<circle class="r" cx="98" cy="64" r="3"/>' +
      '<rect class="bx" x="208" y="36" width="118" height="58" rx="8"/>' +
      '<text class="s" x="218" y="48">PACKETS</text>' +
      cells(["gggggg", "ggrgga", "gbggrg"], 218, 56, 14, 12, 10, 8) +
      '<rect class="bx" x="208" y="102" width="118" height="42" rx="8"/>' +
      '<circle class="dot" cx="214" cy="116" r="2"/><text class="s" x="220" y="119">LATENCY</text>' +
      '<circle class="dot" cx="266" cy="116" r="2"/><text class="s" x="272" y="119">BANDWIDTH</text>' +
      '<circle class="dot" cx="214" cy="132" r="2"/><text class="s" x="220" y="135">LOSS</text>' +
      '<circle class="dot" cx="266" cy="132" r="2"/><text class="s" x="272" y="135">AVAIL.</text>' +
      '<text class="s" x="14" y="142">TEAM LEADERSHIP · OCT–DEC 2024</text>',
  };
  function tx(o) { return o && typeof o === "object" && !Array.isArray(o) && ("en" in o || "fr" in o) ? o[lang] || o.en : o; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function set(id, html) { var e = document.getElementById(id); if (e) e.innerHTML = html; }

  /* ---------- render ---------- */
  function render() {
    var t = D[lang];
    document.documentElement.lang = lang;
    document.title = lang === "fr"
      ? "Rajae Elkamili · Étudiante ingénieure IA/ML · IA agentique & MLOps"
      : "Rajae Elkamili · AI/ML Engineering Student · Agentic AI & MLOps";
    set("nav", [["about", "about"], ["projects", "projects"], ["lab", "lab"], ["experience", "experience"], ["skills", "skills"], ["contact", "contact"]]
      .map(function (n) { return '<a href="#' + n[0] + '" data-nav="' + n[0] + '">' + t.nav[n[1]] + "</a>"; }).join(""));
    $("#lang").textContent = lang === "fr" ? "EN" : "FR";
    var dark = document.documentElement.dataset.theme !== "light";
    $("#theme").innerHTML = icon(dark ? "sun" : "moon", 2);

    set("h-badge", t.hero.badge); set("h-eyebrow", t.hero.eyebrow); set("h-t1", t.hero.title1 + " "); set("h-t2", t.hero.title2);
    set("h-lede", t.hero.lede); set("h-c1", t.hero.cta1 + " ↓"); set("h-c2", t.hero.cta2); set("h-c3", t.hero.cta3);
    $("#h-c2").href = S.cv[lang]; $("#c-cv").href = S.cv[lang];
    set("fig-cap", lang === "fr" ? "Projet privé : architecture présentée à haut niveau." : "Private project: architecture shown at a high level.");
    set("h-meta", (t.hero.meta || []).map(function (m) { return "<span>" + m + "</span>"; }).join(""));
    set("h-scroll", t.hero.scroll || "");

    var counts = [P.length].concat(t.stats.slice(1).map(function (s) { return s.n; }));
    set("stats", t.stats.map(function (s, i) {
      return '<div class="stat"><b data-n="' + counts[i] + '" data-s="' + s.s + '">' + counts[i] + s.s + "</b><span>" + s.l + "</span></div>";
    }).join(""));

    var a = t.about;
    set("a-eyebrow", a.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("a-title", a.title);
    set("a-p1", a.p1); set("a-p2", a.p2); set("a-p3", a.p3); set("a-focus-t", a.focusTitle);
    set("a-focus", a.focus.map(function (f) { return '<div class="mini"><h4>' + f[0] + "</h4><p>" + f[1] + "</p></div>"; }).join(""));
    set("a-edu-t", a.eduTitle);
    set("a-edu", a.edu.map(function (e) { return "<div><small>" + e[0] + "</small><b>" + e[1] + "</b><span>" + e[2] + "</span></div>"; }).join(""));
    set("a-lang-t", a.langTitle);
    set("a-lang", a.langs.map(function (l) { return '<div class="lang"><div><span>' + l[0] + "</span><small>" + l[1] + '</small></div><i><b data-w="' + l[2] + '"></b></i></div>'; }).join(""));

    var p = t.projects;
    set("p-eyebrow", p.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("p-title", p.title); set("p-intro", p.intro);
    set("p-more-t", p.moreTitle); set("p-more", p.moreText); set("p-more-l", p.links.more + " ↗");
    renderFilters(); renderGrid();

    var l = t.lab;
    set("l-eyebrow", l.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("l-title", l.title); set("l-intro", l.intro);
    demoAnomaly(l.d1); demoQueue(l.d2);

    var e = t.exp;
    set("e-eyebrow", e.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("e-title", e.title);
    set("tl", e.items.map(function (j) {
      return '<article class="job reveal"><div class="date">' + j.date + "</div><div><h3>" + j.role + '</h3><p class="org">' + j.org + "</p><ul>" +
        j.bullets.map(function (b) { return "<li>" + b + "</li>"; }).join("") + '</ul><div class="tags">' + j.tags.map(function (g) { return "<span>" + g + "</span>"; }).join("") + "</div></div></article>";
    }).join(""));

    var s = t.skills;
    set("s-eyebrow", s.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("s-title", s.title);
    set("sk", s.groups.map(function (g) { return '<div class="grp reveal"><h3>' + g[0] + '</h3><div class="tags">' + g[1].map(function (x) { return "<span>" + x + "</span>"; }).join("") + "</div></div>"; }).join(""));
    set("s-cert-t", s.certTitle); set("s-learn-t", s.learnTitle);
    set("certs", s.certs.map(function (c) {
      var inner = "<b>" + c[0] + "</b><span>" + c[1] + "</span>";
      return c[2] ? '<a class="cert" href="' + c[2] + '" target="_blank" rel="noopener">' + inner + "</a>" : '<div class="cert">' + inner + "</div>";
    }).join(""));
    set("learn", s.learn.map(function (x) { return "<li>" + x + "</li>"; }).join(""));

    var c = t.contact;
    set("c-eyebrow", c.eyebrow.replace(/^(\d+)/, "<b>$1</b>")); set("c-title", c.title); set("c-text", c.text);
    set("c-mail", c.mail + " ↗"); set("c-copy", c.copy); set("c-cv", t.hero.cta2);
    set("f-note", t.footer); set("f-top", t.top + " ↑"); set("year", new Date().getFullYear());
    observe();
    if (current) openProject(current, true);
  }

  function visible() {
    var q = query.trim().toLowerCase();
    return P.filter(function (p) {
      if (filter !== "all" && p.cats.indexOf(filter) < 0) return false;
      if (!q) return true;
      var hay = [tx(p.title), tx(p.tag), p.stack.join(" "), tx(p.org || "")].join(" ").toLowerCase();
      return hay.indexOf(q) >= 0;
    });
  }
  function renderFilters() {
    var t = D[lang].projects.filters, keys = ["all", "agentic", "ml", "fullstack", "mobile", "iot", "cyber"];
    set("filters", keys.map(function (k) {
      var n = k === "all" ? P.length : P.filter(function (p) { return p.cats.indexOf(k) >= 0; }).length;
      return '<button data-f="' + k + '" class="' + (k === filter ? "on" : "") + '" aria-pressed="' + (k === filter) + '">' + t[k] + '<span class="count">' + n + "</span></button>";
    }).join("") + '<label class="search">' + icon("search2", 2) + '<input id="q" type="search" placeholder="' + esc(D[lang].projects.search) + '" value="' + esc(query) + '" aria-label="' + esc(D[lang].projects.search) + '"></label>');
    $$("#filters button").forEach(function (b) { b.onclick = function () { filter = b.dataset.f; renderFilters(); renderGrid(); }; });
    var qi = $("#q");
    qi.oninput = function () { query = qi.value; renderGrid(); };
  }
  function renderGrid() {
    var t = D[lang].projects, list = visible();
    set("grid", list.length ? list.map(function (p, i) {
      var art = p.art && ART[p.art];
      var visual = art
        ? '<div class="art"><svg class="scene" viewBox="0 0 340 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">' + art + "</svg></div>"
        : icon(p.icon, 1.3);
      var head = p.num
        ? '<div class="kind"><b>' + esc(p.num) + "</b>" + esc(tx(p.kind)) + '<i class="st ' + p.status + '">' + t.status[p.status] + "</i></div>"
        : "<small>" + esc(p.year + (p.org ? " · " + tx(p.org) : "") + " · " + t.status[p.status]) + "</small>";
      var badges = art
        ? ""
        : '<div class="badges"><span class="pill ' + p.status + '">' + t.status[p.status] + "</span>" + (p.caseStudy ? '<span class="case-badge">' + t.labels.caseStudy + "</span>" : "") + "</div>" + (p.featured ? '<span class="star">★</span>' : "");
      return '<button class="card" data-id="' + p.id + '" style="animation-delay:' + (i * 40) + 'ms" aria-label="' + esc(tx(p.title)) + '">' +
        '<div class="thumb' + (art ? " has-art" : "") + '">' + badges + visual + "</div>" +
        '<div class="body">' + head + "<h3>" + esc(tx(p.title)) + "</h3><p>" + esc(tx(p.tag)) + "</p>" +
        (p.metric ? '<div class="metric">' + esc(tx(p.metric)) + "</div>" : "") +
        '<div class="tags">' +
        p.stack.slice(0, 4).map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div></div></button>";
    }).join("") : '<p class="none">' + t.none + "</p>");
    $$("#grid .card").forEach(function (b) { b.onclick = function () { openProject(b.dataset.id); }; });
  }

  /* ---------- modal ---------- */
  var lastFocus = null;
  function openProject(id, silent) {
    var p = P.filter(function (x) { return x.id === id; })[0];
    if (!p) return;
    var t = D[lang].projects, L = t.labels;
    current = id;
    var h = '<button class="x" aria-label="' + t.close + '" id="xbtn">✕</button><div class="sh-head"><div class="row"><span class="pill public" style="position:static">' + t.status[p.status] + "</span>" +
      '<span class="pill" style="position:static">' + esc(p.year + (p.org ? " · " + tx(p.org) : "")) + '</span></div><h3 id="m-title">' + esc(tx(p.title)) + "</h3><p>" + esc(tx(p.tag)) + "</p></div><div class=\"sh-body\">";
    if (p.problem) h += "<div><h4>" + L.problem + "</h4><p>" + esc(tx(p.problem)) + "</p></div>";
    if (p.approach) h += "<div><h4>" + L.approach + "</h4><ul>" + tx(p.approach).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if (p.chart) {
      var c = p.chart, span = c.max - c.min;
      h += '<div class="chart"><b>' + esc(tx(c.title)) + "</b>" + c.data.map(function (d, i) {
        return '<div class="bar-row' + (i === c.hi ? " hi" : "") + '"><span>' + esc(d[0]) + '</span><i><u data-w="' + Math.round(((d[1] - c.min) / span) * 100) + '"></u></i><em>' + d[1].toFixed(1) + "%</em></div>";
      }).join("") + "<small>" + (lang === "fr" ? "L'axe commence à " : "Axis starts at ") + c.min + "%</small></div>";
    }
    if (p.decisions) h += '<div class="cs"><h4>' + L.decisions + "</h4><ul>" + tx(p.decisions).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if (p.results) h += "<div><h4>" + L.results + "</h4><ul>" + tx(p.results).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if (p.gallery) h += "<div><h4>" + L.gallery + '</h4><div class="gal' + (p.galleryWide ? " wide" : "") + '">' + p.gallery.map(function (g) { return '<img loading="lazy" src="' + g + '" alt="' + esc(tx(p.title)) + '">'; }).join("") + "</div></div>";
    h += "<div><h4>" + L.stack + '</h4><div class="tags">' + p.stack.map(function (s) { return "<span>" + esc(s) + "</span>"; }).join("") + "</div></div>";
    if (p.next) h += "<div><h4>" + L.next + "</h4><ul>" + tx(p.next).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>";
    if (p.notes) h += '<div class="note">' + esc(tx(p.notes)) + "</div>";
    if (p.links) {
      h += '<div class="links">' + (p.links.site ? '<a class="btn solid" target="_blank" rel="noreferrer" href="' + tx(p.links.site) + '">' + (p.links.siteLabel ? tx(p.links.siteLabel) : t.links.site) + " ↗</a>" : "") +
        (p.links.repo ? '<a class="btn ' + (p.links.site ? "plain" : "solid") + '" target="_blank" rel="noreferrer" href="' + p.links.repo + '">' + t.links.repo + " ↗</a>" : "") +
        (p.links.demo ? '<a class="btn plain" target="_blank" rel="noreferrer" href="' + p.links.demo + '">' + t.links.demo + " ↗</a>" : "") + "</div>";
    }
    h += "</div>";
    set("sheet", h);
    var ov = $("#overlay");
    if (!silent) lastFocus = document.activeElement;
    ov.classList.add("open"); document.body.style.overflow = "hidden"; ov.scrollTop = 0;
    $("#xbtn").onclick = closeProject;
    if (!silent) { try { history.replaceState(null, "", "#project=" + id); } catch (e) {} $("#xbtn").focus(); }
    setTimeout(function () { $$(".bar-row u").forEach(function (u) { u.style.width = u.dataset.w + "%"; }); }, 60);
  }
  function closeProject() {
    $("#overlay").classList.remove("open"); document.body.style.overflow = ""; current = null;
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $("#overlay").addEventListener("click", function (e) { if (e.target.id === "overlay") closeProject(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && current) closeProject();
    if (e.key === "Tab" && current) {
      var f = $$("#sheet a,#sheet button"); if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });


  /* ---------- lab demos ---------- */
  var NS = "http://www.w3.org/2000/svg";
  function rng(seed) { return function () { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
  function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
  var sigSeed = 7;
  function ctlRow(id, label, min, max, step, val, fmt) {
    return '<label for="' + id + '">' + label + '</label><input id="' + id + '" type="range" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"><output id="' + id + 'o">' + fmt(val) + "</output>";
  }
  var d1 = { thr: 3, win: 30, noise: 1 };
  function demoAnomaly(T) {
    var box = $("#demo1"); if (!box) return;
    box.innerHTML = "<h3>" + T.title + "</h3><p>" + T.text + '</p><svg class="plot" id="p1" viewBox="0 0 520 220" role="img" aria-label="' + esc(T.title) + '"></svg>' +
      '<div class="ctl">' + ctlRow("d1t", T.thr, 1.5, 6, 0.1, d1.thr, function (v) { return (+v).toFixed(1); }) + ctlRow("d1w", T.win, 10, 80, 5, d1.win, function (v) { return v; }) + ctlRow("d1n", T.noise, 0.5, 2, 0.1, d1.noise, function (v) { return (+v).toFixed(1); }) + "</div>" +
      '<div class="read" aria-live="polite"><span>' + T.det + ': <b id="r1a"></b></span><span>' + T.fa + ': <b id="r1b"></b></span></div><button class="mini-b" id="d1r">' + T.regen + '</button><p class="disc">' + T.note + "</p>";
    function draw() {
      d1.thr = +$("#d1t").value; d1.win = +$("#d1w").value; d1.noise = +$("#d1n").value;
      $("#d1to").textContent = d1.thr.toFixed(1); $("#d1wo").textContent = d1.win; $("#d1no").textContent = d1.noise.toFixed(1);
      var r = rng(sigSeed), N = 260, x = [], truth = [], i, faults = [[60, 72], [140, 150], [200, 215]];
      for (i = 0; i < N; i++) {
        var f = faults.some(function (q) { return i >= q[0] && i < q[1]; });
        truth.push(f); x.push(Math.sin(i / 14) * 1.2 + gauss(r) * d1.noise * 0.6 + (f ? 3.2 : 0));
      }
      var flag = [], hits = 0, fa = 0, k;
      for (i = 0; i < N; i++) {
        var a = Math.max(0, i - d1.win), seg = x.slice(a, i);
        if (seg.length < 8) { flag.push(false); continue; }
        var m = seg.reduce(function (u, v) { return u + v; }, 0) / seg.length;
        var sd = Math.sqrt(seg.reduce(function (u, v) { return u + (v - m) * (v - m); }, 0) / seg.length) || 1e-6;
        flag.push(Math.abs(x[i] - m) / sd > d1.thr);
      }
      faults.forEach(function (q) { for (k = q[0]; k < q[1]; k++) if (flag[k]) { hits++; break; } });
      for (i = 0; i < N; i++) if (flag[i] && !truth[i]) fa++;
      var svg = $("#p1"), W = 520, H = 220, mn = -5, mx = 8, X = function (j) { return 10 + (j / (N - 1)) * (W - 20); }, Y = function (v) { return H - 12 - ((v - mn) / (mx - mn)) * (H - 24); };
      var out = "";
      faults.forEach(function (q) { out += '<rect class="gt" x="' + X(q[0]) + '" y="6" width="' + (X(q[1]) - X(q[0])) + '" height="' + (H - 18) + '"/>'; });
      out += '<line class="ax" x1="10" x2="' + (W - 10) + '" y1="' + (H - 12) + '" y2="' + (H - 12) + '"/><polyline class="sig" points="' + x.map(function (v, j) { return X(j).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ") + '"/>';
      for (i = 0; i < N; i++) if (flag[i]) out += '<circle class="' + (truth[i] ? "hit" : "fa") + '" cx="' + X(i).toFixed(1) + '" cy="' + Y(x[i]).toFixed(1) + '" r="3"/>';
      out += '<text x="12" y="16">shaded = injected faults · green = detected · orange = false alarm</text>';
      svg.innerHTML = out;
      $("#r1a").textContent = hits + " / " + faults.length; $("#r1b").textContent = fa;
    }
    ["d1t", "d1w", "d1n"].forEach(function (id) { $("#" + id).oninput = draw; });
    $("#d1r").onclick = function () { sigSeed = Math.floor(Math.random() * 99999) + 1; draw(); };
    draw();
  }
  var d2 = { rho: 0.7, cv: 1, svc: 2 };
  function demoQueue(T) {
    var box = $("#demo2"); if (!box) return;
    box.innerHTML = "<h3>" + T.title + "</h3><p>" + T.text + '</p><svg class="plot" id="p2" viewBox="0 0 520 220" role="img" aria-label="' + esc(T.title) + '"></svg>' +
      '<div class="ctl">' + ctlRow("d2r", T.rho, 0.1, 0.95, 0.01, d2.rho, function (v) { return (+v).toFixed(2); }) + ctlRow("d2c", T.cv, 0, 3, 0.1, d2.cv, function (v) { return (+v).toFixed(1); }) + ctlRow("d2s", T.svc, 0.5, 10, 0.5, d2.svc, function (v) { return (+v).toFixed(1); }) + "</div>" +
      '<div class="read" aria-live="polite"><span>' + T.lat + ': <b id="r2a"></b></span><span>' + T.wait + ': <b id="r2b"></b></span></div><p class="disc">' + T.note + "</p>";
    function lat(r, cv, s) { return r * s * (1 + cv * cv) / (2 * (1 - r)) + s; }
    function draw() {
      d2.rho = +$("#d2r").value; d2.cv = +$("#d2c").value; d2.svc = +$("#d2s").value;
      $("#d2ro").textContent = d2.rho.toFixed(2); $("#d2co").textContent = d2.cv.toFixed(1); $("#d2so").textContent = d2.svc.toFixed(1);
      var W = 520, H = 220, ymax = Math.ceil(lat(0.95, d2.cv, d2.svc) / 10) * 10, X = function (r) { return 36 + ((r - 0.05) / 0.9) * (W - 52); }, Y = function (v) { return H - 24 - Math.min(v, ymax) / ymax * (H - 40); };
      var pts = [], r;
      for (r = 0.05; r <= 0.951; r += 0.01) pts.push(X(r).toFixed(1) + "," + Y(lat(r, d2.cv, d2.svc)).toFixed(1));
      var cur = lat(d2.rho, d2.cv, d2.svc);
      $("#p2").innerHTML = '<line class="ax" x1="36" x2="' + (W - 16) + '" y1="' + (H - 24) + '" y2="' + (H - 24) + '"/><line class="ax" x1="36" x2="36" y1="10" y2="' + (H - 24) + '"/>' +
        '<polyline class="cur" points="' + pts.join(" ") + '"/><line class="thr" x1="' + X(d2.rho) + '" x2="' + X(d2.rho) + '" y1="10" y2="' + (H - 24) + '"/><circle class="dot" cx="' + X(d2.rho).toFixed(1) + '" cy="' + Y(cur).toFixed(1) + '" r="5"/>' +
        '<text x="40" y="18">ms</text><text x="' + (W - 60) + '" y="' + (H - 8) + '">load ρ →</text><text x="12" y="' + (H - 22) + '">0</text><text x="4" y="' + (Y(ymax) + 4) + '">' + ymax + "</text>";
      $("#r2a").textContent = cur.toFixed(1) + " ms"; $("#r2b").textContent = (cur - d2.svc).toFixed(1) + " ms";
    }
    ["d2r", "d2c", "d2s"].forEach(function (id) { $("#" + id).oninput = draw; });
    draw();
  }

  /* ---------- UI wiring ---------- */
  $("#lang").onclick = function () { lang = lang === "fr" ? "en" : "fr"; store.set("lang", lang); render(); };
  $("#theme").onclick = function () {
    var next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next; store.set("theme", next);
    $('meta[name="theme-color"]').content = next === "light" ? "#f7f8f4" : "#090b0a"; render();
  };
  $("#menu").onclick = function () { var o = $("#nav").classList.toggle("open"); this.setAttribute("aria-expanded", String(o)); };
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#nav a")) { $("#nav").classList.remove("open"); } });
  $("#c-copy").onclick = function () {
    var b = this, done = function () { var o = b.textContent; b.textContent = D[lang].contact.copied + " ✓"; setTimeout(function () { b.textContent = D[lang].contact.copy; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(S.email).then(done, function () {}); else done();
  };

  /* progress bar + active nav */
  var prog = $("#progress");
  function onScroll() {
    var h = document.documentElement, max = h.scrollHeight - h.clientHeight;
    prog.style.width = (max > 0 ? (h.scrollTop / max) * 100 : 0) + "%";
    var cur = "";
    ["about", "projects", "lab", "experience", "skills", "contact"].forEach(function (id) {
      var el = document.getElementById(id); if (el && el.getBoundingClientRect().top < 140) cur = id;
    });
    $$("#nav a").forEach(function (a) { a.classList.toggle("active", a.dataset.nav === cur); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });

  /* reveal + counters + bars */
  var io = null;
  function observe() {
    if (!("IntersectionObserver" in window) || reduce) {
      $$(".reveal").forEach(function (e) { e.classList.add("show"); });
      $$(".lang b").forEach(function (b) { b.style.width = b.dataset.w + "%"; });
      return;
    }
    if (io) io.disconnect();
    io = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (!x.isIntersecting) return;
        var el = x.target; io.unobserve(el);
        if (el.classList.contains("reveal")) el.classList.add("show");
        if (el.classList.contains("lang")) { var b = $("b", el); b.style.width = b.dataset.w + "%"; }
        if (el.classList.contains("stat")) count($("b", el));
      });
    }, { threshold: 0.15 });
    $$(".reveal,.lang,.stat").forEach(function (e) { io.observe(e); });
  }
  function count(b) {
    var n = +b.dataset.n, s = b.dataset.s, start = null;
    function step(ts) { if (!start) start = ts; var k = Math.min((ts - start) / 1100, 1); b.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))) + (k === 1 ? s : ""); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }

  /* typed roles */
  var ti = 0, ci = 0, del = false, tm;
  function typed() {
    var el = $("#typed"), words = D[lang].hero.roles, w = words[ti % words.length];
    if (reduce) { el.textContent = words.join(" · "); return; }
    ci += del ? -1 : 1; el.textContent = w.slice(0, ci);
    var d = del ? 35 : 75;
    if (!del && ci === w.length) { del = true; d = 1400; } else if (del && ci === 0) { del = false; ti++; d = 350; }
    clearTimeout(tm); tm = setTimeout(typed, d);
  }

  /* hero network canvas */
  function net() {
    var cv = $("#net"); if (!cv || reduce) return;
    var ctx = cv.getContext("2d"), W, H, pts = [], mx = -999, my = -999, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, (W * H) / 18000)); pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25 });
    }
    size(); window.addEventListener("resize", size);
    cv.parentElement.addEventListener("mousemove", function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    cv.parentElement.addEventListener("mouseleave", function () { mx = my = -999; });
    var on = true; document.addEventListener("visibilitychange", function () { on = !document.hidden; if (on) loop(); });
    function color() { return getComputedStyle(document.documentElement).getPropertyValue("--green").trim() || "#a3e635"; }
    function loop() {
      if (!on) return;
      ctx.clearRect(0, 0, W, H); var g = color();
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        var dm = Math.hypot(p.x - mx, p.y - my);
        if (dm < 140) { p.x += (p.x - mx) * 0.004; p.y += (p.y - my) * 0.004; }
        ctx.beginPath(); ctx.arc(p.x, p.y, 1.6, 0, 7); ctx.fillStyle = g; ctx.globalAlpha = 0.8; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) { ctx.globalAlpha = (1 - d / 120) * 0.35; ctx.strokeStyle = g; ctx.lineWidth = 0.7; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* init */
  render(); onScroll(); typed(); net();
  var m = location.hash.match(/^#project=([\w-]+)/);
  if (m) openProject(m[1]);
})();
