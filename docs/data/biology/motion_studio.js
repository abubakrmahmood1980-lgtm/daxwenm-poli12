/* =====================================================================
   Bio12 Master Platform — Interactive Motion Graphics & Simulation Studio
   8 Dedicated Live Animated Motion Labs (Chapters 1 to 8 ONLY)
   ===================================================================== */

window.BIO12 = window.BIO12 || { chapters: {}, diagrams: [], motionLabs: [], infographics: [] };

(function () {
  // Exact textbook Kurdish Codon Table (Table 8-1, p. 157)
  const CODON_KU = {
    UUU:'فینیل ئەلانین', UUC:'فینیل ئەلانین', UUA:'لیوسین', UUG:'لیوسین',
    CUU:'لیوسین', CUC:'لیوسین', CUA:'لیوسین', CUG:'لیوسین',
    AUU:'ئایزۆلیوسین', AUC:'ئایزۆلیوسین', AUA:'ئایزۆلیوسین', AUG:'میسیۆنین (دەستپێک)',
    GUU:'ڤالین', GUC:'ڤالین', GUA:'ڤالین', GUG:'ڤالین',
    UCU:'سیرین', UCC:'سیرین', UCA:'سیرین', UCG:'سیرین',
    CCU:'پرۆلین', CCC:'پرۆلین', CCA:'پرۆلین', CCG:'پرۆلین',
    ACU:'سریۆنین', ACC:'سریۆنین', ACA:'سریۆنین', ACG:'سریۆنین',
    GCU:'ئەلانین', GCC:'ئەلانین', GCA:'ئەلانین', GCG:'ئەلانین',
    UAU:'تایرۆسین', UAC:'تایرۆسین', UAA:'وەستان (STOP)', UAG:'وەستان (STOP)',
    CAU:'هیستیدین', CAC:'هیستیدین', CAA:'گلوتامین', CAG:'گلوتامین',
    AAU:'ئەسپرژین', AAC:'ئەسپرژین', AAA:'لایسین', AAG:'لایسین',
    GAU:'ترشی ئەسپارتیک', GAC:'ترشی ئەسپارتیک', GAA:'ترشی گلوتامیک', GAG:'ترشی گلوتامیک',
    UGU:'سیستین', UGC:'سیستین', UGA:'وەستان (STOP)', UGG:'تریپتۆفان',
    CGU:'ئەرگنین', CGC:'ئەرگنین', CGA:'ئەرگنین', CGG:'ئەرگنین',
    AGU:'سیرین', AGC:'سیرین', AGA:'ئەرگنین', AGG:'ئەرگنین',
    GGU:'گلایسین', GGC:'گلایسین', GGA:'گلایسین', GGG:'گلایسین'
  };

  let activeCleanups = [];
  function runCleanups() {
    while (activeCleanups.length) {
      const fn = activeCleanups.pop();
      try { fn(); } catch (_) {}
    }
  }
  function setCleanup(fn) {
    runCleanups();
    if (typeof fn === 'function') activeCleanups.push(fn);
  }
  window.BIO12._registerCleanup = function (fn) {
    if (typeof fn === 'function') activeCleanups.push(fn);
  };
  window.BIO12.registerMotionCleanup = window.BIO12._registerCleanup;
  window.BIO12.cleanupMotion = runCleanups;

  window.BIO12.motionLabs = [
    // ======================== LAB 1: SLIDING FILAMENT ========================
    {
      id: 'motion-1',
      chapter: 1,
      icon: '💪',
      title: 'مۆشنگرافی گرژبوونی ماسولکە (خلیسکانی دەزووەکان)',
      subtitle: 'Sliding Filament Mechanism & ATP / Rigor Mortis Simulator',
      mount: function (el) {
        let progress = 0; // 0 = relaxed, 1 = fully contracted
        let playing = true;
        let dir = 1;
        let noATP = false;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <svg id="m1Svg" viewBox="0 0 800 340" style="width:100%;height:auto;display:block">
              <defs>
                <linearGradient id="m1Myosin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#f43f5e"/><stop offset="100%" stop-color="#9f1239"/>
                </linearGradient>
                <linearGradient id="m1Actin" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0284c7"/>
                </linearGradient>
                <linearGradient id="m1Z" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stop-color="#10b981"/><stop offset="100%" stop-color="#34d399"/>
                </linearGradient>
              </defs>
              <rect width="800" height="340" rx="14" fill="#091122"/>
              <text x="400" y="28" text-anchor="middle" fill="#e2e8f0" font-size="15" font-weight="800">پارچە ماسولکە (Sarcomere) — نێوان دوو هێڵی Z</text>
              <g id="m1Sarcomere"></g>
              <g id="m1Metrics" font-size="12.5" font-weight="700"></g>
            </svg>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m1Play">⏸️ وەستاندن</button>
              <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;color:#cbd5e1">
                ڕادەی گرژبوون:
                <input type="range" id="m1Slider" min="0" max="100" value="0" style="width:160px"/>
                <span id="m1Pct" style="min-width:40px;font-weight:800;color:#34d399">0%</span>
              </label>
              <button class="btn btn-sm" id="m1Rigor">⚡ تاقیکردنەوەی نەبوونی ATP (ڕەقبوونی دوای مردن)</button>
            </div>
            <div class="motion-narration" id="m1Narr"></div>
          </div>
        `;

        const gSarc = el.querySelector('#m1Sarcomere');
        const gMet = el.querySelector('#m1Metrics');
        const slider = el.querySelector('#m1Slider');
        const pctEl = el.querySelector('#m1Pct');
        const narrEl = el.querySelector('#m1Narr');
        const playBtn = el.querySelector('#m1Play');
        const rigorBtn = el.querySelector('#m1Rigor');

        function render() {
          const shift = progress * 92; // inward slide of each Z-line
          const zLeft = 90 + shift;
          const zRight = 710 - shift;
          const actinLen = 225; // CONSTANT! Exam trap!
          const myosinHalf = 145; // CONSTANT! Exam trap!
          const headAngle = -22 + progress * 44;

          let svg = '';
          // Sarcomere bracket
          svg += `<line x1="${zLeft}" y1="48" x2="${zRight}" y2="48" stroke="#fbbf24" stroke-width="2" stroke-dasharray="5,4"/>`;
          svg += `<text x="400" y="64" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="700">درێژی پارچە ماسولکە: ${Math.round(100 - progress * 30)}% (کەم دەکاتەوە!)</text>`;

          // Z-Lines
          svg += `<rect x="${zLeft - 6}" y="80" width="12" height="190" rx="4" fill="url(#m1Z)"/>`;
          svg += `<rect x="${zRight - 6}" y="80" width="12" height="190" rx="4" fill="url(#m1Z)"/>`;
          svg += `<text x="${zLeft}" y="290" text-anchor="middle" fill="#34d399" font-size="13" font-weight="800">هێڵی Z</text>`;
          svg += `<text x="${zRight}" y="290" text-anchor="middle" fill="#34d399" font-size="13" font-weight="800">هێڵی Z</text>`;

          // Thin Actin filaments attached ONLY to Z-lines (3 rows)
          [108, 175, 242].forEach(y => {
            svg += `<rect x="${zLeft + 6}" y="${y - 4}" width="${actinLen}" height="8" rx="4" fill="url(#m1Actin)"/>`;
            svg += `<rect x="${zRight - 6 - actinLen}" y="${y - 4}" width="${actinLen}" height="8" rx="4" fill="url(#m1Actin)"/>`;
            // Bead dots along actin
            for (let b = 18; b < actinLen; b += 22) {
              svg += `<circle cx="${zLeft + 6 + b}" cy="${y}" r="2.2" fill="#e0f2fe" opacity="0.7"/>`;
              svg += `<circle cx="${zRight - 6 - b}" cy="${y}" r="2.2" fill="#e0f2fe" opacity="0.7"/>`;
            }
          });

          // Thick Myosin filaments centered at x=400 (NEVER attached to Z-line!)
          [141, 208].forEach(y => {
            svg += `<rect x="${400 - myosinHalf}" y="${y - 8}" width="${myosinHalf * 2}" height="16" rx="8" fill="url(#m1Myosin)"/>`;
            // Cross-bridge heads pulling inward
            for (let dx = 34; dx <= myosinHalf - 16; dx += 28) {
              const lx = 400 - dx, rx = 400 + dx;
              const lockedGlow = noATP ? '#facc15' : '#fda4af';
              svg += `<g transform="translate(${lx},${y - 8}) rotate(${headAngle})"><line x1="0" y1="0" x2="-4" y2="-18" stroke="${lockedGlow}" stroke-width="3"/><circle cx="-4" cy="-20" r="4.5" fill="${lockedGlow}"/></g>`;
              svg += `<g transform="translate(${lx},${y + 8}) rotate(${-headAngle})"><line x1="0" y1="0" x2="-4" y2="18" stroke="${lockedGlow}" stroke-width="3"/><circle cx="-4" cy="20" r="4.5" fill="${lockedGlow}"/></g>`;
              svg += `<g transform="translate(${rx},${y - 8}) rotate(${-headAngle})"><line x1="0" y1="0" x2="4" y2="-18" stroke="${lockedGlow}" stroke-width="3"/><circle cx="4" cy="-20" r="4.5" fill="${lockedGlow}"/></g>`;
              svg += `<g transform="translate(${rx},${y + 8}) rotate(${headAngle})"><line x1="0" y1="0" x2="4" y2="18" stroke="${lockedGlow}" stroke-width="3"/><circle cx="4" cy="20" r="4.5" fill="${lockedGlow}"/></g>`;
            }
          });

          // ATP Sparkles when active
          if (!noATP && progress > 0.08 && progress < 0.95) {
            svg += `<text x="300" y="135" fill="#fde047" font-size="11" font-weight="900">⚡ATP</text>`;
            svg += `<text x="485" y="215" fill="#fde047" font-size="11" font-weight="900">⚡ATP</text>`;
          }
          gSarc.innerHTML = svg;

          gMet.innerHTML = `
            <rect x="20" y="302" width="245" height="28" rx="8" fill="#1e293b"/>
            <text x="142" y="320" text-anchor="middle" fill="#38bdf8">دەزووی ئەکتین: درێژی جێگیرە (ناگۆڕێت)</text>
            <rect x="278" y="302" width="245" height="28" rx="8" fill="#1e293b"/>
            <text x="400" y="320" text-anchor="middle" fill="#fb7185">دەزووی مایۆسین: درێژی جێگیرە (ناگۆڕێت)</text>
            <rect x="536" y="302" width="244" height="28" rx="8" fill="#1e293b"/>
            <text x="658" y="320" text-anchor="middle" fill="${noATP ? '#facc15' : '#34d399'}">${noATP ? '⚠️ بێ ATP: نوکەکان قفڵ بوون!' : '✅ ATP هەیە: خلیسکانی ئاسایی'}</text>
          `;

          pctEl.textContent = Math.round(progress * 100) + '%';
          slider.value = Math.round(progress * 100);
          if (noATP) {
            narrEl.innerHTML = '⚠️ <strong>تەڵەی وزاری (ڕەقبوونی دوای مردن / Rigor Mortis):</strong> ATP پێویستە نەک تەنها بۆ گرژبوون، بەڵکو بۆ <u>جیاکردنەوەی</u> نوکەکانی مایۆسین لە ئەکتین و خاوبوونەوەش! بێ ATP نوکەکانی مایۆسین بە ئەکتینەوە قفڵ دەبن و ماسولکە ڕەق دەبێت.';
          } else if (progress < 0.2) {
            narrEl.innerHTML = '🔹 <strong>باری خاوبوونەوە:</strong> سەرنج بدە لە باری خاوبوونەوەشدا دەزووەکانی ئەکتین و مایۆسین کەمێک بەناویەکداچوون (ئەمە تەڵەی وزاری ٢٠٢٥–٢٠٢٦ خ١ پ٧ بوو!). تەنها ئەکتین بە هێڵی Zـەوە بەستراوە.';
          } else if (progress < 0.85) {
            narrEl.innerHTML = '🔥 <strong>قۆناغی گرژبوون:</strong> نوکەکانی دەزووی مایۆسین دەبەسترێن بە شوێنی نێوان مۆرووەکانی ئەکتینەوە و بەرەو ناوەڕاست دەیانکێشن؛ هەردوو هێڵی Z لەیەک نزیک دەبنەوە بێ ئەوەی درێژی ئەکتین یان مایۆسین بگۆڕێت!';
          } else {
            narrEl.innerHTML = '✅ <strong>تەواو گرژبوو:</strong> درێژی پارچە ماسولکە کەمترینە و بەرکەوتنی ئەکتین و مایۆسین زۆرترینە. بۆ گەڕانەوە بۆ خاوبوونەوە، وزەی ATP پێویستە.';
          }
        }

        function tick() {
          if (playing && !noATP) {
            progress += dir * 0.008;
            if (progress >= 1) { progress = 1; dir = -1; }
            if (progress <= 0) { progress = 0; dir = 1; }
            render();
          }
          rafId = requestAnimationFrame(tick);
        }

        playBtn.onclick = () => {
          playing = !playing;
          playBtn.textContent = playing ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        slider.oninput = () => {
          if (noATP) return;
          playing = false;
          playBtn.textContent = '▶️ کارپێکردن';
          progress = Number(slider.value) / 100;
          render();
        };
        rigorBtn.onclick = () => {
          noATP = !noATP;
          if (noATP) { progress = 0.88; playing = false; playBtn.textContent = '▶️ کارپێکردن'; }
          rigorBtn.classList.toggle('btn-warn', noATP);
          render();
        };

        render();
        rafId = requestAnimationFrame(tick);
        setCleanup(() => cancelAnimationFrame(rafId));
      }
    },

    // ======================== LAB 2: HEART ECG + ABO BLOOD LAB ========================
    {
      id: 'motion-2',
      chapter: 2,
      icon: '🫀',
      title: 'مۆشنگرافی سووڕی دڵ (ECG) و تاقیگەی گواستنەوەی خوێن (ABO/Rh)',
      subtitle: 'Live Cardiac Cycle (0.8s P-QRS-T) & Interactive Blood Agglutination Lab',
      mount: function (el) {
        let t = 0; // 0..0.8 seconds
        let playing = true;
        let rafId = null;
        let donor = 'AB+';
        let recip = 'O-';

        const types = ['O-', 'O+', 'A-', 'A+', 'B-', 'B+', 'AB-', 'AB+'];
        function analyzeTransfusion(d, r) {
          const dA = d.includes('A'), dB = d.includes('B'), dRh = d.includes('+');
          const rA = r.includes('A'), rB = r.includes('B'), rRh = r.includes('+');
          const reactions = [];
          if (dA && !rA) reactions.push('دژەپەیداکەری A (بەخشەر) × دژەتەنی A (وەرگر)');
          if (dB && !rB) reactions.push('دژەپەیداکەری B (بەخشەر) × دژەتەنی B (وەرگر)');
          if (dRh && !rRh) reactions.push('دژەپەیداکەری Rh (بەخشەر) × دژەتەنی Rh (وەرگر)');
          return { clump: reactions.length > 0, reactions };
        }

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:16px;align-items:center" class="m2-grid">
              <svg viewBox="0 0 460 300" style="width:100%;height:auto;background:#091122;border-radius:12px">
                <text x="230" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="800">سووڕی کارەبایی و میکانیکی دڵ (0.8 چرکە)</text>
                <!-- Heart schematic -->
                <g id="m2Heart" transform="translate(30,40)">
                  <path id="m2RA" d="M85,55 C55,55 45,95 65,115 L105,115 L105,55 Z" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/>
                  <path id="m2RV" d="M65,120 L105,120 L105,195 C80,190 55,160 65,120 Z" fill="#1e40af" stroke="#60a5fa" stroke-width="2"/>
                  <path id="m2LA" d="M115,55 L155,55 C175,95 165,115 155,115 L115,115 Z" fill="#dc2626" stroke="#fca5a5" stroke-width="2"/>
                  <path id="m2LV" d="M115,120 L155,120 C168,165 142,198 115,200 Z" fill="#b91c1c" stroke="#f87171" stroke-width="2"/>
                  <line x1="110" y1="50" x2="110" y2="202" stroke="#cbd5e1" stroke-width="4"/>
                  <!-- Nodes -->
                  <circle id="m2SA" cx="72" cy="72" r="8" fill="#fbbf24"/>
                  <text x="52" y="62" fill="#fde047" font-size="10" font-weight="800">SA</text>
                  <circle id="m2AV" cx="105" cy="113" r="7" fill="#34d399"/>
                  <text x="122" y="108" fill="#6ee7b7" font-size="10" font-weight="800">AV</text>
                  <!-- Valve indicators -->
                  <text id="m2Sound" x="110" y="232" text-anchor="middle" fill="#fbbf24" font-size="13" font-weight="900"></text>
                </g>
                <!-- Live ECG Trace -->
                <g transform="translate(225,55)">
                  <rect x="0" y="0" width="215" height="170" rx="10" fill="#060d19" stroke="#1e293b"/>
                  <line x1="10" y1="110" x2="205" y2="110" stroke="#1e293b" stroke-width="1"/>
                  <path d="M10,110 L22,110 Q32,85 42,110 L55,110 L62,122 L72,32 L82,135 L92,110 L118,110 Q140,70 162,110 L205,110" fill="none" stroke="#10b981" stroke-width="3"/>
                  <text x="32" y="82" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="900">P</text>
                  <text x="72" y="24" text-anchor="middle" fill="#f43f5e" font-size="12" font-weight="900">QRS</text>
                  <text x="140" y="64" text-anchor="middle" fill="#a78bfa" font-size="12" font-weight="900">T</text>
                  <line id="m2Cursor" x1="10" y1="10" x2="10" y2="160" stroke="#fbbf24" stroke-width="2"/>
                  <text id="m2PhaseLbl" x="108" y="155" text-anchor="middle" fill="#e2e8f0" font-size="11.5" font-weight="700"></text>
                </g>
              </svg>

              <!-- Interactive ABO / Rh Transfusion Slide Lab -->
              <div style="background:#0f1a2e;border:1px solid #1e293b;border-radius:14px;padding:14px">
                <div style="font-weight:800;font-size:.95rem;margin-bottom:10px;color:#38bdf8">🩸 تاقیگەی گواستنەوەی خوێن (ABO و Rh)</div>
                <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
                  <label style="font-size:.8rem;color:#cbd5e1">بەخشەر (Donor):
                    <select id="m2Donor" style="width:100%;margin-top:4px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #334155;color:#fff;font-weight:800">
                      ${types.map(x => `<option value="${x}" ${x === donor ? 'selected' : ''}>${x}</option>`).join('')}
                    </select>
                  </label>
                  <label style="font-size:.8rem;color:#cbd5e1">وەرگر (Recipient):
                    <select id="m2Recip" style="width:100%;margin-top:4px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #334155;color:#fff;font-weight:800">
                      ${types.map(x => `<option value="${x}" ${x === recip ? 'selected' : ''}>${x}</option>`).join('')}
                    </select>
                  </label>
                </div>
                <svg id="m2Slide" viewBox="0 0 260 110" style="width:100%;height:auto;border-radius:10px;background:#fef2f2;border:2px solid #334155"></svg>
                <div id="m2BloodRes" style="margin-top:8px;font-size:.82rem;line-height:1.6"></div>
              </div>
            </div>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m2Play">⏸️ وەستاندنی دڵ</button>
              <span style="font-size:.82rem;color:#94a3b8">تەڵەی وزاری ٢٠٢٥–٢٠٢٦ خ١ پ١٢: تاقیبکەرەوە <code style="color:#fbbf24">AB+ → O-</code> (هەرسێ کارلێکی A و B و Rh ڕوودەدەن!)</span>
            </div>
            <div class="motion-narration" id="m2Narr"></div>
          </div>
        `;

        const cursor = el.querySelector('#m2Cursor');
        const phaseLbl = el.querySelector('#m2PhaseLbl');
        const soundEl = el.querySelector('#m2Sound');
        const m2RA = el.querySelector('#m2RA'), m2LA = el.querySelector('#m2LA');
        const m2RV = el.querySelector('#m2RV'), m2LV = el.querySelector('#m2LV');
        const m2SA = el.querySelector('#m2SA'), m2AV = el.querySelector('#m2AV');
        const narr = el.querySelector('#m2Narr');

        function renderBlood() {
          const res = analyzeTransfusion(donor, recip);
          const slide = el.querySelector('#m2Slide');
          const out = el.querySelector('#m2BloodRes');
          if (res.clump) {
            // Clumped aggregates
            slide.innerHTML = `
              <rect width="260" height="110" fill="#fee2e2"/>
              <g fill="#991b1b" opacity="0.92">
                <circle cx="65" cy="45" r="14"/><circle cx="78" cy="52" r="12"/><circle cx="58" cy="59" r="11"/>
                <circle cx="145" cy="40" r="13"/><circle cx="158" cy="48" r="15"/><circle cx="140" cy="56" r="11"/>
                <circle cx="205" cy="65" r="13"/><circle cx="192" cy="72" r="12"/><circle cx="212" cy="52" r="10"/>
                <circle cx="105" cy="82" r="10"/><circle cx="116" cy="78" r="9"/>
              </g>
              <text x="130" y="102" text-anchor="middle" fill="#991b1b" font-size="12" font-weight="900">⚠️ تۆپەڵبوون ڕوودەدات (ناگونجێت!)</text>
            `;
            out.innerHTML = `<div style="color:#fca5a5;font-weight:800">❌ مەترسیدارە! ${res.reactions.length} کارلێکی تۆپەڵبوون ڕوودەدات:</div>` +
              res.reactions.map(r => `<div style="color:#e2e8f0">• ${r}</div>`).join('');
          } else {
            let dots = '';
            for (let i = 0; i < 42; i++) {
              const cx = 18 + (i % 7) * 37 + ((i * 11) % 9);
              const cy = 16 + Math.floor(i / 7) * 14;
              dots += `<circle cx="${cx}" cy="${cy}" r="4.2" fill="#dc2626" opacity="0.82"/>`;
            }
            slide.innerHTML = `<rect width="260" height="110" fill="#fff1f2"/>${dots}<text x="130" y="102" text-anchor="middle" fill="#15803d" font-size="12" font-weight="900">✅ تۆپەڵبوون ڕوونادات (سەلامەتە)</text>`;
            out.innerHTML = `<div style="color:#4ade80;font-weight:800">✅ گواستنەوەی ${donor} بۆ ${recip} سەلامەتە! هیچ دژەتەنێکی وەرگر هێرش ناکاتە سەر دژەپەیداکەرەکانی بەخشەر.</div>`;
          }
        }

        el.querySelector('#m2Donor').onchange = (e) => { donor = e.target.value; renderBlood(); };
        el.querySelector('#m2Recip').onchange = (e) => { recip = e.target.value; renderBlood(); };

        function renderHeart() {
          const frac = t / 0.8;
          cursor.setAttribute('x1', 10 + frac * 195);
          cursor.setAttribute('x2', 10 + frac * 195);

          if (t < 0.14) {
            // P wave: Atrial systole (0.1s)
            m2SA.setAttribute('r', '12'); m2AV.setAttribute('r', '6');
            m2RA.style.transform = 'scale(0.92)'; m2LA.style.transform = 'scale(0.92)';
            m2RV.style.transform = 'scale(1)'; m2LV.style.transform = 'scale(1)';
            phaseLbl.textContent = 'شەپۆلی P (0.1 چرکە) — گرژبوونی گوێچکەڵەکان';
            soundEl.textContent = '⚡ گرێی SA کارایە';
            narr.innerHTML = '🔵 <strong>قۆناغی ١ — شەپۆلی P (0.1 چرکە):</strong> گرێی گیرفانی گوێچکەڵە (SA) تەوژم دەنێرێت، هەردوو گوێچکەڵە گرژدەبن و خوێن بە زمانە دووپەڕەیی و سێ‌پەڕەییە کراوەکاندا دەڕژێتە هەردوو سکۆڵە.';
          } else if (t < 0.44) {
            // QRS: Ventricular systole (0.3s)
            m2SA.setAttribute('r', '7'); m2AV.setAttribute('r', '12');
            m2RA.style.transform = 'scale(1)'; m2LA.style.transform = 'scale(1)';
            m2RV.style.transform = 'scale(0.9)'; m2LV.style.transform = 'scale(0.9)';
            phaseLbl.textContent = 'شەپۆلی QRS (0.3 چرکە) — گرژبوونی سکۆڵەکان';
            soundEl.textContent = '🔊 دەنگی «ڵەب» (داخرانی دووپەڕەیی و سێ‌پەڕەیی)';
            narr.innerHTML = '🔴 <strong>قۆناغی ٢ — شەپۆلی QRS (0.3 چرکە):</strong> گرێی گوێچکەڵە-سکۆڵە (AV) سکۆڵەکان گرژ دەکات؛ زمانە دووپەڕەیی و سێ‌پەڕەیی دادەخرێن (دەنگی ڵەب) و خوێن پاڵدەنرێت بۆ شاخوێنبەر و سییەخوێنبەر.';
          } else {
            // T wave / Diastole (0.4s)
            m2SA.setAttribute('r', '7'); m2AV.setAttribute('r', '7');
            m2RA.style.transform = 'scale(1.03)'; m2LA.style.transform = 'scale(1.03)';
            m2RV.style.transform = 'scale(1.03)'; m2LV.style.transform = 'scale(1.03)';
            phaseLbl.textContent = 'شەپۆلی T (0.4 چرکە) — خاوبوونەوە (درێژترین!)';
            soundEl.textContent = '🔊 دەنگی «دەب» (داخرانی زمانە کەوانەییەکان)';
            narr.innerHTML = '🟣 <strong>قۆناغی ٣ — خاوبوونەوە / T (0.4 چرکە — نیوەی تەواوی سووڕەکە!):</strong> زمانە کەوانەییەکان دادەخرێن (دەنگی دەب)، دڵ پشوو دەدات و خوێن دەگەڕێتەوە ناو گوێچکەڵەکان (کاتی خاوبوونەوە زیاترە لە گرژبوونی گوێچکەڵە — وزاری ٢٠٢٤–٢٠٢٥ خ٢ پ٨!).';
          }
        }

        function tick() {
          if (playing) {
            t = (t + 0.0045) % 0.8;
            renderHeart();
          }
          rafId = requestAnimationFrame(tick);
        }
        el.querySelector('#m2Play').onclick = (e) => {
          playing = !playing;
          e.target.textContent = playing ? '⏸️ وەستاندنی دڵ' : '▶️ کارپێکردنی دڵ';
        };

        renderBlood();
        renderHeart();
        rafId = requestAnimationFrame(tick);
        setCleanup(() => cancelAnimationFrame(rafId));
      }
    },

    // ======================== LAB 3: IMMUNE 9 STEPS + HIV STAGES ========================
    {
      id: 'motion-3',
      chapter: 3,
      icon: '🛡️',
      title: 'مۆشنگرافی ٩ هەنگاوەکەی بەرگریی تایبەت و قۆناغەکانی ڤایرۆسی HIV',
      subtitle: '9-Step Immune Cascade (Cell-Mediated & Humoral) + Interactive HIV Timeline',
      mount: function (el) {
        let step = 1;
        let timer = null;
        let hivYear = 1; // 0..10

        const steps = [
          { n: 1, title: 'قووتدانی ڤایرۆس لەلایەن هەڵلوشێنەری گەورەوە', desc: 'خانەی هەڵلوشێنەری گەورە (Macrophage) ڤایرۆسەکە قووت دەدات و پارچە دژەپەیداکەرەکان لەسەر ڕووەکەی دەردەخات.' },
          { n: 2, title: 'بەستنەوەی خانەی T یارمەتیدەر و دەردانی ئینتەرلوکین-١', desc: 'تەنها دوای بەستنەوەی وەرگرە پڕۆتینی سەر خانەی T یارمەتیدەر بە دژەپەیداکەرە ڤایرۆسییەکەوە، هەڵلوشێنەری گەورە ئینتەرلوکین-١ (IL-1) دەردەدات! (وزاری ٢٠٢٤–٢٠٢٥ خ١ پ١٦)' },
          { n: 3, title: 'چالاکبوونی T یارمەتیدەر و دەردانی ئینتەرلوکین-٢', desc: 'ئینتەرلوکین-١ خانەی T یارمەتیدەر چالاک دەکات تا ئینتەرلوکین-٢ (IL-2) دەربدات و هەردوو لقی بەرگری (خانەیی و دەردانی) چالاک بکات.' },
          { n: 4, title: 'لقی خانەیی: خانەی T ژەهراوی (Cytotoxic T)', desc: 'ئینتەرلوکین-٢ هانی دابەشبوونی خانەکانی T ژەهراوی دەدات؛ ئەوانیش پەردەی خانە تووشبووەکان بە ڤایرۆس کون دەکەن و تێکیاندەشکێنن.' },
          { n: 5, title: 'لقی دەردانی: چالاکبوونی خانەکانی B', desc: 'هاوکات ئینتەرلوکین-٢ هانی خانەکانی B دەدات بۆ دابەشبوون و گۆڕان بۆ دوو جۆر خانە: پلازمە خانە و بیرخەرەوە خانە.' },
          { n: 6, title: 'پلازمە خانەکان ← دژەتەنەکان ← سیستەمی تەواوکار', desc: 'پلازمە خانەکان ملیۆنان دژەتەن دەردەدەن کە بە دژەپەیداکەرەوە دەبەسترێن، ڕێگە لە چوونەژوور و زۆربوونیان دەگرن و سیستەمی تەواوکار چالاک دەکەن! بیرخەرەوە خانەکان بۆ وەڵامدانەوەی دووەمی خێرا دەمێننەوە.' }
        ];

        el.innerHTML = `
          <div class="motion-canvas-box">
            <svg id="m3Svg" viewBox="0 0 800 280" style="width:100%;height:auto;background:#091122;border-radius:12px"></svg>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m3Next">⏭️ هەنگاوی دواتر</button>
              <button class="btn btn-sm" id="m3Auto">▶️ نمایشی خۆکار</button>
              <div style="display:flex;gap:5px">${steps.map(s => `<button class="btn btn-sm m3-step-btn" data-s="${s.n}">${s.n}</button>`).join('')}</div>
            </div>
            <div class="motion-narration" id="m3Narr"></div>

            <!-- Interactive HIV Stage Scrubber -->
            <div style="margin-top:16px;padding:16px;background:#0f172a;border:1px solid #334155;border-radius:14px">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
                <strong style="color:#f43f5e">🦠 تاقیگەی هەرسێ قۆناغەکەی تووشبوون بە HIV (شێوە 3-11):</strong>
                <label style="font-size:.84rem;color:#cbd5e1">کاتی تێپەڕبوو دوای تووشبوون:
                  <input type="range" id="m3HivSlider" min="0" max="10" step="0.2" value="1" style="width:180px"/>
                  <span id="m3HivTime" style="color:#fbbf24;font-weight:800"></span>
                </label>
              </div>
              <div id="m3HivReadout" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:.84rem"></div>
            </div>
          </div>
        `;

        function drawImmune() {
          const s = steps[step - 1];
          const active = (n) => step >= n ? 1 : 0.22;
          const pulse = (n) => step === n ? '#fbbf24' : '#334155';
          el.querySelector('#m3Svg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="800">زنجیرەی وەڵامدانەوەی بەرگریی تایبەت (شێوە 3-7) — هەنگاوی ${step} لە 6</text>
            <!-- Macrophage -->
            <g opacity="${active(1)}">
              <circle cx="105" cy="145" r="46" fill="#1e3a8a" stroke="${pulse(1)}" stroke-width="3"/>
              <text x="105" y="140" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">هەڵلوشێنەری</text>
              <text x="105" y="157" text-anchor="middle" fill="#93c5fd" font-size="11.5" font-weight="700">گەورە</text>
              <polygon points="151,145 162,138 162,152" fill="#f43f5e"/>
            </g>
            <!-- IL-1 arrow -->
            <g opacity="${active(2)}">
              <line x1="164" y1="145" x2="232" y2="145" stroke="#fbbf24" stroke-width="3" stroke-dasharray="6,3"/>
              <text x="198" y="128" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">IL-1</text>
            </g>
            <!-- Helper T -->
            <g opacity="${active(2)}">
              <circle cx="285" cy="145" r="46" fill="#065f46" stroke="${pulse(2) === '#fbbf24' || pulse(3) === '#fbbf24' ? '#fbbf24' : '#10b981'}" stroke-width="3"/>
              <text x="285" y="140" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">خانەی T</text>
              <text x="285" y="157" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="700">یارمەتیدەر</text>
            </g>
            <!-- IL-2 Split -->
            <g opacity="${active(3)}">
              <path d="M332,125 L435,78" stroke="#38bdf8" stroke-width="3" stroke-dasharray="6,3"/>
              <path d="M332,165 L435,212" stroke="#c084fc" stroke-width="3" stroke-dasharray="6,3"/>
              <text x="382" y="92" fill="#38bdf8" font-size="11.5" font-weight="900">IL-2</text>
              <text x="382" y="210" fill="#c084fc" font-size="11.5" font-weight="900">IL-2</text>
            </g>
            <!-- Top branch: Cytotoxic T -->
            <g opacity="${active(4)}">
              <rect x="440" y="42" width="145" height="68" rx="14" fill="#7c2d12" stroke="${pulse(4)}" stroke-width="3"/>
              <text x="512" y="70" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">خانەی T ژەهراوی</text>
              <text x="512" y="89" text-anchor="middle" fill="#fdba74" font-size="10.5">بەرگریی خانەیی</text>
              <line x1="586" y1="76" x2="635" y2="76" stroke="#f97316" stroke-width="3"/>
              <rect x="638" y="46" width="140" height="60" rx="12" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
              <text x="708" y="72" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">کونکردن و تەقاندنی</text>
              <text x="708" y="90" text-anchor="middle" fill="#fff" font-size="11">خانەی تووشبوو 💥</text>
            </g>
            <!-- Bottom branch: B Cell -> Plasma + Memory -->
            <g opacity="${active(5)}">
              <rect x="440" y="176" width="135" height="68" rx="14" fill="#4c1d95" stroke="${pulse(5)}" stroke-width="3"/>
              <text x="507" y="204" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">خانەی B</text>
              <text x="507" y="223" text-anchor="middle" fill="#ddd6fe" font-size="10.5">بەرگریی دەردانی</text>
            </g>
            <g opacity="${active(6)}">
              <line x1="576" y1="196" x2="635" y2="178" stroke="#a855f7" stroke-width="2.5"/>
              <line x1="576" y1="224" x2="635" y2="238" stroke="#34d399" stroke-width="2.5"/>
              <rect x="638" y="148" width="142" height="52" rx="10" fill="#3b0764" stroke="${pulse(6)}" stroke-width="2.5"/>
              <text x="709" y="170" text-anchor="middle" fill="#f5d0fe" font-size="11" font-weight="800">پلازمە خانە ← دژەتەن (Y)</text>
              <text x="709" y="188" text-anchor="middle" fill="#c084fc" font-size="10">+ چالاککردنی تەواوکار</text>
              <rect x="638" y="212" width="142" height="44" rx="10" fill="#064e3b" stroke="#10b981" stroke-width="2"/>
              <text x="709" y="238" text-anchor="middle" fill="#6ee7b7" font-size="11" font-weight="800">بیرخەرەوە خانە (دووەمی)</text>
            </g>
          `;
          el.querySelector('#m3Narr').innerHTML = `<strong>هەنگاوی ${s.n}: ${s.title}</strong> — ${s.desc}`;
          el.querySelectorAll('.m3-step-btn').forEach(b => b.classList.toggle('btn-primary', Number(b.dataset.s) === step));
        }

        function drawHiv() {
          const y = hivYear;
          let stage, tCount, rna, note, color;
          if (y < 0.8) {
            stage = 'قۆناغی یەکەم (بێ نیشانە / سەرەتایی)';
            tCount = Math.round(950 - y * 350);
            rna = 'زۆر بەرز دەبێتەوە (پاشان دادەبەزێت)';
            note = 'لە سەرەتای ئەم قۆناغەدا (ماوەی پەنجەرە) لەوانەیە پشکنینی دژەتەنی HIV هێشتا ئەرێنی نەبێت! ڤایرۆس خێرا دووهێند دەبێت.';
            color = '#38bdf8';
          } else if (y < 7.5) {
            stage = 'قۆناغی دووەم (سەرهەڵدانی نیشانە سووکەکان)';
            tCount = Math.round(670 - (y - 0.8) * 68);
            rna = 'بەردەوام زیاد دەکات';
            note = 'ژمارەی خانەکانی T یارمەتیدەر بەردەوام کەم دەبێتەوە؛ خانەکانی B هێشتا بڕێکی زۆر دژەتەن بەرهەم دەهێنن (وزاری ٢٠٢٥–٢٠٢٦ خ١ پ٢٠).';
            color = '#fbbf24';
          } else {
            stage = 'قۆناغی سێیەم — نەخۆشی ئایدز (AIDS)';
            tCount = Math.max(20, Math.round(195 - (y - 7.5) * 65));
            rna = 'لە لووتکەدایە (ملیۆنان کۆپی)';
            note = '⚠️ ژمارەی خانەی T یارمەتیدەر دابەزیوە بۆ خوار ٢٠٠ خانە/ملیلیتر! خانەکانی B و T ژەهراوی چالاک ناکرێن و تووشبوونە هەلپەرستەکان (وەک سییەهەوکردنی چیکڵدانەیی) سەرهەڵدەدەن.';
            color = '#ef4444';
          }
          el.querySelector('#m3HivTime').textContent = y < 1 ? `${Math.round(y * 12)} مانگ` : `${y.toFixed(1)} ساڵ`;
          el.querySelector('#m3HivReadout').innerHTML = `
            <div style="background:#1e293b;padding:10px;border-radius:10px;border-right:3px solid ${color}">
              <div style="color:#94a3b8;font-size:.75rem">قۆناغی تووشبوون</div>
              <div style="font-weight:800;color:${color}">${stage}</div>
            </div>
            <div style="background:#1e293b;padding:10px;border-radius:10px">
              <div style="color:#94a3b8;font-size:.75rem">خانەی T یارمەتیدەر (لە هەر mL)</div>
              <div style="font-weight:900;font-size:1.1rem;color:${tCount < 200 ? '#ef4444' : '#34d399'}">${tCount} خانە/mL ${tCount < 200 ? '(<200 = ئایدز!)' : ''}</div>
            </div>
            <div style="background:#1e293b;padding:10px;border-radius:10px">
              <div style="color:#94a3b8;font-size:.75rem">ئاستی RNAـی ڤایرۆسی HIV</div>
              <div style="font-weight:800;color:#fca5a5">${rna}</div>
            </div>
            <div style="grid-column:1/-1;background:rgba(244,63,94,.08);padding:10px 12px;border-radius:10px;color:#e2e8f0">${note}</div>
          `;
        }

        el.querySelector('#m3Next').onclick = () => { step = step >= 6 ? 1 : step + 1; drawImmune(); };
        el.querySelectorAll('.m3-step-btn').forEach(b => b.onclick = () => { step = Number(b.dataset.s); drawImmune(); });
        el.querySelector('#m3Auto').onclick = (e) => {
          if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶️ نمایشی خۆکار'; }
          else {
            e.target.textContent = '⏸️ وەستاندن';
            timer = setInterval(() => { step = step >= 6 ? 1 : step + 1; drawImmune(); }, 2300);
          }
        };
        el.querySelector('#m3HivSlider').oninput = (e) => { hivYear = Number(e.target.value); drawHiv(); };

        drawImmune();
        drawHiv();
        setCleanup(() => { if (timer) clearInterval(timer); });
      }
    },

    // ======================== LAB 4: ACTION POTENTIAL + COCAINE SYNAPSE ========================
    {
      id: 'motion-4',
      chapter: 4,
      icon: '⚡',
      title: 'مۆشنگرافی ئەرکی کار (-70 تا +40 mV) و کاریگەری کۆکایین لەسەر گەیێنکە دەمار',
      subtitle: 'Live Nerve Impulse Propagation (Na⁺ / K⁺) & Cocaine Dopamine Receptor Simulator',
      mount: function (el) {
        let pos = 0; // 0..1 along axon
        let playing = true;
        let cocaine = false;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:grid;grid-template-columns:1.25fr 1fr;gap:14px;align-items:center">
              <svg id="m4Axon" viewBox="0 0 460 280" style="width:100%;height:auto;background:#091122;border-radius:12px"></svg>
              <svg id="m4Syn" viewBox="0 0 360 280" style="width:100%;height:auto;background:#091122;border-radius:12px"></svg>
            </div>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m4Play">⏸️ وەستاندنی ڕاگەیاندن</button>
              <button class="btn btn-sm" id="m4Cocaine">💊 چالاککردنی کۆکایین (بلۆککردنی دووبارە مژینەوەی دۆپامین)</button>
            </div>
            <div class="motion-narration" id="m4Narr"></div>
          </div>
        `;

        function drawAxon() {
          const waveX = 55 + pos * 340;
          // Compute instantaneous voltage for graph dot
          const phase = pos; // 0..1
          const mv = phase < 0.25 ? -70 : phase < 0.45 ? -70 + ((phase - 0.25) / 0.2) * 110 : phase < 0.7 ? 40 - ((phase - 0.45) / 0.25) * 120 : -80 + ((phase - 0.7) / 0.3) * 10;
          const dotX = 45 + phase * 370;
          const dotY = 235 - ((mv + 85) / 135) * 95;

          el.querySelector('#m4Axon').innerHTML = `
            <text x="230" y="22" text-anchor="middle" fill="#e2e8f0" font-size="13.5" font-weight="800">تێپەڕبوونی ئەرکی کار بە تەوەرەی دەمارەخانەدا</text>
            <!-- Axon membrane -->
            <rect x="30" y="54" width="400" height="58" rx="14" fill="#1e293b" stroke="#64748b" stroke-width="2"/>
            <!-- Active depolarized zone -->
            <rect x="${Math.max(32, waveX - 38)}" y="56" width="76" height="54" rx="10" fill="rgba(244,63,94,0.32)" stroke="#f43f5e" stroke-width="2"/>
            <text x="${Math.max(70, Math.min(390, waveX))}" y="47" text-anchor="middle" fill="#f43f5e" font-size="12" font-weight="900">--- (Na⁺ دەچێتە ناوەوە ↓)</text>
            <text x="${Math.max(70, Math.min(390, waveX))}" y="88" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900">+ + + (+40 mV)</text>
            <text x="65" y="47" fill="#38bdf8" font-size="11" font-weight="800">+ + +</text>
            <text x="395" y="47" fill="#38bdf8" font-size="11" font-weight="800">+ + +</text>
            <text x="230" y="128" text-anchor="middle" fill="#34d399" font-size="11.5" font-weight="700">ئاراستەی ئەرکی کار ← (تاك ئاراستەیە!) • K⁺ دەچێتە دەرەوە بۆ گەڕانەوە بۆ -70mV</text>
            <!-- Voltage Graph -->
            <rect x="30" y="140" width="400" height="122" rx="10" fill="#060d19" stroke="#1e293b"/>
            <line x1="45" y1="224" x2="415" y2="224" stroke="#334155" stroke-dasharray="4,4"/>
            <text x="38" y="227" text-anchor="end" fill="#94a3b8" font-size="9.5">-70</text>
            <text x="38" y="156" text-anchor="end" fill="#f43f5e" font-size="9.5">+40</text>
            <path d="M45,224 L138,224 L212,150 L304,234 L365,224 L415,224" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <circle cx="${dotX}" cy="${dotY}" r="6.5" fill="#fbbf24" stroke="#fff" stroke-width="2"/>
            <text x="230" y="255" text-anchor="middle" fill="#fbbf24" font-size="11.5" font-weight="800">ئەرکی پەردەیی ئێستا: ${Math.round(mv)} mV</text>
          `;
        }

        function drawSynapse() {
          const recCount = cocaine ? 2 : 5;
          const dopCount = cocaine ? 18 : 6;
          let dops = '';
          for (let i = 0; i < dopCount; i++) {
            const cx = 75 + ((i * 39 + Math.round(pos * 40)) % 210);
            const cy = 128 + ((i * 23) % 44);
            dops += `<circle cx="${cx}" cy="${cy}" r="5.5" fill="${cocaine ? '#fbbf24' : '#34d399'}"/>`;
          }
          let recs = '';
          for (let i = 0; i < recCount; i++) {
            const rx = 80 + i * (200 / Math.max(1, recCount - 1 || 1));
            recs += `<path d="M${rx - 10},190 L${rx - 10},178 Q${rx},188 ${rx + 10},178 L${rx + 10},190 Z" fill="#a855f7"/>`;
          }
          el.querySelector('#m4Syn').innerHTML = `
            <text x="180" y="22" text-anchor="middle" fill="${cocaine ? '#fca5a5' : '#e2e8f0'}" font-size="13.5" font-weight="800">${cocaine ? '⚠️ گەیێنکە دەمار لە کاتی کۆکاییندا' : '✅ گەیێنکە دەمار لە باری ئاساییدا'}</text>
            <!-- Presynaptic terminal -->
            <path d="M70,40 L290,40 L265,112 C230,122 130,122 95,112 Z" fill="#1e3a8a" stroke="#60a5fa" stroke-width="2"/>
            <text x="180" y="70" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">دەمارەخانەی پێش گەیێنکە</text>
            <!-- Reuptake pumps -->
            <rect x="115" y="103" width="26" height="16" rx="5" fill="${cocaine ? '#ef4444' : '#10b981'}"/>
            <rect x="218" y="103" width="26" height="16" rx="5" fill="${cocaine ? '#ef4444' : '#10b981'}"/>
            ${cocaine ? `<text x="180" y="96" text-anchor="middle" fill="#fca5a5" font-size="10.5" font-weight="900">🚫 کۆکایین دووبارە مژینەوەی بلۆک کرد!</text>` : `<text x="180" y="96" text-anchor="middle" fill="#6ee7b7" font-size="10.5">پەمپەکانی دووبارە مژینەوەی دۆپامین کراوەن</text>`}
            <!-- Cleft + Dopamine -->
            ${dops}
            <!-- Postsynaptic membrane -->
            <path d="M55,190 L305,190 L305,258 L55,258 Z" fill="#312e81" stroke="#818cf8" stroke-width="2"/>
            ${recs}
            <text x="180" y="220" text-anchor="middle" fill="#fff" font-size="12" font-weight="800">دەمارەخانەی پاش گەیێنکە</text>
            <text x="180" y="242" text-anchor="middle" fill="${cocaine ? '#fbbf24' : '#c4b5fd'}" font-size="11.5" font-weight="800">ژمارەی وەرگرە پڕۆتینەکان: ${cocaine ? 'کەمدەبنەوە! (تەڵەی وزاری)' : 'ئاسایی (تەواو)'}</text>
          `;

          el.querySelector('#m4Narr').innerHTML = cocaine
            ? '⚠️ <strong>تەڵەی وزاری ٢٠٢٤–٢٠٢٥ و ٢٠٢٥–٢٠٢٦ (شێوە 4-14):</strong> کۆکایین ڕێگە لە <u>دووبارە مژینەوەی دۆپامین</u> دەگرێت → دۆپامین لە گەیێنکە قڵیشدا کۆدەبێتەوە → لە وەڵامی زێدە وریاکردنەوەدا، دەمارەخانەی پاش گەیێنکە <u>ژمارەی وەرگرە پڕۆتینەکانی کەم دەکاتەوە</u> → ئالوودەبوون و بەرگەگرتن دروست دەبێت!'
            : '⚡ <strong>باری ئاسایی:</strong> کاتێک ئەرکی کار دەگاتە دەمارە کۆتایی، چیکڵدانەکان بە پەردەی پێش گەیێنکەوە دەلکێن و دەمارە گوێزەرەوە دەردەدەن ← بەستنەوەی بە وەرگرەوە پێداڕۆیشتنی پەردەی پاش گەیێنکە دەگۆڕێت.';
        }

        function tick() {
          if (playing) {
            pos = (pos + 0.006) % 1;
            drawAxon();
            drawSynapse();
          }
          rafId = requestAnimationFrame(tick);
        }
        el.querySelector('#m4Play').onclick = (e) => {
          playing = !playing;
          e.target.textContent = playing ? '⏸️ وەستاندنی ڕاگەیاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m4Cocaine').onclick = (e) => {
          cocaine = !cocaine;
          e.target.classList.toggle('btn-warn', cocaine);
          e.target.textContent = cocaine ? '✅ گەڕانەوە بۆ باری ئاسایی بێ کۆکایین' : '💊 چالاککردنی کۆکایین (بلۆککردنی دووبارە مژینەوەی دۆپامین)';
          drawSynapse();
        };
        drawAxon();
        drawSynapse();
        rafId = requestAnimationFrame(tick);
        setCleanup(() => cancelAnimationFrame(rafId));
      }
    },

    // ======================== LAB 5: HORMONE MECHANISMS & FEEDBACK ========================
    {
      id: 'motion-5',
      chapter: 5,
      icon: '⚗️',
      title: 'مۆشنگرافی کارکردنی هۆرمۆنەکان و بازنەی پەرچەپێدانەوەی نەرێنی',
      subtitle: 'Peptide (cAMP) vs Steroid/Thyroid Mechanism + Live TRH-TSH-Thyroxine Feedback',
      mount: function (el) {
        let step = 0;
        let t4Level = 50; // 0..100
        let timer = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <svg id="m5Mech" viewBox="0 0 800 260" style="width:100%;height:auto;background:#091122;border-radius:12px"></svg>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m5Step">⏭️ هەنگاوی دواتر (1→4)</button>
              <button class="btn btn-sm" id="m5Auto">⏸️ وەستاندنی جووڵە</button>
              <span style="font-size:.82rem;color:#f9a8d4">تەڵەی زێڕین: ثایرۆیدە هۆرمۆنەکان لە ترشی ئەمینی پێکدێن بەڵام <u>لە چەوریدا دەتوێنەوە</u> بۆیە وەک ستیرۆید بە پەردەدا تێپەڕ دەبن (نێردراوی دووەمیان ناوێت!)</span>
            </div>

            <!-- Interactive Negative Feedback Simulator -->
            <div style="margin-top:14px;padding:16px;background:#0f172a;border:1px solid #334155;border-radius:14px">
              <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px">
                <strong style="color:#ec4899">🔄 تاقیگەی پەرچەپێدانەوەی نەرێنیی ڕژێنی ثایرۆید (شێوە 5-10):</strong>
                <label style="font-size:.84rem;color:#cbd5e1">ئاستی ثایرۆکسین (T3 / T4) لە خوێندا:
                  <input type="range" id="m5T4" min="10" max="100" value="50" style="width:180px"/>
                  <span id="m5T4Val" style="color:#fbbf24;font-weight:800">ئاسایی (50%)</span>
                </label>
              </div>
              <div id="m5FeedbackUI" style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;font-size:.84rem"></div>
            </div>
          </div>
        `;

        function drawMech() {
          const s = (step % 4) + 1;
          el.querySelector('#m5Mech').innerHTML = `
            <text x="200" y="24" text-anchor="middle" fill="#38bdf8" font-size="13.5" font-weight="900">پپتیدە هۆرمۆن (وەک گلوکاگۆن / ئەنسۆلین)</text>
            <text x="600" y="24" text-anchor="middle" fill="#f472b6" font-size="13.5" font-weight="900">ستیرۆید (کۆرتیزۆڵ) + ثایرۆیدە هۆرمۆن</text>
            <line x1="400" y1="14" x2="400" y2="248" stroke="#334155" stroke-dasharray="6,4"/>

            <!-- LEFT: Peptide Cell -->
            <rect x="28" y="68" width="344" height="175" rx="18" fill="#0f233c" stroke="#38bdf8" stroke-width="3"/>
            <!-- Surface Receptor -->
            <path d="M180,58 L220,58 L215,82 L185,82 Z" fill="#f59e0b"/>
            <circle cx="200" cy="${s === 1 ? 45 : 62}" r="11" fill="#38bdf8"/>
            <text x="200" y="${s === 1 ? 49 : 66}" text-anchor="middle" fill="#04131a" font-size="9.5" font-weight="900">H</text>
            <text x="200" y="99" text-anchor="middle" fill="#fde047" font-size="11" font-weight="700">${s >= 1 ? '١. هۆرمۆن بە وەرگری سەر پەردەوە دەبەسترێت (تێپەڕ نابێت!)' : ''}</text>
            <rect x="85" y="114" width="230" height="36" rx="10" fill="${s >= 2 ? '#155e75' : '#1e293b'}" stroke="${s === 2 ? '#fbbf24' : '#334155'}"/>
            <text x="200" y="137" text-anchor="middle" fill="#fff" font-size="11.5" font-weight="800">٢. ئەنزیم ATP دەگۆڕێت بۆ cAMP (نێردراوی دووەم)</text>
            <rect x="70" y="168" width="260" height="52" rx="10" fill="${s >= 3 ? '#065f46' : '#1e293b'}" stroke="${s >= 3 ? '#34d399' : '#334155'}"/>
            <text x="200" y="191" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="800">٣-٤. cAMP ئەنزیمەکان چالاک دەکات</text>
            <text x="200" y="210" text-anchor="middle" fill="#e2e8f0" font-size="11">گلایکۆجین ← گلوکۆز (خێرا بەبێ چوونە ناووک!)</text>

            <!-- RIGHT: Steroid Cell -->
            <rect x="428" y="68" width="344" height="175" rx="18" fill="#2b122c" stroke="#f472b6" stroke-width="3"/>
            <ellipse cx="600" cy="182" rx="120" ry="48" fill="#4c1d95" stroke="#c084fc" stroke-width="2"/>
            <circle cx="600" cy="${s === 1 ? 48 : s === 2 ? 105 : 162}" r="11" fill="#f472b6"/>
            <text x="600" y="${s === 1 ? 52 : s === 2 ? 109 : 166}" text-anchor="middle" fill="#04131a" font-size="9.5" font-weight="900">S</text>
            <text x="600" y="92" text-anchor="middle" fill="#fbcfe8" font-size="11" font-weight="700">١. لە چەوریدا دەتوێتەوە و بە پەردەی خانەدا تێپەڕ دەبێت!</text>
            <text x="600" y="126" text-anchor="middle" fill="${s >= 2 ? '#fde047' : '#64748b'}" font-size="11" font-weight="800">٢. ئاوێتەی (هۆرمۆن - وەرگر) لە سایتۆپلازم دروست دەبێت</text>
            <text x="600" y="190" text-anchor="middle" fill="${s >= 3 ? '#fff' : '#94a3b8'}" font-size="11.5" font-weight="800">٣. دەچێتە ناووک و بە DNAـەوە دەبەسترێت ← mRNA</text>
            <text x="600" y="212" text-anchor="middle" fill="${s === 4 ? '#34d399' : '#94a3b8'}" font-size="11" font-weight="800">٤. ڕایبۆسۆم پڕۆتینی نوێ دروست دەکات!</text>
          `;
        }

        function drawFeedback() {
          const valEl = el.querySelector('#m5T4Val');
          let state, trh, tsh, explain, col;
          if (t4Level < 35) {
            state = `نزم (${t4Level}%) — کەم چالاکی`;
            trh = '⬆️ بەرز دەبێتەوە (+)'; tsh = '⬆️ بەرز دەبێتەوە (+)'; col = '#38bdf8';
            explain = 'کاتێک ئاستی ثایرۆکسین کەمە، سەرکوتکردن (-) لادەچێت ← ژێرلانک TRH زیاتر و ژێرمێشکە ڕژێن TSH زیاتر دەردەدەن بۆ هاندانی ڕژێنی ثایرۆید.';
          } else if (t4Level > 70) {
            state = `بەرز (${t4Level}%) — پەرچەپێدانەوەی نەرێنی (-)`;
            trh = '⬇️ دادەبەزێت (سەرکوت دەکرێت)'; tsh = '⬇️ دادەبەزێت (سەرکوت دەکرێت)'; col = '#ef4444';
            explain = '⚠️ بەرزی خەستی ثایرۆکسین بە پەرچەپێدانەوەی نەرێنی (-) هەردوو ژێرلانک (TRH) و پلی پێشەوەی ژێرمێشکە ڕژێن (TSH) دەوەستێنێت تا هاوسەنگی ناوەکی بپارێزرێت!';
          } else {
            state = `ئاسایی (${t4Level}%) — هاوسەنگی ناوەکی`;
            trh = '⚖️ هاوسەنگ و جێگیر'; tsh = '⚖️ هاوسەنگ و جێگیر'; col = '#34d399';
            explain = 'ئاستی هۆرمۆنەکانی ثایرۆید لە مەودای سروشتیدایە؛ زیندەچالاکی و ئۆکساندنی گلوکۆز ئاساییە.';
          }
          valEl.textContent = state;
          valEl.style.color = col;
          el.querySelector('#m5FeedbackUI').innerHTML = `
            <div style="background:#1e293b;padding:10px;border-radius:10px"><div style="color:#94a3b8;font-size:.75rem">ژێرلانک (TRH)</div><div style="font-weight:800;color:${col}">${trh}</div></div>
            <div style="background:#1e293b;padding:10px;border-radius:10px"><div style="color:#94a3b8;font-size:.75rem">پلی پێشەوەی ژێرمێشکە ڕژێن (TSH)</div><div style="font-weight:800;color:${col}">${tsh}</div></div>
            <div style="background:#1e293b;padding:10px;border-radius:10px"><div style="color:#94a3b8;font-size:.75rem">دۆخی زیندەچالاکی</div><div style="font-weight:800;color:#fff">${t4Level > 70 ? 'زۆر خێرا (دابەزینی کێش)' : t4Level < 35 ? 'خاو (زیادبوونی کێش و سەرما)' : 'ئاسایی'}</div></div>
            <div style="grid-column:1/-1;background:rgba(236,72,153,.1);padding:10px 12px;border-radius:10px;color:#fce7f3">${explain}</div>
          `;
        }

        el.querySelector('#m5Step').onclick = () => { step++; drawMech(); };
        el.querySelector('#m5Auto').onclick = (e) => {
          if (timer) { clearInterval(timer); timer = null; e.target.textContent = '▶️ کارپێکردن'; }
          else { e.target.textContent = '⏸️ وەستاندنی جووڵە'; timer = setInterval(() => { step++; drawMech(); }, 2000); }
        };
        el.querySelector('#m5T4').oninput = (e) => { t4Level = Number(e.target.value); drawFeedback(); };

        drawMech();
        drawFeedback();
        timer = setInterval(() => { step++; drawMech(); }, 2000);
        setCleanup(() => { if (timer) clearInterval(timer); });
      }
    },

    // ======================== LAB 6: 28-DAY OVARIAN & MENSTRUAL CYCLE ========================
    {
      id: 'motion-6',
      chapter: 6,
      icon: '🔄',
      title: 'مۆشنگرافی سووڕی ٢٨ ڕۆژەی هێلکەدان و مانگانە (شێوە 6-7)',
      subtitle: 'Synchronized 28-Day Hormones (FSH, LH, Estrogen, Progesterone) & Positive/Negative Feedback',
      mount: function (el) {
        let day = 1;
        let playing = true;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <svg id="m6Svg" viewBox="0 0 800 320" style="width:100%;height:auto;background:#091122;border-radius:12px"></svg>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m6Play">⏸️ وەستاندن</button>
              <label style="display:flex;align-items:center;gap:8px;font-size:.85rem;color:#cbd5e1">
                ڕۆژی سووڕەکە (١ تا ٢٨):
                <input type="range" id="m6Day" min="1" max="28" step="0.5" value="1" style="width:200px"/>
                <span id="m6DayLbl" style="color:#38bdf8;font-weight:900;min-width:65px">ڕۆژی ١</span>
              </label>
              <button class="btn btn-sm" id="m6Jump14">🎯 بازدان بۆ ڕۆژی ١٤ (هێلکەدانان)</button>
            </div>
            <div class="motion-narration" id="m6Narr"></div>
          </div>
        `;

        // Helper hormone curves (day 1..28 -> 0..100)
        const lhVal = d => 15 + 80 * Math.exp(-Math.pow((d - 13.8) / 1.15, 2));
        const fshVal = d => 28 + 18 * Math.exp(-Math.pow((d - 4) / 3.5, 2)) + 34 * Math.exp(-Math.pow((d - 13.8) / 1.4, 2));
        const estVal = d => 16 + 70 * Math.exp(-Math.pow((d - 12.8) / 2.2, 2)) + 38 * Math.exp(-Math.pow((d - 21) / 3.6, 2));
        const progVal = d => 8 + 78 * Math.exp(-Math.pow((d - 21.5) / 3.5, 2));

        function curvePath(fn, yBase, height) {
          let p = '';
          for (let d = 1; d <= 28; d += 0.5) {
            const x = 60 + ((d - 1) / 27) * 700;
            const y = yBase - (fn(d) / 100) * height;
            p += (d === 1 ? 'M' : 'L') + x.toFixed(1) + ',' + y.toFixed(1) + ' ';
          }
          return p;
        }
        const pathLH = curvePath(lhVal, 155, 115);
        const pathFSH = curvePath(fshVal, 155, 115);
        const pathEst = curvePath(estVal, 248, 76);
        const pathProg = curvePath(progVal, 248, 76);

        function render() {
          const cx = 60 + ((day - 1) / 27) * 700;
          const phaseOv = day < 13.5 ? 'قۆناغی چیکڵدانە (Follicular)' : day <= 15.2 ? 'هێلکەدانان (Ovulation — ڕۆژی ١٤!)' : 'قۆناغی تەنی زەرد (Luteal)';
          const endoH = day <= 5 ? 36 - day * 5 : day <= 14 ? 10 + (day - 5) * 2.5 : 32 + Math.sin(((day - 14) / 14) * Math.PI) * 14;

          el.querySelector('#m6Svg').innerHTML = `
            <text x="400" y="22" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="800">پەیوەندی هۆرمۆنەکانی ژێرمێشکە ڕژێن، هێلکەدان و ناوپۆشی منداڵدان — ${phaseOv}</text>
            <!-- Top Panel: LH & FSH -->
            <rect x="60" y="34" width="700" height="125" rx="8" fill="#060d19" stroke="#1e293b"/>
            <path d="${pathLH}" fill="none" stroke="#ef4444" stroke-width="3"/>
            <path d="${pathFSH}" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6,3"/>
            <text x="80" y="52" fill="#ef4444" font-size="11.5" font-weight="800">● LH (هاندەری تەنی زەرد)</text>
            <text x="255" y="52" fill="#fbbf24" font-size="11.5" font-weight="800">-- FSH (هاندەری چیکڵدانە)</text>

            <!-- Middle Panel: Estrogen & Progesterone -->
            <rect x="60" y="168" width="700" height="84" rx="8" fill="#060d19" stroke="#1e293b"/>
            <path d="${pathEst}" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <path d="${pathProg}" fill="none" stroke="#10b981" stroke-width="3"/>
            <text x="80" y="185" fill="#38bdf8" font-size="11.5" font-weight="800">● ئیسترۆجین</text>
            <text x="200" y="185" fill="#10b981" font-size="11.5" font-weight="800">● پرۆجیسترۆن</text>

            <!-- Bottom Endometrium Strip -->
            <rect x="60" y="260" width="700" height="44" rx="8" fill="#060d19" stroke="#1e293b"/>
            <rect x="60" y="${304 - endoH}" width="${Math.max(10, cx - 60)}" height="${endoH}" rx="4" fill="${day <= 5 ? '#dc2626' : '#f472b6'}" opacity="0.65"/>
            <text x="155" y="287" fill="#fca5a5" font-size="11" font-weight="800">کەوتنەسەر خوێن (١–٥)</text>
            <text x="415" y="287" fill="#fde047" font-size="11" font-weight="800">ڕۆژی ١٤: تەقینی چیکڵدانە</text>
            <text x="640" y="287" fill="#6ee7b7" font-size="11" font-weight="800">ئەستووربوونی ناوپۆش</text>

            <!-- Live Scrubber Line -->
            <line x1="${cx}" y1="34" x2="${cx}" y2="304" stroke="#ffffff" stroke-width="2.2" stroke-dasharray="4,3"/>
            <circle cx="${cx}" cy="${155 - (lhVal(day) / 100) * 115}" r="5.5" fill="#ef4444" stroke="#fff"/>
            <circle cx="${cx}" cy="${248 - (estVal(day) / 100) * 76}" r="5.5" fill="#38bdf8" stroke="#fff"/>
            <circle cx="${cx}" cy="${248 - (progVal(day) / 100) * 76}" r="5.5" fill="#10b981" stroke="#fff"/>
          `;

          el.querySelector('#m6Day').value = day;
          el.querySelector('#m6DayLbl').textContent = `ڕۆژی ${Math.round(day)}`;
          const narr = el.querySelector('#m6Narr');
          if (day <= 5) {
            narr.innerHTML = '🩸 <strong>ڕۆژانی ١–٥ (سەرەتای قۆناغی چیکڵدانە + کەوتنەسەر خوێن):</strong> ئاستی پرۆجیسترۆن و ئیسترۆجین نزمە ← ناوپۆشی منداڵدان دادەڕمێت؛ هاوکات FSH دەست بە هاندانی گەشەی چیکڵدانەکان دەکات.';
          } else if (day < 12) {
            narr.innerHTML = '🌱 <strong>ڕۆژانی ٦–١١ (گەشەی چیکڵدانە):</strong> چیکڵدانەی گەشەکردوو بڕێکی زیاتر ئیسترۆجین دەردەدات؛ ناوپۆشی منداڵدان دەست بە ئەستووربوونەوە دەکات.';
          } else if (day <= 15) {
            narr.innerHTML = '🔥 <strong>تەڵەی زێڕینی وزاری (ڕۆژانی ١٢–١٤ — پەرچەپێدانەوەی ئەرێنی!):</strong> خەستی بەرزی <u>ئیسترۆجین</u> بە پەرچەپێدانەوەی <u>ئەرێنی</u> هانی پلی پێشەوەی ژێرمێشکە ڕژێن دەدات تا لەپڕ بڕێکی زۆر <strong>LH</strong> دەربدات ← تەقینی چیکڵدانە و <strong>هێلکەدانان</strong> (وزاری ٢٠٢٥–٢٠٢٦ خ٢ پ٢٩ و ٢٠٢٣–٢٠٢٤ خ٢ پ٣٢)!';
          } else if (day <= 25) {
            narr.innerHTML = '💛 <strong>ڕۆژانی ١٥–٢٥ (قۆناغی تەنی زەرد):</strong> خانەکانی چیکڵدانەی تەقیو دەگۆڕێن بۆ تەنی زەرد و بڕێکی زۆر <strong>پرۆجیسترۆن</strong> (+ ئیسترۆجین) دەردەدەن ← بە پەرچەپێدانەوەی <u>نەرێنی</u> ڕێگە لە دەردانی FSH و LH دەگرن تا چیکڵدانەی نوێ گەشە نەکات.';
          } else {
            narr.innerHTML = '🔄 <strong>ڕۆژانی ٢٦–٢٨ (کۆتایی سووڕ):</strong> ئەگەر پیتێن ڕوونەدات، تەنی زەرد شی دەبێتەوە، پرۆجیسترۆن دادەبەزێت و سووڕێکی نوێی ٢٨ ڕۆژە دەستپێدەکات (بەڵام ئەگەر چەقین ڕووبدات، HCG تەنی زەرد دەهێڵێتەوە!).';
          }
        }

        function tick() {
          if (playing) {
            day += 0.045;
            if (day > 28) day = 1;
            render();
          }
          rafId = requestAnimationFrame(tick);
        }
        el.querySelector('#m6Play').onclick = (e) => { playing = !playing; e.target.textContent = playing ? '⏸️ وەستاندن' : '▶️ کارپێکردن'; };
        el.querySelector('#m6Day').oninput = (e) => { playing = false; el.querySelector('#m6Play').textContent = '▶️ کارپێکردن'; day = Number(e.target.value); render(); };
        el.querySelector('#m6Jump14').onclick = () => { playing = false; el.querySelector('#m6Play').textContent = '▶️ کارپێکردن'; day = 14; render(); };

        render();
        rafId = requestAnimationFrame(tick);
        setCleanup(() => cancelAnimationFrame(rafId));
      }
    },

    // ======================== LAB 7: INTERACTIVE GENETICS PUNNETT LAB ========================
    {
      id: 'motion-7',
      chapter: 7,
      icon: '🌱',
      title: 'تاقیگەی زیرەکی بۆماوەزانی مەندل و چوارگۆشەی پەنێت',
      subtitle: 'Interactive Monohybrid, Testcross, Incomplete Dominance, Codominance (MN) & Dihybrid Engine',
      mount: function (el) {
        const presets = [
          { id: 'mono-het', name: 'تاكە دووڕەگبوون: دووڕەگ × دووڕەگ (Tt × Tt) — ڕێژەی ٣:١ و ١:٢:١', p1: 'Tt', p2: 'Tt', mode: 'complete', t1: ['قەد درێژ', 'قەد کورت'] },
          { id: 'testcross', name: 'لێکدانی تاقیکاری: دووڕەگ × بەزیو (Bb × bb) — ڕێژەی ١:١', p1: 'Bb', p2: 'bb', mode: 'complete', t1: ['ڕەش', 'قاوەیی'] },
          { id: 'incomp', name: 'زاڵبوونی ناتەواو (گوڵی کاتژمێر چوار: RW × RW) — ١ سوور : ٢ پەمەیی : ١ سپی', p1: 'RW', p2: 'RW', mode: 'incomplete', t1: ['سوور', 'پەمەیی', 'سپی'] },
          { id: 'codom', name: 'هاوزاڵبوون (خوێنی مرۆڤ: LᴹLᴺ × LᴹLᴺ) — ١ M : ٢ MN : ١ N', p1: 'MN', p2: 'MN', mode: 'codominance', t1: ['کۆمەڵەی M', 'کۆمەڵەی MN', 'کۆمەڵەی N'] },
          { id: 'dihybrid', name: 'جووتە دووڕەگبوون (RrYy × RrYy) — ڕێژەی ٩:٣:٣:١', p1: 'RrYy', p2: 'RrYy', mode: 'dihybrid', t1: ['تۆو لووس', 'تۆو چڕچ'], t2: ['تۆو زەرد', 'تۆو سەوز'] },
          { id: 'wiz2026', name: '🎯 پرسیاری وزاری ٢٠٢٥–٢٠٢٦ خ٢ پ٤٢: (YyRr × YYrr)', p1: 'YyRr', p2: 'YYrr', mode: 'dihybrid', t1: ['تۆو زەرد', 'تۆو سەوز'], t2: ['تۆو لووس', 'تۆو چڕچ'] }
        ];
        let cur = presets[0];

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="margin-bottom:14px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <strong style="color:#4ade80">🧬 هەڵبژاردنی جووتبوونی بۆماوەیی:</strong>
              <select id="m7Select" style="flex:1;min-width:260px;padding:9px 12px;border-radius:10px;background:#1e293b;border:1px solid #334155;color:#fff;font-weight:700">
                ${presets.map(p => `<option value="${p.id}">${p.name}</option>`).join('')}
              </select>
            </div>
            <div id="m7GridArea"></div>
            <div class="motion-narration" id="m7Narr"></div>

            <!-- Smartboard Dihybrid-to-Monohybrid Decomposer + Pinned Golden Ratio Rules -->
            <div style="margin-top:16px;display:grid;grid-template-columns:1.2fr 0.9fr;gap:14px">
              <div style="background:#0f172a;border:1px solid #334155;border-radius:14px;padding:14px">
                <div style="font-weight:900;color:#fbbf24;margin-bottom:8px">🧮 هەڵوەشێنەرەوەی تەختە (بە قەڵەمی سوور و شین — دۆزینەوەی باوان لە ژمارەی نەوەکان!)</div>
                <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">
                  <button class="btn btn-sm m7-dec-pre" data-a="120" data-b="40">نموونەی تەختە (120 : 40)</button>
                  <button class="btn btn-sm m7-dec-pre" data-a="93" data-b="31">وزاری ٢٤–٢٥ خ١ (93 : 31)</button>
                  <button class="btn btn-sm m7-dec-pre" data-a="80" data-b="80">وزاری ٢٣–٢٤ خ٢ (80 : 80)</button>
                  <button class="btn btn-sm m7-dec-pre" data-a="160" data-b="0">١٠٠٪ زاڵ (160 : 0)</button>
                </div>
                <div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;flex-wrap:wrap">
                  <label style="font-size:.82rem;color:#93c5fd">ژمارەی زاڵ:
                    <input type="number" id="m7Dom" value="120" min="0" style="width:85px;padding:6px 8px;border-radius:8px;background:#1e293b;border:1px solid #38bdf8;color:#fff;font-weight:800;margin-right:4px"/>
                  </label>
                  <label style="font-size:.82rem;color:#fca5a5">ژمارەی بەزیو:
                    <input type="number" id="m7Rec" value="40" min="0" style="width:85px;padding:6px 8px;border-radius:8px;background:#1e293b;border:1px solid #f43f5e;color:#fff;font-weight:800;margin-right:4px"/>
                  </label>
                </div>
                <div id="m7DecOut" style="background:#091122;border-radius:10px;padding:12px;font-size:.86rem;line-height:1.8"></div>
              </div>
              <div style="background:#0f172a;border:1px solid rgba(250,204,21,.4);border-radius:14px;padding:14px">
                <div style="font-weight:900;color:#fde047;margin-bottom:8px">📌 کارتی یاسا زێڕینەکانی ڕێژە (هەمیشە لەبەرچاوت!)</div>
                <div style="font-size:.83rem;line-height:1.85;color:#e2e8f0">
                  <div><strong style="color:#f43f5e">٣ : ١ (75% : 25%)</strong> ← <span style="color:#38bdf8;font-weight:800">دووڕەگ × دووڕەگ (Aa × Aa)</span></div>
                  <div><strong style="color:#f43f5e">١ : ١ (50% : 50%)</strong> ← <span style="color:#38bdf8;font-weight:800">دووڕەگ × بەزیو (Aa × aa)</span></div>
                  <div><strong style="color:#f43f5e">١٠٠٪ زاڵ (1 : 0)</strong> ← <span style="color:#38bdf8;font-weight:800">یەکڕەگی زاڵ (AA) × (AA / Aa / aa)</span></div>
                  <div><strong style="color:#f43f5e">١٠٠٪ بەزیو (0 : 1)</strong> ← <span style="color:#38bdf8;font-weight:800">بەزیو × بەزیو (aa × aa)</span></div>
                  <div style="margin-top:6px;padding:6px 8px;border-radius:8px;background:rgba(16,185,129,.12);color:#6ee7b7;font-size:.79rem">💡 بۆ جووتە دووڕەگبوون: تەنها ڕێژەی سیفەتی ١ و سیفەتی ٢ بەجیا دەربهێنە و لێکیان بدە!</div>
                </div>
              </div>
            </div>
          </div>
        `;

        function updateDecomposer() {
          const d = Math.max(0, Number(el.querySelector('#m7Dom').value) || 0);
          const r = Math.max(0, Number(el.querySelector('#m7Rec').value) || 0);
          const tot = d + r;
          const out = el.querySelector('#m7DecOut');
          if (!tot) { out.innerHTML = 'ژمارەی نەوەکان بنووسە...'; return; }
          const pctD = Math.round((d / tot) * 100), pctR = 100 - pctD;
          let ratioTxt, crossTxt;
          if (r === 0) { ratioTxt = '١٠٠٪ زاڵ (1 : 0)'; crossTxt = 'لانیکەم یەکێک لە باوانەکان یەکڕەگی زاڵە (AA × AA یان AA × Aa یان AA × aa)'; }
          else if (d === 0) { ratioTxt = '١٠٠٪ بەزیو (0 : 1)'; crossTxt = 'هەردوو باوانەکە بەزیون (aa × aa)'; }
          else if (Math.abs(d / r - 3) < 0.45) { ratioTxt = 'نزیکەی ٣ : ١ (75% زاڵ : 25% بەزیو)'; crossTxt = 'هەردوو باوانەکە دووڕەگن (Aa × Aa) ← ئەگەری یەکڕەگەکان = 1/2 (AA + aa)!'; }
          else if (Math.abs(d / r - 1) < 0.35) { ratioTxt = 'نزیکەی ١ : ١ (50% زاڵ : 50% بەزیو)'; crossTxt = 'لێکدانی تاقیکاری: یەکێکیان دووڕەگ و ئەوی تر بەزیوە (Aa × aa)!'; }
          else { ratioTxt = `${(d / r).toFixed(2)} : 1`; crossTxt = 'بەپێی نزیکترین ڕێژەی مەندلی (3:1 یان 1:1) هەڵسەنگاندنی بۆ بکە.'; }
          out.innerHTML = `
            <div><span style="color:#f43f5e;font-weight:900">🖍️ شیکاری قەڵەمی سوور:</span> کۆی گشتی = <strong>${tot}</strong> تاك (${pctD}% زاڵ : ${pctR}% بەزیو) ← ڕێژە: <strong style="color:#fde047">${ratioTxt}</strong></div>
            <div style="margin-top:4px"><span style="color:#38bdf8;font-weight:900">🖊️ ئەنجامی قەڵەمی شین (بۆماوەبابەتی باوان):</span> <strong style="color:#6ee7b7">${crossTxt}</strong></div>
          `;
        }
        el.querySelector('#m7Dom').oninput = updateDecomposer;
        el.querySelector('#m7Rec').oninput = updateDecomposer;
        el.querySelectorAll('.m7-dec-pre').forEach(b => {
          b.onclick = () => { el.querySelector('#m7Dom').value = b.dataset.a; el.querySelector('#m7Rec').value = b.dataset.b; updateDecomposer(); };
        });
        updateDecomposer();

        function getGametes(geno, isDi) {
          if (!isDi) return [geno[0], geno[1]];
          return [geno[0] + geno[2], geno[0] + geno[3], geno[1] + geno[2], geno[1] + geno[3]];
        }
        function normPair(a, b) {
          if (a === b) return a + b;
          if (a === a.toUpperCase() && b === b.toLowerCase()) return a + b;
          if (b === b.toUpperCase() && a === a.toLowerCase()) return b + a;
          return [a, b].sort().join('');
        }
        function combine(g1, g2, isDi) {
          if (!isDi) return normPair(g1, g2);
          return normPair(g1[0], g2[0]) + normPair(g1[1], g2[1]);
        }
        function phenoOf(g, preset) {
          if (preset.mode === 'complete') return g[0] === g[0].toUpperCase() ? preset.t1[0] : preset.t1[1];
          if (preset.mode === 'incomplete' || preset.mode === 'codominance') {
            if (g[0] === g[1]) return g[0] === preset.p1[0] ? preset.t1[0] : preset.t1[2];
            return preset.t1[1];
          }
          const pA = g[0] === g[0].toUpperCase() ? preset.t1[0] : preset.t1[1];
          const pB = g[2] === g[2].toUpperCase() ? preset.t2[0] : preset.t2[1];
          return `${pA} + ${pB}`;
        }

        function render() {
          const isDi = cur.mode === 'dihybrid';
          const g1 = getGametes(cur.p1, isDi);
          const g2 = getGametes(cur.p2, isDi);
          const genoCounts = {}, phenoCounts = {};
          const total = g1.length * g2.length;

          let tbl = `<table style="width:100%;border-collapse:collapse;text-align:center;font-size:${isDi ? '.82rem' : '.95rem'};margin-bottom:14px">
            <tr><th style="padding:8px;background:#0f172a;border:1px solid #334155;color:#fbbf24">گەمیتەکان</th>${g2.map(x => `<th style="padding:8px;background:#1e3a8a;border:1px solid #334155;color:#fff">${x}</th>`).join('')}</tr>`;
          g1.forEach(a => {
            tbl += `<tr><th style="padding:8px;background:#065f46;border:1px solid #334155;color:#fff">${a}</th>`;
            g2.forEach(b => {
              const geno = combine(a, b, isDi);
              const pheno = phenoOf(geno, cur);
              genoCounts[geno] = (genoCounts[geno] || 0) + 1;
              phenoCounts[pheno] = (phenoCounts[pheno] || 0) + 1;
              tbl += `<td style="padding:10px 6px;background:#111c33;border:1px solid #334155">
                <div style="font-weight:900;color:#38bdf8;direction:ltr">${geno}</div>
                <div style="font-size:.75rem;color:#cbd5e1;margin-top:2px">${pheno}</div>
              </td>`;
            });
            tbl += '</tr>';
          });
          tbl += '</table>';

          const gKeys = Object.keys(genoCounts), pKeys = Object.keys(phenoCounts);
          const sameRatio = gKeys.length === pKeys.length;

          el.querySelector('#m7GridArea').innerHTML = `
            ${tbl}
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:12px">
                <div style="color:#38bdf8;font-weight:800;margin-bottom:6px">🧬 بۆماوەبابەتەکان (${gKeys.length} جۆر)</div>
                ${gKeys.map(k => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #1e293b"><strong style="direction:ltr">${k}</strong><span>${genoCounts[k]}/${total} (${Math.round(genoCounts[k] * 100 / total)}%)</span></div>`).join('')}
              </div>
              <div style="background:#0f172a;border:1px solid #334155;border-radius:12px;padding:12px">
                <div style="color:#4ade80;font-weight:800;margin-bottom:6px">🌺 ڕووخسارەبابەتەکان (${pKeys.length} جۆر)</div>
                ${pKeys.map(k => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #1e293b"><strong>${k}</strong><span>${phenoCounts[k]}/${total} (${Math.round(phenoCounts[k] * 100 / total)}%)</span></div>`).join('')}
              </div>
            </div>
          `;
          el.querySelector('#m7Narr').innerHTML = sameRatio
            ? '✅ <strong>تەڵەی بەناوبانگی وزاری (٢٠٢٤–٢٠٢٥ و ٢٠٢٥–٢٠٢٦ پ٤٢):</strong> لەم جووتبوونەدا <u>ڕێژەی بۆماوەبابەت یەکسانە بە ڕێژەی ڕووخسارەبابەت</u>! (لە زاڵبوونی ناتەواو، هاوزاڵبوون، و لێکدانی تاقیکاری Bb×bb ئەمە ڕاستە).'
            : '⚡ <strong>سەرنج بدە:</strong> لەم جووتبوونەدا ژمارەی جۆرەکانی بۆماوەبابەت (' + gKeys.length + ') جیاوازە لە ژمارەی ڕووخسارەبابەتەکان (' + pKeys.length + ') چونکە زاڵبوونی تەواو هەیە! هەروەها لە پرسیاری ٢٠٢٥–٢٠٢٦ خ٢ پ٤٢ بۆ <code style="direction:ltr">YyRr × YYrr</code>: تەنها ٤ بۆماوەبابەت (1:1:1:1) و ٢ ڕووخسارەبابەت (1:1) پەیدا دەبن!';
        }

        el.querySelector('#m7Select').onchange = (e) => {
          cur = presets.find(p => p.id === e.target.value) || presets[0];
          render();
        };
        render();
        setCleanup(null);
      }
    },

    // ======================== LAB 8: DNA REPLICATION + LIVE CODON RIBOSOME MACHINE ========================
    {
      id: 'motion-8',
      chapter: 8,
      icon: '🔬',
      title: 'مەکینەی زیندووی DNA → mRNA → tRNA → پڕۆتین (بە کوردی) + دووڕیانی دووهێندبوون',
      subtitle: 'Live Kurdish Ribosome Translator (Wizari Sequence Solver) & Animated DNA Replication Fork',
      mount: function (el) {
        let dnaInput = 'TAC AAT GAG GAC GCG GCC ACT';
        let strandType = 'template'; // 'template' or 'coding'
        let riboIdx = 0;
        let timer = null;

        const compDNA = { A: 'T', T: 'A', C: 'G', G: 'C' };
        const dnaToMrna = { A: 'U', T: 'A', C: 'G', G: 'C' };
        const mrnaToTrna = { A: 'U', U: 'A', C: 'G', G: 'C' };

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px">
              <strong style="color:#60a5fa">🧬 زنجیرەی DNA بنووسە یان پرسیارێکی وزاری هەڵبژێرە:</strong>
              <button class="btn btn-sm m8-pre" data-seq="TAC AAT GAG GAC GCG GCC ACT" data-type="template">وزاری ٢٠٢٥–٢٠٢٦ خ٢ پ٤٧</button>
              <button class="btn btn-sm m8-pre" data-seq="CTC AAG TGC TTC" data-type="coding">وزاری ٢٠٢٤–٢٠٢٥ خ٢ پ٤٨ (تەواوکەری قالب!)</button>
              <button class="btn btn-sm m8-pre" data-seq="TAC AAA CCC GAT CCC GAT ATT" data-type="template">وزاری ٢٠٢٤–٢٠٢٥ خ١ پ٤٩</button>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px">
              <input id="m8Seq" type="text" value="${dnaInput}" style="flex:1;min-width:240px;padding:10px 14px;border-radius:10px;background:#1e293b;border:1px solid #38bdf8;color:#fff;font-family:monospace;font-size:1rem;direction:ltr;text-align:left"/>
              <select id="m8Mode" style="padding:10px 12px;border-radius:10px;background:#1e293b;border:1px solid #334155;color:#fff;font-weight:700">
                <option value="template">ئەم زنجیرەیە «قالبی DNA»ـیە</option>
                <option value="coding">⚠️ «تەواوکەری قالب»ـە (تەڵەی وزاری!)</option>
              </select>
              <button class="btn btn-primary btn-sm" id="m8Run">▶️ خوێندنەوەی ڕایبۆسۆم</button>
              <button class="btn btn-sm" id="m8StepBtn">⏭️ هەنگاوێک پێشەوە</button>
            </div>
            <!-- Live Animated Ribosome SVG Canvas -->
            <svg id="m8RiboSvg" viewBox="0 0 800 185" style="width:100%;height:auto;background:#091122;border-radius:12px;margin-bottom:12px;border:1px solid #1e293b"></svg>
            <div id="m8Stage"></div>
            <div class="motion-narration" id="m8Narr"></div>

            <!-- Interactive 3-Axis 64-Codon Lookup Tool + Memorize Filter -->
            <div style="margin-top:16px;padding:16px;background:#0f172a;border:1px solid #334155;border-radius:14px">
              <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px">
                <strong style="color:#38bdf8">🔎 دۆزەرەوەی سێ-تەوەرەی کۆدۆنەکانی mRNA (خشتەی ٦٤ کۆدۆن)</strong>
                <span style="padding:4px 10px;border-radius:99px;background:rgba(34,197,94,.16);border:1px solid #22c55e;color:#4ade80;font-size:.78rem;font-weight:800">🎯 فلتەری لەبەرکردن: تەنها AUG و UAA / UAG / UGA لەبەر بکە!</span>
              </div>
              <div style="display:grid;grid-template-columns:repeat(3,1fr) 1.5fr;gap:10px;align-items:center">
                <div>
                  <div style="font-size:.76rem;color:#94a3b8;margin-bottom:4px">تفتی یەکەم:</div>
                  <div style="display:flex;gap:4px">${['U','C','A','G'].map(b => `<button class="btn btn-sm m8-b1" data-b="${b}" style="flex:1;padding:6px 0">${b}</button>`).join('')}</div>
                </div>
                <div>
                  <div style="font-size:.76rem;color:#94a3b8;margin-bottom:4px">تفتی دووەم:</div>
                  <div style="display:flex;gap:4px">${['U','C','A','G'].map(b => `<button class="btn btn-sm m8-b2" data-b="${b}" style="flex:1;padding:6px 0">${b}</button>`).join('')}</div>
                </div>
                <div>
                  <div style="font-size:.76rem;color:#94a3b8;margin-bottom:4px">تفتی سێیەم:</div>
                  <div style="display:flex;gap:4px">${['U','C','A','G'].map(b => `<button class="btn btn-sm m8-b3" data-b="${b}" style="flex:1;padding:6px 0">${b}</button>`).join('')}</div>
                </div>
                <div id="m8LookupRes" style="background:#091122;border:1px solid #38bdf8;border-radius:10px;padding:10px 12px;font-size:.84rem"></div>
              </div>
            </div>
          </div>
        `;

        let lb1 = 'A', lb2 = 'U', lb3 = 'G';
        function updateLookup() {
          const cod = lb1 + lb2 + lb3;
          const isStop = (cod === 'UAA' || cod === 'UAG' || cod === 'UGA');
          const isStart = (cod === 'AUG');
          const anti = isStop ? 'دژەکۆدۆنی نییە!' : cod.split('').map(b => mrnaToTrna[b]).join('');
          const dnaT = cod.split('').map(b => ({ A: 'T', U: 'A', C: 'G', G: 'C' }[b])).join('');
          el.querySelectorAll('.m8-b1').forEach(x => x.classList.toggle('btn-primary', x.dataset.b === lb1));
          el.querySelectorAll('.m8-b2').forEach(x => x.classList.toggle('btn-primary', x.dataset.b === lb2));
          el.querySelectorAll('.m8-b3').forEach(x => x.classList.toggle('btn-primary', x.dataset.b === lb3));
          el.querySelector('#m8LookupRes').innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center">
              <strong style="font-family:monospace;font-size:1.1rem;color:${isStop ? '#f87171' : isStart ? '#4ade80' : '#fde047'};direction:ltr">${cod}</strong>
              <strong style="color:${isStop ? '#fca5a5' : '#6ee7b7'}">${CODON_KU[cod]}</strong>
            </div>
            <div style="font-size:.76rem;color:#cbd5e1;margin-top:4px">قالبی DNA: <code style="direction:ltr;color:#93c5fd">${dnaT}</code> • دژەکۆدۆنی tRNA: <code style="direction:ltr;color:#c084fc">${anti}</code></div>
            <div style="font-size:.74rem;margin-top:3px;color:${(isStart || isStop) ? '#fbbf24' : '#94a3b8'}">${isStart || isStop ? '⭐ لەبەرکردنی ناچاری بۆ وزاری!' : '📘 تەنها فێری دۆزینەوەی لە خشتەوە بە — لەبەرکردنی ناوێت.'}</div>
          `;
        }
        el.querySelectorAll('.m8-b1').forEach(b => b.onclick = () => { lb1 = b.dataset.b; updateLookup(); });
        el.querySelectorAll('.m8-b2').forEach(b => b.onclick = () => { lb2 = b.dataset.b; updateLookup(); });
        el.querySelectorAll('.m8-b3').forEach(b => b.onclick = () => { lb3 = b.dataset.b; updateLookup(); });
        updateLookup();

        function solve() {
          const clean = dnaInput.toUpperCase().replace(/[^ATCG]/g, '');
          const template = strandType === 'template'
            ? clean
            : clean.split('').map(b => compDNA[b] || '').join('');
          const mrna = template.split('').map(b => dnaToMrna[b] || '').join('');
          const codons = [];
          for (let i = 0; i + 2 < mrna.length; i += 3) {
            const c = mrna.slice(i, i + 3);
            const tDNA = template.slice(i, i + 3);
            const isStop = (c === 'UAA' || c === 'UAG' || c === 'UGA');
            const anti = isStop ? 'نییە!' : c.split('').map(b => mrnaToTrna[b]).join('');
            const aa = CODON_KU[c] || '؟';
            codons.push({ idx: codons.length, dna: tDNA, mrna: c, anti, aa, isStop });
          }
          // Polypeptide stops at first stop codon
          const activeChain = [];
          const uniqueAAs = new Set();
          const uniqueAntis = new Set();
          for (const item of codons) {
            if (item.isStop) break;
            activeChain.push(item);
            uniqueAAs.add(item.aa.replace(' (دەستپێک)', ''));
            uniqueAntis.add(item.anti);
          }

          const cardsHtml = codons.map((c, idx) => {
            const isCur = idx === riboIdx;
            const bg = c.isStop ? '#450a0a' : isCur ? '#1e3a8a' : '#111c33';
            const bd = c.isStop ? '#ef4444' : isCur ? '#fbbf24' : '#334155';
            return `
              <div style="background:${bg};border:2px solid ${bd};border-radius:12px;padding:10px;min-width:105px;text-align:center;transition:all .2s;transform:${isCur ? 'scale(1.06)' : 'scale(1)'}">
                <div style="font-size:.72rem;color:#94a3b8">DNA قالب</div>
                <div style="font-family:monospace;font-weight:900;color:#93c5fd;direction:ltr">${c.dna}</div>
                <div style="font-size:.72rem;color:#94a3b8;margin-top:4px">mRNA کۆدۆن</div>
                <div style="font-family:monospace;font-weight:900;color:#fde047;direction:ltr">${c.mrna}</div>
                <div style="font-size:.72rem;color:#94a3b8;margin-top:4px">tRNA دژەکۆدۆن</div>
                <div style="font-family:monospace;font-weight:800;color:#c084fc;direction:ltr">${c.anti}</div>
                <div style="margin-top:6px;padding:4px 6px;border-radius:7px;background:rgba(16,185,129,.15);color:${c.isStop ? '#fca5a5' : '#6ee7b7'};font-weight:800;font-size:.78rem">${c.aa}</div>
              </div>
            `;
          }).join('');

          // Draw live animated Ribosome SVG Stage
          const curCod = codons[riboIdx] || codons[0];
          const riboX = codons.length ? 90 + (riboIdx / Math.max(1, codons.length - 1)) * 580 : 380;
          const beadCols = ['#10b981', '#38bdf8', '#f59e0b', '#a855f7', '#ec4899', '#22c55e', '#f43f5e'];
          let builtCount = 0;
          for (let i = 0; i <= riboIdx && i < codons.length; i++) {
            if (codons[i].isStop) break;
            builtCount++;
          }
          const beadsSvg = activeChain.slice(0, builtCount).map((item, i) => {
            const bx = Math.max(46, riboX - 24 - (builtCount - 1 - i) * 66);
            const by = 44 - (i % 2) * 8;
            const shortAa = item.aa.replace(' (دەستپێک)', '').replace('ترشی ', '').slice(0, 9);
            return `<g><rect x="${bx - 30}" y="${by - 12}" width="60" height="24" rx="12" fill="${beadCols[i % beadCols.length]}" stroke="#fff" stroke-width="1.5"/><text x="${bx}" y="${by + 4}" text-anchor="middle" fill="#04131a" font-size="9.5" font-weight="900">${shortAa}</text></g>`;
          }).join('');
          el.querySelector('#m8RiboSvg').innerHTML = `
            <text x="400" y="18" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="700">وەرگێڕانی زیندوو لە ڕایبۆسۆمدا — کۆدۆنی ${riboIdx + 1} لە ${codons.length} ${curCod && curCod.isStop ? '(کۆتاییهێنان: کۆدۆنی وەستان!)' : '(درێژبوونەوە)'}</text>
            <!-- Growing polypeptide chain -->
            ${beadsSvg}
            <!-- Ribosome Large & Small Subunits -->
            <g transform="translate(${riboX},0)">
              <ellipse cx="0" cy="96" rx="68" ry="38" fill="${curCod && curCod.isStop ? '#7f1d1d' : '#1e3a8a'}" stroke="${curCod && curCod.isStop ? '#ef4444' : '#60a5fa'}" stroke-width="2.5" opacity="0.9"/>
              <ellipse cx="0" cy="152" rx="52" ry="18" fill="#312e81" stroke="#818cf8" stroke-width="2" opacity="0.92"/>
              <text x="-26" y="88" text-anchor="middle" fill="#93c5fd" font-size="10" font-weight="800">شوێنی P</text>
              <text x="26" y="88" text-anchor="middle" fill="#fde047" font-size="10" font-weight="800">شوێنی A</text>
              ${curCod && !curCod.isStop ? `
                <rect x="-18" y="96" width="36" height="24" rx="7" fill="#7e22ce" stroke="#e9d5ff" stroke-width="1.5"/>
                <text x="0" y="112" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900" style="font-family:monospace">${curCod.anti}</text>
              ` : `<text x="0" y="112" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="900">🛑 STOP</text>`}
            </g>
            <!-- mRNA Track -->
            <rect x="28" y="128" width="744" height="16" rx="8" fill="#f59e0b" opacity="0.22" stroke="#fbbf24" stroke-width="1.5"/>
            <text x="400" y="140" text-anchor="middle" fill="#fde047" font-size="11.5" font-weight="900" style="font-family:monospace;letter-spacing:2px">${codons.map(c => c.mrna).join('  ')}</text>
          `;

          el.querySelector('#m8Stage').innerHTML = `
            ${strandType === 'coding' ? `<div style="margin-bottom:10px;padding:8px 12px;border-radius:10px;background:rgba(245,158,11,.15);border:1px solid #f59e0b;color:#fde68a;font-size:.84rem">⚡ چونکە زنجیرەکە <strong>تەواوکەری قالب</strong> بوو، یەکەمجار گۆڕیمان بۆ قالبی DNA (<code style="direction:ltr">${template}</code>) پاشان بۆ mRNA (<code style="direction:ltr">${mrna}</code>) — کە ڕێک وەک زنجیرە سەرەتاییەکەیە تەنها T بووەتە U!</div>` : ''}
            <div style="display:flex;flex-wrap:wrap;gap:8px;direction:ltr;justify-content:center;margin-bottom:14px">${cardsHtml}</div>
            <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;font-size:.84rem">
              <div style="background:#0f172a;padding:10px;border-radius:10px;text-align:center"><div style="color:#94a3b8;font-size:.74rem">کۆی کۆدۆنەکان</div><div style="font-size:1.25rem;font-weight:900;color:#38bdf8">${codons.length}</div></div>
              <div style="background:#0f172a;padding:10px;border-radius:10px;text-align:center"><div style="color:#94a3b8;font-size:.74rem">کۆی ترشە ئەمینییەکان</div><div style="font-size:1.25rem;font-weight:900;color:#34d399">${activeChain.length}</div></div>
              <div style="background:#0f172a;padding:10px;border-radius:10px;text-align:center"><div style="color:#94a3b8;font-size:.74rem">جۆری ترشی ئەمینی (جیاواز!)</div><div style="font-size:1.25rem;font-weight:900;color:#fbbf24">${uniqueAAs.size} جۆر</div></div>
              <div style="background:#0f172a;padding:10px;border-radius:10px;text-align:center"><div style="color:#94a3b8;font-size:.74rem">دژەکۆدۆنی جیاواز</div><div style="font-size:1.25rem;font-weight:900;color:#c084fc">${uniqueAntis.size}</div></div>
            </div>
          `;
          el.querySelector('#m8Narr').innerHTML = `🧬 <strong>زنجیرەی فرەپپتیدی بەرهەمهاتوو:</strong> ${activeChain.map(x => x.aa.replace(' (دەستپێک)', '')).join(' — ') || '—'} <br/><span style="color:#fbbf24">💡 تەڵەی وزاری ٢٠٢٥–٢٠٢٦ خ٢ پ٤٧:</span> ئاگاداربە پرسیارەکە داوای <u>کۆی ژمارەی ترشە ئەمینییەکان (${activeChain.length})</u> دەکات یان <u>ژمارەی جۆرە جیاوازەکانی ترشی ئەمینی (${uniqueAAs.size} جۆر)</u>! کۆدۆنی وەستان دژەکۆدۆنی نییە!`;
          return codons.length;
        }

        function animateRibo() {
          if (timer) clearInterval(timer);
          riboIdx = 0;
          const total = solve();
          timer = setInterval(() => {
            riboIdx++;
            if (riboIdx >= total) { clearInterval(timer); timer = null; riboIdx = 0; }
            solve();
          }, 900);
        }

        el.querySelector('#m8Seq').oninput = (e) => { dnaInput = e.target.value; riboIdx = 0; solve(); };
        el.querySelector('#m8Mode').onchange = (e) => { strandType = e.target.value; riboIdx = 0; solve(); };
        el.querySelector('#m8Run').onclick = animateRibo;
        el.querySelector('#m8StepBtn').onclick = () => {
          if (timer) { clearInterval(timer); timer = null; }
          const total = solve();
          riboIdx = (riboIdx + 1) % Math.max(1, total);
          solve();
        };
        el.querySelectorAll('.m8-pre').forEach(btn => {
          btn.onclick = () => {
            dnaInput = btn.dataset.seq;
            strandType = btn.dataset.type;
            el.querySelector('#m8Seq').value = dnaInput;
            el.querySelector('#m8Mode').value = strandType;
            animateRibo();
          };
        });

        solve();
        setCleanup(() => { if (timer) clearInterval(timer); });
      }
    }
  ];
})();
