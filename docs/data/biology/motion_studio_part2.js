/* =====================================================================
   Bio12 Master Platform — Motion Graphics Studio Wave 2 (Chapters 1–8)
   8 Brand-New Live Animated Interactive Motion Labs (motion-1b..motion-8b)
   100% Offline Classic Script • Zero External URLs • Zero Timer Leaks
   ===================================================================== */

window.BIO12 = window.BIO12 || { chapters: {}, diagrams: [], motionLabs: [], infographics: [] };
window.BIO12.motionLabs = window.BIO12.motionLabs || [];

(function () {
  let localCleanup = null;

  function clearLocalCleanup() {
    if (localCleanup) {
      const fn = localCleanup;
      localCleanup = null;
      try { fn(); } catch (_) {}
    }
  }

  function registerCleanup(fn) {
    clearLocalCleanup();
    localCleanup = typeof fn === 'function' ? fn : null;
    if (window.BIO12 && typeof window.BIO12._registerCleanup === 'function') {
      window.BIO12._registerCleanup(fn);
    } else if (window.BIO12 && typeof window.BIO12.cleanupMotion === 'function' && !window.BIO12.cleanupMotion._mp2Wrapped) {
      const prevCleanup = window.BIO12.cleanupMotion;
      window.BIO12.cleanupMotion = function () {
        clearLocalCleanup();
        return prevCleanup.apply(this, arguments);
      };
      window.BIO12.cleanupMotion._mp2Wrapped = true;
    }
  }

  function pill(x, y, w, h, text, bg, stroke, fg, fontSize) {
    const fs = fontSize || 11.5;
    return `<g>
      <rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${Math.round(h / 2)}" fill="${bg}" stroke="${stroke}" stroke-width="1.5"/>
      <text x="${x}" y="${y + fs * 0.36}" text-anchor="middle" fill="${fg}" font-size="${fs}" font-weight="800">${text}</text>
    </g>`;
  }

  window.BIO12.motionLabs.push(
    // =========================================================================
    // LAB 1B (CH 1): BONE GROWTH (OSSIFICATION) & ANTAGONISTIC MUSCLE LEVER
    // =========================================================================
    {
      id: 'motion-1b',
      chapter: 1,
      icon: '🦴',
      title: 'گەشەی ئێسک و جووتە ماسولکەی دژبەیەک',
      subtitle: 'Endochondral Ossification Growth Plate & Antagonistic Biceps/Triceps Lever Simulator',
      mount: function (el) {
        let mode = 'oss'; // 'oss' | 'lever'
        let ageVal = 55; // 0..100 timeline
        let ossPlaying = true;
        let angle = 75; // 38..172 degrees (elbow angle)
        let leverPlaying = true;
        let leverDir = 1;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m1bTabOss">🦴 گەشەی ئێسک و پەڕەی جەمسەری (شێوە ١-٦)</button>
              <button class="btn btn-sm" id="m1bTabLever">💪 جووتی هاودژ: دووسەر و سێ‌سەر (شێوە ١-١٣)</button>
            </div>

            <!-- Panel A: Ossification -->
            <div id="m1bOssWrap">
              <svg id="m1bOssSvg" viewBox="0 0 800 350" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m1bOssPlay">⏸️ وەستاندن</button>
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  قۆناغی گەشە:
                  <input type="range" id="m1bAgeSlider" min="0" max="100" value="55" style="width:170px"/>
                  <span id="m1bAgeLbl" style="color:#fbbf24;font-weight:800;min-width:95px">هەرزەکاری</span>
                </label>
                <button class="btn btn-sm m1b-stage" data-v="10">مانگی ٢</button>
                <button class="btn btn-sm m1b-stage" data-v="35">مانگی ٣</button>
                <button class="btn btn-sm m1b-stage" data-v="68">منداڵی/هەرزەکاری</button>
                <button class="btn btn-sm m1b-stage" data-v="98">پێگەیشتن</button>
              </div>
              <div class="motion-narration" id="m1bOssNarr"></div>
            </div>

            <!-- Panel B: Antagonistic Muscle Lever -->
            <div id="m1bLeverWrap" style="display:none">
              <svg id="m1bLeverSvg" viewBox="0 0 800 350" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m1bLevPlay">⏸️ وەستاندن</button>
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  گۆشەی جومگەی ئانیشک:
                  <input type="range" id="m1bAngSlider" min="40" max="170" value="75" style="width:170px"/>
                  <span id="m1bAngLbl" style="color:#38bdf8;font-weight:900;min-width:48px">75°</span>
                </label>
                <button class="btn btn-sm" id="m1bFlexBtn">💪 چەمانەوەی باسک (گرژۆک)</button>
                <button class="btn btn-sm" id="m1bExtBtn">🦾 ڕاستکردنەوەی باڵ (کشۆک)</button>
              </div>
              <div id="m1bMuscleCards" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px"></div>
              <div class="motion-narration" id="m1bLevNarr"></div>
            </div>
          </div>
        `;

        const tabOss = el.querySelector('#m1bTabOss');
        const tabLev = el.querySelector('#m1bTabLever');
        const ossWrap = el.querySelector('#m1bOssWrap');
        const levWrap = el.querySelector('#m1bLeverWrap');

        function syncTabs() {
          ossWrap.style.display = mode === 'oss' ? '' : 'none';
          levWrap.style.display = mode === 'lever' ? '' : 'none';
          tabOss.classList.toggle('btn-primary', mode === 'oss');
          tabLev.classList.toggle('btn-primary', mode === 'lever');
        }

        function drawOss() {
          const p = ageVal / 100; // 0..1
          const boneH = 120 + p * 125; // grows taller
          const boneW = 34 + p * 22;
          const cy = 188;
          const topY = cy - boneH / 2;
          const botY = cy + boneH / 2;

          // Determine stage
          let stageTitle, stageColor, narr;
          const hasOssCenter = p >= 0.24;
          const plateThick = p < 0.24 ? 0 : p < 0.88 ? Math.max(8, 22 - (p - 0.24) * 14) : Math.max(0, (1 - p) * 40);
          const boneRatio = p < 0.24 ? 0 : Math.min(1, (p - 0.2) / 0.76);

          if (p < 0.24) {
            stageTitle = 'قۆناغی ١: مانگی دووەمی کۆرپەلە (تەنها کڕکڕاگە)';
            stageColor = '#38bdf8';
            narr = '🔵 <strong>مانگی دووەمی کۆرپەلە:</strong> زۆربەی پەیکەرە کۆئەندامی کۆرپەلە لە <u>کڕکڕاگە</u> پێکدێت (بەستەرە شانەیەکی بەهێز و نەرمە و خوێی کالسیۆمی تێدا نییە). <span style="color:#fbbf24">تەڵەی وزاری:</span> هەندێک بەشی کەللەی سەر ڕاستەوخۆ بە ئێسکی ڕەق دروستدەبن بێ قۆناغی کڕکڕاگە!';
          } else if (p < 0.5) {
            stageTitle = 'قۆناغی ٢: مانگی سێیەم (دەستپێکی دروستبوونی ئێسک)';
            stageColor = '#fbbf24';
            narr = '🟡 <strong>مانگی سێیەمی کۆرپەلە:</strong> ئێسکە خانەکان دەست بە دروستبوون دەکەن، <u>خوێیەکانی کالسیۆم و فۆسفۆر</u> دەردەدەن و لە کەلێنی نێوان کڕکڕاگە خانەکان جێگیردەبن ← لوولە خوێنی نوێ دێتە ناو تەوەرەی ئێسک و کڕکڕاگە دەگۆڕێت بۆ ئێسک!';
          } else if (p < 0.88) {
            stageTitle = 'قۆناغی ٣: منداڵی تا هەرزەکاری (پەڕەی جەمسەری چالاک)';
            stageColor = '#34d399';
            narr = '🟢 <strong>گەشەی درێژی و پانی (منداڵی تا کۆتایی هەرزەکاری):</strong> لە <u>پەڕەی جەمسەری ئێسکدا</u> کڕکڕاگە خانەکان دابەش دەبن و <strong>کۆڵەکە</strong> پێکدێنن، پاڵ بە خانە کۆنەکانەوە دەنێن بەرەو ناوەڕاستی ئێسک ← دەمرن و ئێسکە خانە نوێیەکان جێگەیان دەگرنەوە!';
          } else {
            stageTitle = 'قۆناغی ٤: پێگەیشتنی تەواو (وەستانی گەشەی درێژی)';
            stageColor = '#f43f5e';
            narr = '🔴 <strong>تەڵەی وزاری (٢٠٢٤ خ٢):</strong> کاتێک ئێسک بە تەواوی جێگەی کڕکڕاگەی پەڕەی جەمسەری دەگرێتەوە، <u>کڕکڕاگە خانە لە ناو جەمسەری درێژە ئێسک نامێنێت</u> (تەنها ئێسکی ئیسفەنجی و مۆخی سوور دەمێنێت) و گەشە دەوەستێت! بەڵام کڕکڕاگە لە سەری لووت، گوێی دەرەوە، بۆڕی هەوا و سەر جومگەکان هەر دەمێنێتەوە.';
          }

          // Left bone drawing (x=215) + Right microscope zoom of epiphyseal plate (x=545)
          const shaftFill = p < 0.24 ? 'url(#mp2-1b-cart)' : 'url(#mp2-1b-bone)';
          const epiphFill = p < 0.45 ? 'url(#mp2-1b-cart)' : 'url(#mp2-1b-spongy)';
          const plateYTop = topY + 34;
          const plateYBot = botY - 34;

          // Cartilage column cells in zoomed panel
          let zoomCells = '';
          const colXs = [455, 495, 535, 575, 615, 655];
          const cartilageRows = p < 0.24 ? 5 : p < 0.88 ? 3 : 0;
          for (let r = 0; r < 5; r++) {
            const ry = 105 + r * 36;
            const isCart = r < cartilageRows;
            const isTrans = !isCart && r === cartilageRows && p >= 0.24 && p < 0.88;
            colXs.forEach((cx, ci) => {
              const jitter = ((r + ci) % 2) * 3;
              if (isCart) {
                zoomCells += `<rect x="${cx - 14}" y="${ry - 11 + jitter}" width="28" height="22" rx="8" fill="#0284c7" stroke="#7dd3fc" stroke-width="1.5"/>
                  <circle cx="${cx}" cy="${ry + jitter}" r="4" fill="#e0f2fe"/>`;
              } else if (isTrans) {
                zoomCells += `<rect x="${cx - 14}" y="${ry - 11}" width="28" height="22" rx="6" fill="#0d9488" stroke="#5eead4" stroke-width="1.5" stroke-dasharray="3,2"/>
                  <circle cx="${cx}" cy="${ry}" r="3.5" fill="#fde047"/>`;
              } else {
                zoomCells += `<rect x="${cx - 15}" y="${ry - 12}" width="30" height="24" rx="5" fill="#b45309" stroke="#fcd34d" stroke-width="1.5"/>
                  <circle cx="${cx}" cy="${ry}" r="3.5" fill="#fef3c7"/>`;
              }
            });
          }

          el.querySelector('#m1bOssSvg').innerHTML = `
            <defs>
              <linearGradient id="mp2-1b-cart" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#0284c7"/><stop offset="50%" stop-color="#38bdf8"/><stop offset="100%" stop-color="#0369a1"/>
              </linearGradient>
              <linearGradient id="mp2-1b-bone" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#d97706"/><stop offset="50%" stop-color="#fef3c7"/><stop offset="100%" stop-color="#b45309"/>
              </linearGradient>
              <linearGradient id="mp2-1b-spongy" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#92400e"/>
              </linearGradient>
            </defs>
            <text x="400" y="26" text-anchor="middle" fill="${stageColor}" font-size="14.5" font-weight="900">${stageTitle}</text>

            <!-- Left stage: Growing Long Bone -->
            <rect x="24" y="42" width="352" height="292" rx="12" fill="#060d19" stroke="#1e293b"/>
            <!-- Growth direction arrows -->
            ${p >= 0.24 && p < 0.88 ? `
              <path d="M195,${topY - 6} L195,${topY - 24}" stroke="#34d399" stroke-width="3"/>
              <polygon points="195,${topY - 30} 188,${topY - 19} 202,${topY - 19}" fill="#34d399"/>
              <path d="M195,${botY + 6} L195,${botY + 24}" stroke="#34d399" stroke-width="3"/>
              <polygon points="195,${botY + 30} 188,${botY + 19} 202,${botY + 19}" fill="#34d399"/>
            ` : ''}

            <!-- Long Bone Shape -->
            <g>
              <!-- Shaft -->
              <rect x="${195 - boneW / 2}" y="${topY + 24}" width="${boneW}" height="${boneH - 48}" rx="8" fill="${shaftFill}" stroke="#fef3c7" stroke-width="1.5"/>
              <!-- Marrow Cavity when ossified -->
              ${p > 0.42 ? `<rect x="${195 - boneW * 0.22}" y="${cy - boneH * 0.24}" width="${boneW * 0.44}" height="${boneH * 0.48}" rx="6" fill="#eab308" opacity="0.72"/>` : ''}
              <!-- Top & Bottom Epiphyses -->
              <ellipse cx="${195 - boneW * 0.25}" cy="${topY + 18}" rx="${boneW * 0.48}" ry="19" fill="${epiphFill}" stroke="#e2e8f0" stroke-width="1.5"/>
              <ellipse cx="${195 + boneW * 0.25}" cy="${topY + 18}" rx="${boneW * 0.48}" ry="19" fill="${epiphFill}" stroke="#e2e8f0" stroke-width="1.5"/>
              <ellipse cx="${195 - boneW * 0.25}" cy="${botY - 18}" rx="${boneW * 0.48}" ry="19" fill="${epiphFill}" stroke="#e2e8f0" stroke-width="1.5"/>
              <ellipse cx="${195 + boneW * 0.25}" cy="${botY - 18}" rx="${boneW * 0.48}" ry="19" fill="${epiphFill}" stroke="#e2e8f0" stroke-width="1.5"/>
              <!-- Articular cartilage caps ALWAYS remain at joint surfaces -->
              <path d="M${195 - boneW * 0.65},${topY + 11} Q195,${topY - 7} ${195 + boneW * 0.65},${topY + 11}" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>
              <path d="M${195 - boneW * 0.65},${botY - 11} Q195,${botY + 7} ${195 + boneW * 0.65},${botY - 11}" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>

              <!-- Epiphyseal Plates -->
              ${plateThick > 1 ? `
                <rect x="${195 - boneW * 0.56}" y="${plateYTop - plateThick / 2}" width="${boneW * 1.12}" height="${plateThick}" rx="4" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
                <rect x="${195 - boneW * 0.56}" y="${plateYBot - plateThick / 2}" width="${boneW * 1.12}" height="${plateThick}" rx="4" fill="#38bdf8" stroke="#e0f2fe" stroke-width="1.5"/>
              ` : (p >= 0.88 ? `
                <line x1="${195 - boneW * 0.52}" y1="${plateYTop}" x2="${195 + boneW * 0.52}" y2="${plateYTop}" stroke="#92400e" stroke-width="2" stroke-dasharray="4,2"/>
                <line x1="${195 - boneW * 0.52}" y1="${plateYBot}" x2="${195 + boneW * 0.52}" y2="${plateYBot}" stroke="#92400e" stroke-width="2" stroke-dasharray="4,2"/>
              ` : '')}

              <!-- New Blood Vessel entering shaft -->
              ${hasOssCenter ? `
                <path d="M${195 + boneW / 2 + 24},${cy} Q${195 + boneW / 2 + 8},${cy - 4} ${195 + boneW / 2 - 4},${cy}" fill="none" stroke="#ef4444" stroke-width="3"/>
                <path d="M${195 + boneW / 2 - 4},${cy} L${195},${cy - 22} M${195 + boneW / 2 - 4},${cy} L${195},${cy + 22}" fill="none" stroke="#f87171" stroke-width="2"/>
              ` : ''}
            </g>

            <!-- Clear Non-Clipping Pill Callouts -->
            ${pill(94, 88, 126, 26, 'کڕکڕاگەی جومگە', '#0c4a6e', '#38bdf8', '#e0f2fe', 11)}
            ${pill(302, 118, 134, 28, plateThick > 1 ? 'پەڕەی جەمسەری ئێسک' : (p < 0.24 ? 'تەنها کڕکڕاگە' : 'داخرا (بێ کڕکڕاگە!)'), plateThick > 1 ? '#075985' : '#450a0a', plateThick > 1 ? '#38bdf8' : '#ef4444', '#fff', 11)}
            ${hasOssCenter ? pill(302, 188, 128, 26, 'لوولە خوێنی نوێ', '#7f1d1d', '#f87171', '#fecaca', 11) : ''}
            ${pill(94, 294, 134, 28, `ڕێژەی ئێسکبوون: ${Math.round(boneRatio * 100)}%`, '#1e293b', '#fbbf24', '#fde047', 11)}

            <!-- Right stage: Microscopic Zoom of Growth Plate Columns -->
            <rect x="396" y="42" width="380" height="292" rx="12" fill="#060d19" stroke="#1e293b"/>
            <text x="586" y="66" text-anchor="middle" fill="#e2e8f0" font-size="13" font-weight="800">زوومی وردبینیی ناوچەی پەڕەی جەمسەری ئێسک</text>
            <rect x="424" y="82" width="268" height="202" rx="10" fill="#0f172a" stroke="#334155"/>
            ${zoomCells}
            <!-- Side legend inside right panel (all centered for RTL invariance) -->
            <rect x="727" y="90" width="14" height="14" rx="4" fill="#0284c7" stroke="#7dd3fc"/>
            <text x="734" y="118" fill="#7dd3fc" font-size="10.5" font-weight="800" text-anchor="middle">کڕکڕاگە</text>
            <rect x="727" y="130" width="14" height="14" rx="4" fill="#0d9488" stroke="#5eead4"/>
            <text x="734" y="158" fill="#5eead4" font-size="10.5" font-weight="800" text-anchor="middle">گۆڕان</text>
            <rect x="727" y="170" width="14" height="14" rx="4" fill="#b45309" stroke="#fcd34d"/>
            <text x="734" y="198" fill="#fcd34d" font-size="10.5" font-weight="800" text-anchor="middle">ئێسکی نوێ</text>
            <!-- Downward push arrow -->
            <path d="M734,214 L734,264" stroke="#34d399" stroke-width="3"/>
            <polygon points="734,272 727,259 741,259" fill="#34d399"/>
            <text x="586" y="312" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="700">
              ${p < 0.24 ? 'کڕکڕاگە خانەکان هێشتا نەگۆڕاون بۆ ئێسک' : p < 0.88 ? 'کۆڵەکەی کڕکڕاگە خانە کۆنەکان پاڵدەنێت بەرەو تەوەرە ← ئێسکی نوێ' : 'هەموو کڕکڕاگەی پەڕەکە بووەتە ئێسک ← بەژنی تەواو!'}
            </text>
          `;

          el.querySelector('#m1bAgeSlider').value = Math.round(ageVal);
          el.querySelector('#m1bAgeLbl').textContent = p < 0.24 ? 'مانگی ٢ کۆرپەلە' : p < 0.5 ? 'مانگی ٣ کۆرپەلە' : p < 0.88 ? 'منداڵی–هەرزەکاری' : 'پێگەیشتن (وەستا)';
          el.querySelector('#m1bOssNarr').innerHTML = narr;
        }

        function drawLever() {
          // Shoulder at (260, 100), Elbow at (260, 240)
          // Forearm rotates from elbow (260, 240) with angle: 40° (flexed up-right) to 170° (extended down)
          const shX = 270, shY = 88;
          const elX = 270, elY = 232;
          const rad = ((angle - 90) * Math.PI) / 180; // 40° -> -50° (pointing up-right), 170° -> +80° (pointing down-right)
          const forearmLen = 178;
          const wrX = elX + Math.cos(rad) * forearmLen;
          const wrY = elY + Math.sin(rad) * forearmLen;

          // Radius (upper/anterior side of forearm) & Ulna (lower/posterior side)
          const perpX = -Math.sin(rad);
          const perpY = Math.cos(rad);
          const radInsX = elX + Math.cos(rad) * 46 - perpX * 8;
          const radInsY = elY + Math.sin(rad) * 46 - perpY * 8;
          // Ulna olecranon projects slightly behind elbow
          const ulnaInsX = elX - Math.cos(rad) * 18 + perpX * 12;
          const ulnaInsY = elY - Math.sin(rad) * 18 + perpY * 12;

          // Flexion fraction: 1 at 40° (fully flexed), 0 at 170° (fully extended)
          const flexFrac = (170 - angle) / 130;
          const extFrac = 1 - flexFrac;
          const biBulge = 16 + flexFrac * 24;
          const triBulge = 14 + extFrac * 22;

          const biActive = flexFrac > 0.52;
          const triActive = extFrac > 0.52;

          // Biceps belly curves on RIGHT (anterior) of humerus
          const biPath = `M${shX + 16},${shY + 6} Q${shX + 26 + biBulge},${(shY + elY) / 2 - 4} ${radInsX},${radInsY} Q${shX + 12},${(shY + elY) / 2 + 8} ${shX + 6},${shY + 12} Z`;
          // Triceps belly curves on LEFT (posterior) of humerus
          const triPath = `M${shX - 18},${shY + 8} Q${shX - 24 - triBulge},${(shY + elY) / 2 + 4} ${ulnaInsX},${ulnaInsY} Q${shX - 10},${(shY + elY) / 2 + 8} ${shX - 8},${shY + 14} Z`;

          el.querySelector('#m1bLeverSvg').innerHTML = `
            <defs>
              <linearGradient id="mp2-1b-bi" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="${biActive ? '#f43f5e' : '#7f1d1d'}"/><stop offset="100%" stop-color="${biActive ? '#be123c' : '#450a0a'}"/>
              </linearGradient>
              <linearGradient id="mp2-1b-tri" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="${triActive ? '#06b6d4' : '#164e63'}"/><stop offset="100%" stop-color="${triActive ? '#0284c7' : '#0c4a6e'}"/>
              </linearGradient>
            </defs>
            <text x="400" y="26" text-anchor="middle" fill="#e2e8f0" font-size="14.5" font-weight="900">کارکردنی جووتی هاودژ (پەیکەرە ماسولکە تەنها بە ڕاکێشان ئێسک دەجووڵێنێت!)</text>

            <!-- Scapula (Origin - Fixed bone) -->
            <path d="M210,48 L302,52 L292,98 L228,116 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="2.5"/>
            <!-- Humerus -->
            <rect x="${shX - 11}" y="${shY}" width="22" height="${elY - shY}" rx="10" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
            <circle cx="${shX}" cy="${shY + 4}" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
            <circle cx="${elX}" cy="${elY}" r="14" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>

            <!-- Forearm: Radius & Ulna -->
            <line x1="${elX - perpX * 6}" y1="${elY - perpY * 6}" x2="${wrX - perpX * 6}" y2="${wrY - perpY * 6}" stroke="#fef3c7" stroke-width="11" stroke-linecap="round"/>
            <line x1="${ulnaInsX}" y1="${ulnaInsY}" x2="${wrX + perpX * 8}" y2="${wrY + perpY * 8}" stroke="#fcd34d" stroke-width="10" stroke-linecap="round"/>
            <!-- Hand fist -->
            <circle cx="${wrX + Math.cos(rad) * 16}" cy="${wrY + Math.sin(rad) * 16}" r="18" fill="#fdba74" stroke="#ea580c" stroke-width="2"/>

            <!-- Biceps (Flexor) & Tendons -->
            <path d="${biPath}" fill="url(#mp2-1b-bi)" stroke="${biActive ? '#fda4af' : '#9f1239'}" stroke-width="2.2"/>
            <line x1="${shX + 12}" y1="${shY + 4}" x2="${shX + 16}" y2="${shY + 20}" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="${radInsX}" y1="${radInsY}" x2="${radInsX - Math.cos(rad) * 10}" y2="${radInsY - Math.sin(rad) * 10}" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>

            <!-- Triceps (Extensor) & Tendons -->
            <path d="${triPath}" fill="url(#mp2-1b-tri)" stroke="${triActive ? '#7dd3fc' : '#0e7490'}" stroke-width="2.2"/>
            <line x1="${shX - 15}" y1="${shY + 6}" x2="${shX - 18}" y2="${shY + 24}" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>
            <line x1="${ulnaInsX}" y1="${ulnaInsY}" x2="${ulnaInsX - 6}" y2="${ulnaInsY - 12}" stroke="#f8fafc" stroke-width="4.5" stroke-linecap="round"/>

            <!-- Origin & Insertion Markers -->
            <circle cx="${shX}" cy="${shY - 2}" r="6" fill="#22c55e" stroke="#fff" stroke-width="2"/>
            <circle cx="${radInsX}" cy="${radInsY}" r="6" fill="#f43f5e" stroke="#fff" stroke-width="2"/>
            <circle cx="${ulnaInsX}" cy="${ulnaInsY}" r="6" fill="#38bdf8" stroke="#fff" stroke-width="2"/>

            <!-- Pull force indicator arrows -->
            ${biActive ? `<path d="M${shX + 44 + biBulge},195 L${shX + 44 + biBulge},132" stroke="#fbbf24" stroke-width="3.5"/><polygon points="${shX + 44 + biBulge},124 ${shX + 37 + biBulge},137 ${shX + 51 + biBulge},137" fill="#fbbf24"/>` : ''}
            ${triActive ? `<path d="M${shX - 42 - triBulge},195 L${shX - 42 - triBulge},132" stroke="#fbbf24" stroke-width="3.5"/><polygon points="${shX - 42 - triBulge},124 ${shX - 49 - triBulge},137 ${shX - 35 - triBulge},137" fill="#fbbf24"/>` : ''}

            <!-- Angle arc at elbow -->
            <text x="${elX + 42}" y="${elY + 28}" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900">${Math.round(angle)}°</text>

            <!-- Labels with wide rounded pills (never clip!) -->
            ${pill(110, 68, 178, 28, 'ئێسکی دەفە = بنەچە (جێگیر)', '#064e3b', '#22c55e', '#dcfce7', 11.5)}
            <line x1="199" y1="68" x2="${shX - 18}" y2="${shY - 12}" stroke="#22c55e" stroke-dasharray="4,3" stroke-width="1.5"/>

            ${pill(104, 162, 168, 30, `سێ‌سەر (کشۆک): ${triActive ? 'گرژە 🔥' : 'خاوە'}`, triActive ? '#0c4a6e' : '#1e293b', triActive ? '#38bdf8' : '#475569', triActive ? '#7dd3fc' : '#94a3b8', 11.5)}
            ${pill(104, 266, 168, 26, 'جێبەستی سێ‌سەر: ئێسکی زەند', '#0f172a', '#38bdf8', '#bae6fd', 11)}

            ${pill(632, 82, 240, 28, `ماسولکەی دووسەر (گرژۆک): ${biActive ? 'گرژدەبێت 🔥' : 'خاودەبێتەوە'}`, biActive ? '#881337' : '#1e293b', biActive ? '#fb7185' : '#475569', biActive ? '#ffe4e6' : '#94a3b8', 11.5)}
            ${pill(632, 126, 240, 26, 'جێبەستی دووسەر: ئێسکی کەوەرە (جووڵاو)', '#0f172a', '#f43f5e', '#fecdd3', 11)}
            ${pill(632, 170, 240, 26, 'ژێ (Tendon): ماسولکە ← بەرگە ئێسک', '#1e293b', '#e2e8f0', '#f8fafc', 11)}
            ${pill(632, 214, 240, 26, 'جومگەی ئانیشک: ڕێزەیی (بزێو)', '#1e293b', '#fbbf24', '#fde047', 11)}
            ${pill(632, 280, 260, 42, biActive ? '✅ چەمانەوە: دووسەر گرژ + سێ‌سەر خاو' : (triActive ? '✅ ڕاستبوونەوە: سێ‌سەر گرژ + دووسەر خاو' : '⚖️ باری ناوەند (هاودژی نەرم)'), '#064e3b', '#10b981', '#6ee7b7', 12)}
          `;

          el.querySelector('#m1bAngSlider').value = Math.round(angle);
          el.querySelector('#m1bAngLbl').textContent = `${Math.round(angle)}°`;
          el.querySelector('#m1bMuscleCards').innerHTML = `
            <div style="background:#0f172a;border:1px solid ${biActive ? '#f43f5e' : '#334155'};border-radius:10px;padding:10px;font-size:.82rem">
              <strong style="color:#fb7185">💪 ماسولکەی دووسەر (گرژۆک / Flexor)</strong>
              <div style="color:#e2e8f0;margin-top:4px">بنەچە: <strong>ئێسکی دەفە</strong> • جێبەست: <strong>ئێسکی کەوەرە</strong></div>
              <div style="color:${biActive ? '#4ade80' : '#94a3b8'};font-weight:800;margin-top:3px">دۆخ: ${biActive ? 'گرژە (کەوەرە بەرەو سەرەوە ڕادەکێشێت)' : 'خاوە'}</div>
            </div>
            <div style="background:#0f172a;border:1px solid ${triActive ? '#38bdf8' : '#334155'};border-radius:10px;padding:10px;font-size:.82rem">
              <strong style="color:#38bdf8">🦾 ماسولکەی سێ‌سەر (کشۆک / Extensor)</strong>
              <div style="color:#e2e8f0;margin-top:4px">بنەچە: <strong>ئێسکی دەفە</strong> • جێبەست: <strong>ئێسکی زەند</strong></div>
              <div style="color:${triActive ? '#4ade80' : '#94a3b8'};font-weight:800;margin-top:3px">دۆخ: ${triActive ? 'گرژە (زەند ڕادەکێشێت و باڵ ڕاستدەکاتەوە)' : 'خاوە'}</div>
            </div>
          `;
          el.querySelector('#m1bLevNarr').innerHTML = biActive
            ? '🔥 <strong>چەمانەوەی باسک:</strong> ماسولکەی <u>دووسەر (گرژۆک)</u> گرژدەبێت و ئێسکی <u>کەوەرە</u> بەرەو بنەچە (دەفە) ڕادەکێشێت، لە هەمان کاتدا <u>سێ‌سەر (کشۆک)</u> خاودەبێتەوە! <em>تێبینی وزاری:</em> بنەچە بۆ هەردووکیان ئێسکی دەفەیە!'
            : '⚡ <strong>ڕاستکردنەوەی باڵ:</strong> ماسولکەی <u>سێ‌سەر (کشۆک)</u> گرژدەبێت و ئێسکی <u>زەند</u> ڕادەکێشێت تا باڵ ڕاست ببێتەوە، لە کاتێکدا <u>دووسەر</u> خاودەبێتەوە. پەیکەرە ماسولکە هەرگیز ئێسک پاڵنانێت — تەنها <u>ڕایدەکێشێت</u>!';
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          if (mode === 'oss' && ossPlaying) {
            ageVal = (ageVal + 0.16) % 102;
            if (ageVal > 100) ageVal = 0;
            drawOss();
          } else if (mode === 'lever' && leverPlaying) {
            angle += leverDir * 0.55;
            if (angle >= 168) { angle = 168; leverDir = -1; }
            if (angle <= 42) { angle = 42; leverDir = 1; }
            drawLever();
          }
          rafId = requestAnimationFrame(tick);
        }

        tabOss.onclick = () => { mode = 'oss'; syncTabs(); drawOss(); };
        tabLev.onclick = () => { mode = 'lever'; syncTabs(); drawLever(); };
        el.querySelector('#m1bOssPlay').onclick = (e) => {
          ossPlaying = !ossPlaying;
          e.target.textContent = ossPlaying ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m1bAgeSlider').oninput = (e) => {
          ossPlaying = false;
          el.querySelector('#m1bOssPlay').textContent = '▶️ کارپێکردن';
          ageVal = Number(e.target.value);
          drawOss();
        };
        el.querySelectorAll('.m1b-stage').forEach(btn => {
          btn.onclick = () => {
            ossPlaying = false;
            el.querySelector('#m1bOssPlay').textContent = '▶️ کارپێکردن';
            ageVal = Number(btn.dataset.v);
            drawOss();
          };
        });
        el.querySelector('#m1bLevPlay').onclick = (e) => {
          leverPlaying = !leverPlaying;
          e.target.textContent = leverPlaying ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m1bAngSlider').oninput = (e) => {
          leverPlaying = false;
          el.querySelector('#m1bLevPlay').textContent = '▶️ کارپێکردن';
          angle = Number(e.target.value);
          drawLever();
        };
        el.querySelector('#m1bFlexBtn').onclick = () => {
          leverPlaying = false;
          el.querySelector('#m1bLevPlay').textContent = '▶️ کارپێکردن';
          angle = 44;
          drawLever();
        };
        el.querySelector('#m1bExtBtn').onclick = () => {
          leverPlaying = false;
          el.querySelector('#m1bLevPlay').textContent = '▶️ کارپێکردن';
          angle = 166;
          drawLever();
        };

        syncTabs();
        drawOss();
        drawLever();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 2B (CH 2): BREATHING MECHANICS & ALVEOLAR GAS EXCHANGE + HEMOGLOBIN
    // =========================================================================
    {
      id: 'motion-2b',
      chapter: 2,
      icon: '🫁',
      title: 'میکانیزمی هەناسەدان و ئاڵوگۆڕی گازەکان',
      subtitle: 'Diaphragm & Ribcage Pressure-Volume Simulator + Alveolar O₂/CO₂ Diffusion & Hemoglobin Lab',
      mount: function (el) {
        let phase = 0; // 0..2*PI
        let playing = true;
        let exercise = false;
        let respMode = 'external'; // 'external' (lungs) | 'internal' (tissues)
        let lungDisease = false;
        let hbCount = 4; // 1..5 Hb molecules
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:grid;grid-template-columns:1.05fr 1.15fr;gap:14px;align-items:stretch">
              <svg id="m2bMechSvg" viewBox="0 0 420 330" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <svg id="m2bGasSvg" viewBox="0 0 440 330" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
            </div>
            <div class="motion-controls">
              <button class="btn btn-primary btn-sm" id="m2bPlay">⏸️ وەستاندن</button>
              <button class="btn btn-sm" id="m2bExBtn">🏃 دۆخی وەرزش (بەرزی CO₂ ← قەدی دەماخ)</button>
              <button class="btn btn-sm btn-purple" id="m2bRespBtn">🫁 هەناسەدانی دەرەوە (سییەکان)</button>
              <button class="btn btn-sm" id="m2bDisBtn">⚠️ هەڵئاوسانی سی (تێربوون &lt; 98%)</button>
              <label style="display:flex;align-items:center;gap:6px;font-size:.82rem;color:#cbd5e1">
                ژمارەی گەردی هیمۆگلۆبین (Hb):
                <input type="range" id="m2bHbRange" min="1" max="5" value="4" style="width:90px"/>
                <span id="m2bHbVal" style="color:#fbbf24;font-weight:900">4 Hb = 16 O₂</span>
              </label>
            </div>
            <div id="m2bEqBar" style="margin-top:10px;padding:10px 14px;border-radius:10px;background:#0f172a;border:1px solid #334155;font-size:.84rem;display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center"></div>
            <div class="motion-narration" id="m2bNarr"></div>
          </div>
        `;

        function drawMech() {
          // inh: 0 (exhaled) .. 1 (inhaled)
          const inh = (1 - Math.cos(phase)) / 2;
          const isInhaling = Math.sin(phase) >= 0;
          const ribExpand = inh * 18;
          const diaphY = 236 + inh * 26; // dome at 236 -> flat at 262
          const diaphCtrlY = 196 + inh * 58; // curved dome -> flatter
          const lungScaleX = 0.88 + inh * 0.22;
          const lungScaleY = 0.88 + inh * 0.2;
          const pIn = isInhaling ? (758 - Math.round(Math.sin(phase) * 2)) : (762 + Math.round(-Math.sin(phase) * 2));
          const volPct = Math.round(45 + inh * 55);

          el.querySelector('#m2bMechSvg').innerHTML = `
            <text x="210" y="22" text-anchor="middle" fill="#e2e8f0" font-size="13.5" font-weight="900">میکانیزمی هەناسەدان (شێوە ٢-١٨) — جیاوازیی پەستان</text>

            <!-- Trachea & Bronchi -->
            <rect x="200" y="42" width="20" height="58" rx="6" fill="#334155" stroke="#94a3b8" stroke-width="1.8"/>
            <line x1="200" y1="54" x2="220" y2="54" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="200" y1="64" x2="220" y2="64" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="200" y1="74" x2="220" y2="74" stroke="#cbd5e1" stroke-width="2"/>
            <line x1="200" y1="84" x2="220" y2="84" stroke="#cbd5e1" stroke-width="2"/>

            <!-- Airflow arrows in trachea -->
            <path d="M210,${isInhaling ? 34 : 84} L210,${isInhaling ? 80 : 38}" stroke="${isInhaling ? '#38bdf8' : '#fb923c'}" stroke-width="3.5"/>
            <polygon points="${isInhaling ? '210,87 203,75 217,75' : '210,31 203,43 217,43'}" fill="${isInhaling ? '#38bdf8' : '#fb923c'}"/>

            <!-- Ribcage outer arcs -->
            <path d="M${116 - ribExpand},96 Q${94 - ribExpand},165 ${110 - ribExpand},234" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-dasharray="12,8" stroke-linecap="round"/>
            <path d="M${304 + ribExpand},96 Q${326 + ribExpand},165 ${310 + ribExpand},234" fill="none" stroke="#cbd5e1" stroke-width="5" stroke-dasharray="12,8" stroke-linecap="round"/>

            <!-- Right Lung (3 lobes, viewer left) & Left Lung (2 lobes, viewer right) -->
            <g transform="translate(210,162) scale(${lungScaleX.toFixed(3)},${lungScaleY.toFixed(3)}) translate(-210,-162)">
              <path d="M198,96 C150,96 122,132 122,192 C122,216 144,224 194,218 Z" fill="#9f1239" stroke="#fda4af" stroke-width="2" opacity="0.88"/>
              <path d="M132,145 L194,152 M128,182 L194,180" stroke="#fecdd3" stroke-width="1.2" opacity="0.5"/>
              <path d="M222,96 C270,96 298,132 298,192 C298,216 276,224 226,218 Z" fill="#be123c" stroke="#fda4af" stroke-width="2" opacity="0.88"/>
              <path d="M226,162 L292,170" stroke="#fecdd3" stroke-width="1.2" opacity="0.5"/>
              <text x="158" y="132" text-anchor="middle" fill="#ffe4e6" font-size="10" font-weight="800">سیی ڕاست</text>
              <text x="158" y="145" text-anchor="middle" fill="#fecdd3" font-size="9.5">(٣ پل)</text>
              <text x="262" y="132" text-anchor="middle" fill="#ffe4e6" font-size="10" font-weight="800">سیی چەپ</text>
              <text x="262" y="145" text-anchor="middle" fill="#fecdd3" font-size="9.5">(٢ پل)</text>
            </g>

            <!-- Diaphragm muscle -->
            <path d="M${104 - ribExpand * 0.6},${diaphY} Q210,${diaphCtrlY} ${316 + ribExpand * 0.6},${diaphY}" fill="none" stroke="#f59e0b" stroke-width="8" stroke-linecap="round"/>
            <text x="210" y="${Math.round((diaphY + diaphCtrlY) / 2) + 18}" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900">
              ناوپەنچک: ${isInhaling ? 'گرژدەبێت (تەخت بۆ خوارەوە ↓)' : 'خاودەبێتەوە (قۆقز بۆ سەرەوە ↑)'}
            </text>

            <!-- Status & Gauges at bottom -->
            ${pill(108, 294, 186, 28, `قەبارەی سنگ: ${volPct}% (${isInhaling ? 'فراوان ↑' : 'تەسک ↓'})`, '#0f172a', '#38bdf8', '#7dd3fc', 11)}
            ${pill(312, 294, 186, 28, `پەستانی سی: ${pIn} (${pIn < 760 ? 'کەمتر < دەرەوە' : 'بەرزتر > دەرەوە'})`, '#0f172a', isInhaling ? '#34d399' : '#fb923c', isInhaling ? '#6ee7b7' : '#fed7aa', 10.5)}
            ${pill(210, 56, 178, 24, isInhaling ? 'هەناسە وەرگرتن (Inspiration)' : 'هەناسە دانەوە (Expiration)', isInhaling ? '#075985' : '#7c2d12', isInhaling ? '#38bdf8' : '#fb923c', '#fff', 11)}
          `;
        }

        function drawGas() {
          const isExt = respMode === 'external';
          const sat = lungDisease ? 86 : (isExt ? 98 : 74);
          const flow = (phase / (Math.PI * 2)) % 1;

          // RBCs traveling along bottom capillary arc
          let rbcs = '';
          for (let i = 0; i < 6; i++) {
            const t = (flow + i / 6) % 1;
            const x = 42 + t * 356;
            const y = 232 - Math.sin(t * Math.PI) * 28;
            // External: dark red (low O2) -> bright red (high O2). Internal: bright red -> dark red.
            const brightFrac = isExt ? t : (1 - t);
            const rCol = Math.round(135 + brightFrac * 105);
            const gCol = Math.round(20 + brightFrac * 28);
            const bCol = Math.round(28 + brightFrac * 24);
            const col = `rgb(${rCol},${gCol},${bCol})`;
            rbcs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="14" ry="8" fill="${col}" stroke="#fecaca" stroke-width="1.2"/>
                     <ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6" ry="3" fill="rgba(0,0,0,0.28)"/>`;
          }

          // Diffusing O2 & CO2 particles between upper sac/tissue and lower capillary
          let parts = '';
          for (let i = 0; i < 4; i++) {
            const dt = (flow * 2 + i * 0.25) % 1;
            const o2Y = isExt ? (122 + dt * 76) : (198 - dt * 76);
            const co2Y = isExt ? (198 - dt * 76) : (122 + dt * 76);
            const ox = 115 + i * 32;
            const cx = 250 + i * 32;
            parts += `<g opacity="${(1 - Math.abs(dt - 0.5) * 1.4).toFixed(2)}">
              <circle cx="${ox}" cy="${o2Y.toFixed(1)}" r="6" fill="#ef4444" stroke="#fca5a5" stroke-width="1.2"/>
              <text x="${ox}" y="${(o2Y + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="900">O₂</text>
              <circle cx="${cx}" cy="${co2Y.toFixed(1)}" r="6.5" fill="#64748b" stroke="#cbd5e1" stroke-width="1.2"/>
              <text x="${cx}" y="${(co2Y + 3.5).toFixed(1)}" text-anchor="middle" fill="#fff" font-size="6.8" font-weight="900">CO₂</text>
            </g>`;
          }

          el.querySelector('#m2bGasSvg').innerHTML = `
            <text x="220" y="22" text-anchor="middle" fill="#e2e8f0" font-size="13.5" font-weight="900">
              ${isExt ? 'هەناسەدانی دەرەوە: سیکڵدانۆچکەی هەوا ↔ موولوولە (شێوە ٢-١٧)' : 'هەناسەدانی ناوەوە: موولوولەی خوێن ↔ خانەکانی لەش'}
            </text>

            <!-- Upper compartment: Alveolus OR Tissue cells -->
            ${isExt ? `
              <ellipse cx="220" cy="108" rx="164" ry="58" fill="#172554" stroke="#38bdf8" stroke-width="2.5"/>
              <text x="220" y="76" text-anchor="middle" fill="#7dd3fc" font-size="12.5" font-weight="900">سیکڵدانۆچکەی هەوا (بێ کڕکڕاگە، بێ لووسە ماسولکە، بێ کوڵک)</text>
              <text x="150" y="102" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">خەستی O₂: بەرز ↑</text>
              <text x="295" y="102" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="800">خەستی CO₂: نزم ↓</text>
            ` : `
              <rect x="50" y="48" width="340" height="108" rx="16" fill="#3b0764" stroke="#c084fc" stroke-width="2.5"/>
              <text x="220" y="76" text-anchor="middle" fill="#f5d0fe" font-size="12.5" font-weight="900">خانەکانی شانە (باهەناسە: گلوکۆز + O₂ ← ATP + CO₂)</text>
              <text x="150" y="102" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">خەستی O₂: نزم ↓</text>
              <text x="295" y="102" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="800">خەستی CO₂: بەرز ↑</text>
            `}

            <!-- Diffusion direction labels -->
            <text x="160" y="176" text-anchor="middle" fill="#f87171" font-size="11" font-weight="900">${isExt ? 'O₂ بڵاودەبێتەوە بۆ خوێن ↓' : 'O₂ بڵاودەبێتەوە بۆ خانە ↑'}</text>
            <text x="300" y="176" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="900">${isExt ? 'CO₂ دەچێتە سیکڵدانۆچکە ↑' : 'CO₂ دەچێتە ناو خوێن ↓'}</text>

            <!-- Capillary wall (1 cell thick) -->
            <path d="M26,210 Q220,174 414,210 L414,254 Q220,218 26,254 Z" fill="#450a0a" stroke="#ef4444" stroke-width="2.2"/>
            ${rbcs}
            ${parts}

            <!-- Blood color myth note -->
            <text x="64" y="266" text-anchor="middle" fill="#fda4af" font-size="10" font-weight="800">${isExt ? 'سووری تێر (کەم O₂)' : 'سووری کاڵ (تێر O₂)'}</text>
            <text x="372" y="266" text-anchor="middle" fill="#f87171" font-size="10" font-weight="800">${isExt ? 'سووری کاڵ (تێر O₂)' : 'سووری تێر (کەم O₂)'}</text>

            <!-- Hemoglobin Saturation Bar -->
            <rect x="26" y="280" width="388" height="36" rx="10" fill="#0f172a" stroke="#334155"/>
            <text x="305" y="302" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="800">تێربوونی هیمۆگلۆبین (HbO₈): <tspan fill="${lungDisease ? '#fbbf24' : '#4ade80'}">${sat}%</tspan></text>
            <rect x="36" y="291" width="160" height="14" rx="7" fill="#1e293b"/>
            <rect x="36" y="291" width="${Math.round(1.6 * sat)}" height="14" rx="7" fill="${lungDisease ? '#f59e0b' : '#22c55e'}"/>
          `;

          el.querySelector('#m2bEqBar').innerHTML = `
            <div>
              <strong style="color:#38bdf8">هاوکێشەی گواستنەوەی CO₂ (${isExt ? 'لای سییەکان' : 'لای شانەکان'}):</strong>
              <code style="direction:ltr;display:inline-block;padding:3px 8px;border-radius:6px;background:#1e293b;color:#fde047;margin-right:6px">
                ${isExt ? 'HCO₃⁻ + H⁺ → H₂CO₃ → H₂O + CO₂' : 'H₂O + CO₂ → H₂CO₃ → HCO₃⁻ + H⁺'}
              </code>
            </div>
            <div style="font-size:.78rem;color:#cbd5e1">
              O₂: <strong style="color:#f87171">95–98% هیمۆگلۆبین</strong> + 2–5% پلازما •
              CO₂: <strong style="color:#38bdf8">70% بیکاربۆنات</strong> + 23% Hb + 7% پلازما
            </div>
          `;

          el.querySelector('#m2bNarr').innerHTML = exercise
            ? '🏃 <strong>تەڵەی وزاری (کۆنترۆڵی تێکڕای هەناسەدان):</strong> دەماخ و <u>قەدی دەماخ</u> تێکڕای هەناسەدان ڕێکدەخەن بە چاودێریکردنی <strong>خەستیی CO₂ لە خوێندا</strong> (نەک خەستیی O₂!). لە وەرزشدا CO₂ بەرز دەبێتەوە ← قەدی دەماخ ناوپەنچک خێراتر وریا دەکاتەوە!'
            : lungDisease
              ? '⚠️ <strong>پێداچوونەوەی کەرتی ٢-٣:</strong> نەخۆشییەکانی <u>هەڵئاوسانی سی</u> و <u>هەوکردنی لقە بۆڕی هەوا</u> ڕێژەی تێربوونی خوێنی خوێنبەرەکان لە ئۆکسجین بۆ خوار <strong>98%</strong> دادەبەزێنن!'
              : `💡 <strong>تەڵە زێڕینەکان:</strong> جووڵەی هەوا بە <u>جیاوازیی پەستانە</u>، بەڵام ئاڵوگۆڕی گاز بە <u>خەستەلێژییە</u>! هەر <strong>${hbCount} گەردی هیمۆگلۆبین</strong> (${hbCount * 4} گەردیلە ئاسن) = <strong>${hbCount * 4} گەردی O₂</strong> دەگوازێتەوە (وزاری ٢٠٢٤ خ١!). ترشی کاربۆنیک (H₂CO₃) لە هەردوو لای شانەکان و سییەکاندا دروستدەبێت و هەڵدەوەشێتەوە!`;
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          if (playing) {
            phase = (phase + (exercise ? 0.068 : 0.032)) % (Math.PI * 2);
            drawMech();
            drawGas();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m2bPlay').onclick = (e) => {
          playing = !playing;
          e.target.textContent = playing ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m2bExBtn').onclick = (e) => {
          exercise = !exercise;
          e.target.classList.toggle('btn-warn', exercise);
          e.target.textContent = exercise ? '😌 گەڕانەوە بۆ باری حەسانەوە' : '🏃 دۆخی وەرزش (بەرزی CO₂ ← قەدی دەماخ)';
          drawGas();
        };
        el.querySelector('#m2bRespBtn').onclick = (e) => {
          respMode = respMode === 'external' ? 'internal' : 'external';
          e.target.textContent = respMode === 'external' ? '🫁 هەناسەدانی دەرەوە (سییەکان)' : '🧬 هەناسەدانی ناوەوە (شانەکان)';
          drawGas();
        };
        el.querySelector('#m2bDisBtn').onclick = (e) => {
          lungDisease = !lungDisease;
          e.target.classList.toggle('btn-warn', lungDisease);
          drawGas();
        };
        el.querySelector('#m2bHbRange').oninput = (e) => {
          hbCount = Number(e.target.value);
          el.querySelector('#m2bHbVal').textContent = `${hbCount} Hb = ${hbCount * 4} O₂`;
          drawGas();
        };

        drawMech();
        drawGas();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 3B (CH 3): KOCH'S 4 POSTULATES, HISTAMINE INFLAMMATION & ANTIBODY CURVE
    // =========================================================================
    {
      id: 'motion-3b',
      chapter: 3,
      icon: '🧫',
      title: 'مەرجەکانی کۆخ، هەوکردن و چەماوەی دژەتەن',
      subtitle: "Koch's 4 Postulates, Histamine Inflammatory Response & Primary vs Secondary Antibody Simulator",
      mount: function (el) {
        let tab = 'koch'; // 'koch' | 'inflam' | 'curve'
        let kochStep = 1;
        let inflamTick = 0;
        let iceApplied = false;
        let curveDay = 0;
        let curvePlaying = true;
        let secondAntigenB = false;
        let rafId = null;

        const kochSteps = [
          { n: 1, title: 'بنەمای ١: دۆزینەوە لە تووشبوو و نەبوون لە ساغدا', desc: 'پێویستە هۆکاری نەخۆشی (بەکتریای چیلکەیی ئەنسراکس) لە خوێنی گیانەوەری تووشبوودا هەبێت و لە لەشی گیانەوەری ساغدا نەبێت.' },
          { n: 2, title: 'بنەمای ٢: جیاکردنەوە و چاندن لە تاقیگەدا', desc: 'سامپڵێک لە هۆکاری نەخۆشی لە گیانەوەری تووشبوو جیادەکرێتەوە و لە کەشێکی تاقیگەییدا پەرەی پێدەدرێت (بۆ دڵنیابوون کە تەنها یەک جۆرن!).' },
          { n: 3, title: 'بنەمای ٣: کوتانی گیانەوەری ساغ ← تووشبوون', desc: 'لە کاتی کوتانی گیانەوەری ساغ بە هۆکارە جیاکراوەکە، پێویستە تووشی هەمان نەخۆشی ببێت. ⚠️ تەڵەی وزاری: لەسەر مرۆڤ جێبەجێ ناکرێت چونکە نایاسایی و ناڕەوشتییە!' },
          { n: 4, title: 'بنەمای ٤: دووبارە جیاکردنەوە و بەراوردکردن', desc: 'هۆکاری نەخۆشی لە گیانەوەری دووەم بەدەستدەهێنرێت و لە تاقیگەدا دەچێنرێتەوە ← پێویستە هەمان بەکتریای چیلکەیی بێت کە لە گیانەوەری یەکەم جیاکرابووەوە.' }
        ];

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m3bT1">🔬 ٤ بنەماکەی کۆخ</button>
              <button class="btn btn-sm" id="m3bT2">🔥 هەوکردن و هیستامین (شێوە ٣-٣)</button>
              <button class="btn btn-sm" id="m3bT3">📈 چەماوەی دژەتەنی سەرەتایی vs دووەمی (شێوە ٣-٨)</button>
            </div>

            <!-- TAB 1: KOCH -->
            <div id="m3bP1">
              <svg id="m3bKochSvg" viewBox="0 0 800 295" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m3bKNext">⏭️ بنەمای دواتر</button>
                ${[1, 2, 3, 4].map(n => `<button class="btn btn-sm m3b-kb" data-n="${n}">بنەمای ${n}</button>`).join('')}
              </div>
              <div class="motion-narration" id="m3bKNarr"></div>
            </div>

            <!-- TAB 2: INFLAMMATION -->
            <div id="m3bP2" style="display:none">
              <svg id="m3bInfSvg" viewBox="0 0 800 305" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-sm" id="m3bIceBtn">🧊 تاقیکردنەوەی دانانی بەفر لەسەر برین</button>
                <span style="font-size:.82rem;color:#cbd5e1">نیشانەکان: <strong style="color:#fca5a5">سوورهەڵگەڕان • هەڵئاوسان • گەرمبوون • ئازار</strong></span>
              </div>
              <div class="motion-narration" id="m3bInfNarr"></div>
            </div>

            <!-- TAB 3: ANTIBODY CURVE -->
            <div id="m3bP3" style="display:none">
              <svg id="m3bCurSvg" viewBox="0 0 800 310" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m3bCPlay">⏸️ وەستاندن</button>
                <label style="display:flex;align-items:center;gap:6px;font-size:.82rem;color:#cbd5e1">
                  ڕۆژ:
                  <input type="range" id="m3bCDay" min="0" max="60" value="0" style="width:155px"/>
                  <span id="m3bCDayLbl" style="color:#fbbf24;font-weight:800;min-width:58px">ڕۆژی ٠</span>
                </label>
                <button class="btn btn-sm" id="m3bAgBBtn">🧪 زیادکردنی دژەپەیداکەری جیاواز B (تەڵەی تایبەتی!)</button>
              </div>
              <div class="motion-narration" id="m3bCNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m3bP1').style.display = tab === 'koch' ? '' : 'none';
          el.querySelector('#m3bP2').style.display = tab === 'inflam' ? '' : 'none';
          el.querySelector('#m3bP3').style.display = tab === 'curve' ? '' : 'none';
          el.querySelector('#m3bT1').classList.toggle('btn-primary', tab === 'koch');
          el.querySelector('#m3bT2').classList.toggle('btn-primary', tab === 'inflam');
          el.querySelector('#m3bT3').classList.toggle('btn-primary', tab === 'curve');
        }

        function drawKoch() {
          const st = kochSteps[kochStep - 1];
          const op = (n) => kochStep >= n ? 1 : 0.24;
          const bd = (n) => kochStep === n ? '#fbbf24' : '#334155';

          el.querySelector('#m3bKochSvg').innerHTML = `
            <text x="400" y="25" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">بەدەستهاتەکانی ڕۆبەرت کۆخ (١٨٧٠کان — نەخۆشیی ئەنسراکس)</text>

            <!-- Step 1 Card -->
            <g opacity="${op(1)}">
              <rect x="20" y="48" width="174" height="222" rx="14" fill="#111c33" stroke="${bd(1)}" stroke-width="2.5"/>
              ${pill(107, 72, 130, 24, '١. پشکنینی خوێن', '#7f1d1d', '#ef4444', '#fecaca', 11)}
              <circle cx="107" cy="134" r="36" fill="#450a0a" stroke="#f87171" stroke-width="2"/>
              <rect x="88" y="124" width="16" height="5" rx="2.5" fill="#fbbf24" transform="rotate(-18 96 126)"/>
              <rect x="108" y="136" width="16" height="5" rx="2.5" fill="#fbbf24" transform="rotate(22 116 138)"/>
              <rect x="94" y="144" width="16" height="5" rx="2.5" fill="#fbbf24" transform="rotate(8 102 146)"/>
              <text x="107" y="194" text-anchor="middle" fill="#fca5a5" font-size="11.5" font-weight="800">مانگای تووشبوو 🐄</text>
              <text x="107" y="214" text-anchor="middle" fill="#e2e8f0" font-size="10.5">بەکتریای چیلکەیی هەیە</text>
              <text x="107" y="236" text-anchor="middle" fill="#4ade80" font-size="10.5">مانگای ساغ: نییەتی ✓</text>
            </g>

            <!-- Arrow 1->2 -->
            <path d="M196,158 L214,158" stroke="#fbbf24" stroke-width="3" opacity="${op(2)}"/>

            <!-- Step 2 Card -->
            <g opacity="${op(2)}">
              <rect x="216" y="48" width="174" height="222" rx="14" fill="#111c33" stroke="${bd(2)}" stroke-width="2.5"/>
              ${pill(303, 72, 146, 24, '٢. جیاکردنەوە و چاندن', '#0c4a6e', '#38bdf8', '#e0f2fe', 11)}
              <ellipse cx="303" cy="136" rx="44" ry="26" fill="#082f49" stroke="#38bdf8" stroke-width="2.5"/>
              <rect x="282" y="128" width="14" height="4.5" rx="2" fill="#34d399"/>
              <rect x="302" y="134" width="14" height="4.5" rx="2" fill="#34d399"/>
              <rect x="290" y="142" width="14" height="4.5" rx="2" fill="#34d399"/>
              <text x="303" y="194" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="800">دەفری چاندنی پەتی 🧫</text>
              <text x="303" y="214" text-anchor="middle" fill="#e2e8f0" font-size="10.5">دڵنیابوون کە تەنها</text>
              <text x="303" y="234" text-anchor="middle" fill="#fde047" font-size="10.5" font-weight="800">یەک جۆر بەکتریایە!</text>
            </g>

            <!-- Arrow 2->3 -->
            <path d="M392,158 L410,158" stroke="#fbbf24" stroke-width="3" opacity="${op(3)}"/>

            <!-- Step 3 Card -->
            <g opacity="${op(3)}">
              <rect x="412" y="48" width="174" height="222" rx="14" fill="#111c33" stroke="${bd(3)}" stroke-width="2.5"/>
              ${pill(499, 72, 144, 24, '٣. کوتانی گیانەوەری ساغ', '#7c2d12', '#f97316', '#ffedd5', 11)}
              <rect x="464" y="122" width="52" height="14" rx="4" fill="#334155" stroke="#94a3b8"/>
              <rect x="470" y="125" width="28" height="8" rx="2" fill="#34d399"/>
              <line x1="516" y1="129" x2="538" y2="129" stroke="#e2e8f0" stroke-width="2.5"/>
              <text x="499" y="176" text-anchor="middle" fill="#fdba74" font-size="11.5" font-weight="800">💉 کوتانی مانگای ساغ</text>
              <text x="499" y="198" text-anchor="middle" fill="#fca5a5" font-size="11" font-weight="800">← تووشی ئەنسراکس بوو!</text>
              <text x="499" y="232" text-anchor="middle" fill="#fde047" font-size="10">لەسەر مرۆڤ ناکرێت!</text>
            </g>

            <!-- Arrow 3->4 -->
            <path d="M588,158 L606,158" stroke="#fbbf24" stroke-width="3" opacity="${op(4)}"/>

            <!-- Step 4 Card -->
            <g opacity="${op(4)}">
              <rect x="608" y="48" width="174" height="222" rx="14" fill="#111c33" stroke="${bd(4)}" stroke-width="2.5"/>
              ${pill(695, 72, 148, 24, '٤. دووبارە جیاکردنەوە', '#065f46', '#10b981', '#d1fae5', 11)}
              <ellipse cx="695" cy="136" rx="44" ry="26" fill="#064e3b" stroke="#34d399" stroke-width="2.5"/>
              <rect x="676" y="128" width="14" height="4.5" rx="2" fill="#fbbf24"/>
              <rect x="696" y="135" width="14" height="4.5" rx="2" fill="#fbbf24"/>
              <rect x="684" y="143" width="14" height="4.5" rx="2" fill="#fbbf24"/>
              <text x="695" y="194" text-anchor="middle" fill="#6ee7b7" font-size="11.5" font-weight="800">هەمان بەکتریا دۆزرایەوە ✅</text>
              <text x="695" y="216" text-anchor="middle" fill="#e2e8f0" font-size="10.5">هاوشێوەی بنەمای ٢</text>
              <text x="695" y="236" text-anchor="middle" fill="#34d399" font-size="10.5" font-weight="800">هۆکاری نەخۆشی سەلمێنرا!</text>
            </g>
          `;
          el.querySelector('#m3bKNarr').innerHTML = `<strong>${st.title}:</strong> ${st.desc}`;
          el.querySelectorAll('.m3b-kb').forEach(b => b.classList.toggle('btn-primary', Number(b.dataset.n) === kochStep));
        }

        function drawInflam() {
          const t = (inflamTick * 0.015) % 1;
          const capH = iceApplied ? 34 : 58; // vasodilation vs vasoconstriction!
          const capTop = 216 - capH / 2;

          // Animated histamine dots rising from damaged tissue/mast cells
          let histDots = '';
          if (!iceApplied) {
            for (let i = 0; i < 8; i++) {
              const p = (t + i / 8) % 1;
              const hx = 355 + Math.sin(i * 1.9) * 58;
              const hy = 132 + p * 60;
              histDots += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="4" fill="#fbbf24" opacity="${(1 - p * 0.5).toFixed(2)}"/>`;
            }
          }

          // Phagocytes squeezing through capillary wall toward wound
          const wbcCount = iceApplied ? 1 : 4;
          let wbcs = '';
          for (let i = 0; i < wbcCount; i++) {
            const p = (t + i * 0.25) % 1;
            const wx = 330 + i * 38;
            const wy = 214 - p * 86;
            wbcs += `<g transform="translate(${wx},${wy.toFixed(1)})">
              <circle cx="0" cy="0" r="13" fill="#38bdf8" stroke="#e0f2fe" stroke-width="2" opacity="0.92"/>
              <circle cx="-3" cy="-2" r="4" fill="#1e3a8a"/>
              <circle cx="4" cy="2" r="3.5" fill="#1e3a8a"/>
            </g>`;
          }

          // RBCs rushing through dilated capillary
          let rbcs = '';
          for (let i = 0; i < 7; i++) {
            const rx = 50 + ((t * (iceApplied ? 220 : 520) + i * 105) % 700);
            rbcs += `<ellipse cx="${rx.toFixed(1)}" cy="${216 + (i % 2 === 0 ? -7 : 8)}" rx="11" ry="6" fill="#dc2626" opacity="0.85"/>`;
          }

          el.querySelector('#m3bInfSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="${iceApplied ? '#7dd3fc' : '#fca5a5'}" font-size="14" font-weight="900">
              ${iceApplied ? '🧊 دانانی بەفر: لوولەخوێن گرژدەبێت ← وروژمی خوێن و هەڵلوشێنەرەکان کەم دەکەن' : '🔥 وەڵامدانەوەی هەوکردن (بەرگری گشتی): هیستامین ← فراوانبوونی موولوولە ← هەڵلوشێنەرەکان'}
            </text>

            <!-- Skin Epidermis with wound breach -->
            <path d="M24,62 L355,62 L370,98 L430,98 L445,62 L776,62 L776,102 L24,102 Z" fill="#92400e" stroke="#f59e0b" stroke-width="2"/>
            <!-- Splinter / Thorn entering wound -->
            <polygon points="384,34 416,34 404,116 396,116" fill="#a16207" stroke="#fde047" stroke-width="1.5"/>
            <!-- Entering Bacteria -->
            <g fill="#22c55e" stroke="#bbf7d0">
              <rect x="372" y="106" width="12" height="5" rx="2.5" transform="rotate(20 378 108)"/>
              <rect x="410" y="112" width="12" height="5" rx="2.5" transform="rotate(-15 416 114)"/>
              <rect x="392" y="122" width="12" height="5" rx="2.5"/>
            </g>

            <!-- Tissue space (reddish swelling when inflamed) -->
            <rect x="24" y="102" width="752" height="86" fill="${iceApplied ? '#0f172a' : 'rgba(220,38,38,0.16)'}"/>
            <!-- Mast / Damaged cells releasing Histamine -->
            <circle cx="318" cy="126" r="14" fill="#7c2d12" stroke="#fbbf24" stroke-width="2"/>
            <text x="318" y="130" text-anchor="middle" fill="#fde047" font-size="9" font-weight="900">H</text>
            <circle cx="482" cy="126" r="14" fill="#7c2d12" stroke="#fbbf24" stroke-width="2"/>
            <text x="482" y="130" text-anchor="middle" fill="#fde047" font-size="9" font-weight="900">H</text>
            ${histDots}

            <!-- Blood Capillary (dilates & becomes permeable) -->
            <rect x="24" y="${capTop}" width="752" height="${capH}" rx="12" fill="#450a0a" stroke="#ef4444" stroke-width="2.5" stroke-dasharray="${iceApplied ? 'none' : '18,6'}"/>
            ${rbcs}
            ${wbcs}

            <!-- Clear Non-Clipping Pills -->
            ${pill(145, 82, 180, 26, 'پێست (هێڵی یەکەمی بەرگری)', '#451a03', '#f59e0b', '#fef3c7', 11)}
            ${pill(152, 146, 210, 28, 'هیستامین: زیادکردنی وروژمی خوێن', '#713f12', '#fbbf24', '#fef08a', 11)}
            ${pill(646, 146, 224, 28, 'هەڵلوشێنەرە خانەکان (قووتدانی بەکتریا)', '#0c4a6e', '#38bdf8', '#e0f2fe', 11)}
            ${pill(400, 278, 390, 28, iceApplied ? 'موولوولەی خوێن گرژە (تەسک) — هەوکردن لاواز بووە' : 'موولوولەی خوێن فراوان و پیاڕۆترە (شلە + خڕۆکە سپییەکان دەردەچن)', '#1e293b', iceApplied ? '#38bdf8' : '#ef4444', '#fff', 11.5)}
          `;

          el.querySelector('#m3bInfNarr').innerHTML = iceApplied
            ? '🧊 <strong>پرسیاری کتێبی ڕاهێنان:</strong> دانانی بەفر لەسەر برین لوولەکانی خوێن گرژ دەکات ← وروژمی خوێن و گەیشتنی خڕۆکە سپییەکان کەم دەکات ← وەڵامدانەوەی هەوکردن لاواز دەکات.'
            : '🔥 <strong>هەنگاوەکانی وەڵامدانەوەی هەوکردن (شێوە ٣-٣):</strong> تێکشکانی خانەکان ← دەردانی <strong>هیستامین</strong> ← زیادبوونی وروژمی خوێن و پیاڕۆبوونی موولوولەکان (سوورهەڵگەڕان، هەڵئاوسان، گەرمی، ئازار) ← هەڵلوشێنەرە خانەکان (هاوتاکان + هەڵلوشێنەری گەورە) بەکتریاکان قووت دەدەن و پەڕەکانی خوێن برینەکە دادەخەن!';
        }

        function drawCurve() {
          // Antibody concentration curves for Antigen A (day 0 & day 28) and optional Antigen B (day 28)
          const abA = (d) => {
            // Primary after day 0 (lag ~5 days, peaks ~day 14 at 32)
            const p1 = d > 4 ? 32 * Math.exp(-Math.pow((d - 14) / 6.5, 2)) + (d > 14 ? 7 * Math.exp(-(d - 14) / 28) : 0) : 0;
            // Secondary after day 28 (fast lag ~1.5 days, huge peak ~day 36 at 96)
            const p2 = d > 29 ? 94 * Math.exp(-Math.pow((d - 37) / 8, 2)) + (d > 37 ? 24 * Math.exp(-(d - 37) / 40) : 0) : 0;
            return Math.min(98, p1 + p2);
          };
          const abB = (d) => (d > 32 ? 30 * Math.exp(-Math.pow((d - 42) / 6.5, 2)) : 0);

          const xOf = (d) => 70 + (d / 60) * 690;
          const yOf = (v) => 256 - (v / 100) * 195;

          let pathA = '';
          let pathB = '';
          for (let d = 0; d <= 60; d += 0.5) {
            pathA += (d === 0 ? 'M' : 'L') + xOf(d).toFixed(1) + ',' + yOf(abA(d)).toFixed(1) + ' ';
            if (secondAntigenB) {
              pathB += (d === 0 ? 'M' : 'L') + xOf(d).toFixed(1) + ',' + yOf(abB(d)).toFixed(1) + ' ';
            }
          }

          const curX = xOf(curveDay);
          const curY = yOf(abA(curveDay));

          el.querySelector('#m3bCurSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">وەڵامدانەوەی بەرگریی سەرەتایی vs دووەمی (خەستی دژەتەن بەپێی کات)</text>

            <!-- Axes -->
            <rect x="70" y="48" width="690" height="208" rx="8" fill="#060d19" stroke="#1e293b"/>
            <line x1="70" y1="256" x2="760" y2="256" stroke="#64748b" stroke-width="2"/>
            <line x1="70" y1="48" x2="70" y2="256" stroke="#64748b" stroke-width="2"/>
            <text x="34" y="155" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="800" transform="rotate(-90 34 155)">خەستی دژەتەن لە خوێندا</text>
            <text x="415" y="294" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="800">کات (بە ڕۆژ: ٠ تا ٦٠ ڕۆژ)</text>

            <!-- Exposure markers -->
            <line x1="${xOf(0)}" y1="48" x2="${xOf(0)}" y2="256" stroke="#38bdf8" stroke-dasharray="4,4"/>
            ${pill(145, 272, 148, 22, '💉 بەرکەوتنی ١ (دژەپەیداکەر A)', '#0c4a6e', '#38bdf8', '#e0f2fe', 10)}
            <line x1="${xOf(28)}" y1="48" x2="${xOf(28)}" y2="256" stroke="#f43f5e" stroke-dasharray="5,3" stroke-width="2"/>
            ${pill(xOf(28) + 2, 272, 185, 22, secondAntigenB ? '🦠 بەرکەوتنی ٢ (A + جیاواز B)' : '🦠 بەرکەوتنی ٢ (هەمان A)', '#881337', '#f43f5e', '#ffe4e6', 10)}

            <!-- Curves -->
            <path d="${pathA}" fill="none" stroke="#34d399" stroke-width="3.5"/>
            ${secondAntigenB ? `<path d="${pathB}" fill="none" stroke="#f59e0b" stroke-width="3" stroke-dasharray="7,4"/>` : ''}

            <!-- Peak Labels -->
            ${pill(xOf(14), 160, 148, 26, 'سەرەتایی (هێواش و کەم)', '#0f172a', '#38bdf8', '#7dd3fc', 10.5)}
            ${pill(xOf(46), 78, 198, 28, 'دووەمی (زۆر خێرا و بەهێز!)', '#064e3b', '#34d399', '#6ee7b7', 11)}
            ${secondAntigenB ? pill(xOf(47), 164, 178, 24, 'سەرەتایی بۆ B (نوێیە!)', '#78350f', '#f59e0b', '#fde68a', 10.5) : ''}

            <!-- Live Scrubber -->
            <line x1="${curX.toFixed(1)}" y1="48" x2="${curX.toFixed(1)}" y2="256" stroke="#ffffff" stroke-width="2" stroke-dasharray="4,3"/>
            <circle cx="${curX.toFixed(1)}" cy="${curY.toFixed(1)}" r="6" fill="#fbbf24" stroke="#fff" stroke-width="2"/>
          `;

          el.querySelector('#m3bCDay').value = Math.round(curveDay);
          el.querySelector('#m3bCDayLbl').textContent = `ڕۆژی ${Math.round(curveDay)}`;
          el.querySelector('#m3bCNarr').innerHTML = curveDay < 28
            ? '🔵 <strong>وەڵامدانەوەی بەرگریی سەرەتایی (ڕۆژانی ٠–٢٨):</strong> لەش بۆ یەکەم جار ڕووبەڕووی دژەپەیداکەر A (یان کوتاو) دەبێتەوە ← وەڵامدانەوە هێواشتر و خەستی دژەتەن کەمترە، بەڵام <u>بیرخەرەوە خانەکان لێرەدا دروست دەبن</u> (لە یەکەم جاردا وەڵام نادەنەوە!).'
            : secondAntigenB
              ? '🟡 <strong>تەڵەی تایبەتیی بەرگری (هەڵامەت و ئەنفلۆنزا):</strong> بیرخەرەوە خانەکانی A خێرا وەڵامی دووەمی بۆ A دەدەنەوە (هێڵی سەوز)، بەڵام بۆ دژەپەیداکەری نوێی <strong>B</strong> وەک جاری یەکەمە و تەنها وەڵامدانەوەی سەرەتایی هێواش دروست دەبێت (هێڵی زەرد)!'
              : '🟢 <strong>وەڵامدانەوەی بەرگریی دووەمی (دوای ڕۆژی ٢٨):</strong> <u>بیرخەرەوە خانەکان</u> دژەپەیداکەر A خێرا دەناسنەوە و دابەش دەبن ← پلازمە خانەکان بە تێکڕای <strong>30,000 دژەتەن/چرکە</strong> دژەتەن دەردەدەن ← هۆکاری نەخۆشی پێش دەرکەوتنی نیشانەکان لەناودەچێت!';
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          if (tab === 'inflam') {
            inflamTick++;
            drawInflam();
          } else if (tab === 'curve' && curvePlaying) {
            curveDay = (curveDay + 0.16) % 60;
            drawCurve();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m3bT1').onclick = () => { tab = 'koch'; syncTabs(); drawKoch(); };
        el.querySelector('#m3bT2').onclick = () => { tab = 'inflam'; syncTabs(); drawInflam(); };
        el.querySelector('#m3bT3').onclick = () => { tab = 'curve'; syncTabs(); drawCurve(); };
        el.querySelector('#m3bKNext').onclick = () => { kochStep = kochStep >= 4 ? 1 : kochStep + 1; drawKoch(); };
        el.querySelectorAll('.m3b-kb').forEach(b => b.onclick = () => { kochStep = Number(b.dataset.n); drawKoch(); });
        el.querySelector('#m3bIceBtn').onclick = (e) => {
          iceApplied = !iceApplied;
          e.target.classList.toggle('btn-warn', iceApplied);
          e.target.textContent = iceApplied ? '🔥 لابردنی بەفر (هەوکردنی ئاسایی)' : '🧊 تاقیکردنەوەی دانانی بەفر لەسەر برین';
          drawInflam();
        };
        el.querySelector('#m3bCPlay').onclick = (e) => {
          curvePlaying = !curvePlaying;
          e.target.textContent = curvePlaying ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m3bCDay').oninput = (e) => {
          curvePlaying = false;
          el.querySelector('#m3bCPlay').textContent = '▶️ کارپێکردن';
          curveDay = Number(e.target.value);
          drawCurve();
        };
        el.querySelector('#m3bAgBBtn').onclick = (e) => {
          secondAntigenB = !secondAntigenB;
          e.target.classList.toggle('btn-warn', secondAntigenB);
          drawCurve();
        };

        syncTabs();
        drawKoch();
        drawInflam();
        drawCurve();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 4B (CH 4): KNEE-JERK REFLEX ARC + EAR COCHLEA & EYE RETINA LAB
    // =========================================================================
    {
      id: 'motion-4b',
      chapter: 4,
      icon: '🦵',
      title: 'پەرچەکرداری ئەژنۆ و هەستەوەرەکانی چاو و گوێ',
      subtitle: 'Spinal Knee-Jerk Reflex Arc + Cochlea Hair-Cell Sound Lab & Retina Rods/Cones Simulator',
      mount: function (el) {
        let tab = 'reflex'; // 'reflex' | 'ear' | 'eye'
        let reflexT = 0; // 0..1 animation progress
        let reflexRunning = true;
        let hamstringBroken = false;
        let soundAmp = 65; // 15..100
        let soundPhase = 0;
        let lightLevel = 75; // 0 (dark) .. 100 (bright)
        let colorChoice = 'rgb'; // 'rgb' | 'red' | 'green' | 'blue'
        let colorBlind = false;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m4bT1">🦵 پەرچەکرداری ئەژنۆ (شێوە ٤-٩)</button>
              <button class="btn btn-sm" id="m4bT2">👂 گوێ و لوولپێچ (مووە خانەکان — شێوە ٤-١٠)</button>
              <button class="btn btn-sm" id="m4bT3">👁️ چاو و تۆڕە (چیلکەیی و قوچەکی — شێوە ٤-١١)</button>
            </div>

            <!-- TAB 1: KNEE-JERK REFLEX -->
            <div id="m4bP1">
              <svg id="m4bRefSvg" viewBox="0 0 800 320" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m4bStrike">🔨 لێدانی چەکوش لە ژێی کڵاوە</button>
                <button class="btn btn-sm" id="m4bRefPlay">⏸️ وەستاندن</button>
                <button class="btn btn-sm" id="m4bBreakBtn">⚠️ تەڵەی کتێب: تێکچوونی دەمارەخانەی ماسولکەی ناوەوەی ڕان</button>
              </div>
              <div class="motion-narration" id="m4bRefNarr"></div>
            </div>

            <!-- TAB 2: EAR / COCHLEA -->
            <div id="m4bP2" style="display:none">
              <svg id="m4bEarSvg" viewBox="0 0 800 315" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  هێزی شەپۆلی دەنگ:
                  <input type="range" id="m4bAmp" min="15" max="100" value="65" style="width:170px"/>
                  <span id="m4bAmpLbl" style="color:#38bdf8;font-weight:800">65%</span>
                </label>
                <span style="font-size:.82rem;color:#fbbf24">ئێسکۆڵەکان (دەرەوە ← ناوەوە): چەکوش ← دەزگا ← ئاوزەنگ</span>
              </div>
              <div class="motion-narration" id="m4bEarNarr"></div>
            </div>

            <!-- TAB 3: EYE / RETINA -->
            <div id="m4bP3" style="display:none">
              <svg id="m4bEyeSvg" viewBox="0 0 800 315" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  ڕادەی ڕۆشنایی:
                  <input type="range" id="m4bLight" min="5" max="100" value="75" style="width:165px"/>
                  <span id="m4bLightLbl" style="color:#fde047;font-weight:800">درەوشاوە (75%)</span>
                </label>
                <select id="m4bColSel" style="padding:6px 10px;border-radius:8px;background:#1e293b;border:1px solid #475569;color:#f8fafc;font-weight:700;font-size:.82rem">
                  <option value="rgb">ڕۆشنایی سپی (هەموو ڕەنگەکان)</option>
                  <option value="red">ڕەنگی سوور</option>
                  <option value="green">ڕەنگی سەوز</option>
                  <option value="blue">ڕەنگی شین</option>
                </select>
                <button class="btn btn-sm" id="m4bCbBtn">🎨 تاقیکردنەوەی ڕەنگ کوێری (تێکچوونی قوچەکی)</button>
              </div>
              <div class="motion-narration" id="m4bEyeNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m4bP1').style.display = tab === 'reflex' ? '' : 'none';
          el.querySelector('#m4bP2').style.display = tab === 'ear' ? '' : 'none';
          el.querySelector('#m4bP3').style.display = tab === 'eye' ? '' : 'none';
          el.querySelector('#m4bT1').classList.toggle('btn-primary', tab === 'reflex');
          el.querySelector('#m4bT2').classList.toggle('btn-primary', tab === 'ear');
          el.querySelector('#m4bT3').classList.toggle('btn-primary', tab === 'eye');
        }

        function drawReflex() {
          // 0..0.15 hammer strike, 0.15..0.5 sensory impulse to dorsal root, 0.5..0.82 motor back via ventral root, 0.82..1.0 leg kick
          const hammerRot = reflexT < 0.12 ? -35 + (reflexT / 0.12) * 35 : -35 * Math.min(1, (reflexT - 0.12) / 0.2);
          const sensFrac = Math.max(0, Math.min(1, (reflexT - 0.12) / 0.38));
          const motFrac = Math.max(0, Math.min(1, (reflexT - 0.5) / 0.34));
          const kickFrac = hamstringBroken ? 0 : (reflexT > 0.72 ? Math.sin(Math.min(1, (reflexT - 0.72) / 0.28) * Math.PI) : 0);
          const legAngle = kickFrac * 36; // kicks forward (to the right)

          // Sensory spark coords (from knee quad x=240,y=145 -> spinal dorsal root x=560,y=118)
          const sx = 240 + sensFrac * 320;
          const sy = 148 - Math.sin(sensFrac * Math.PI) * 58 - sensFrac * 30;
          // Motor spark to Quad (from ventral root x=560,y=188 -> quad x=240,y=158)
          const mx = 560 - motFrac * 320;
          const my = 188 + Math.sin(motFrac * Math.PI) * 28 - motFrac * 30;

          el.querySelector('#m4bRefSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">پەرچەکرداری ئەژنۆ — درکە پەرچەکردار (بەبێ بەشداریکردنی دەماخ!)</text>

            <!-- Thigh & Muscles (Left Side) -->
            <rect x="65" y="136" width="190" height="58" rx="22" fill="#1e293b" stroke="#475569" stroke-width="2"/>
            <!-- Quadriceps (Top of thigh - Contracts) -->
            <ellipse cx="165" cy="146" rx="76" ry="${(13 + kickFrac * 7).toFixed(1)}" fill="${kickFrac > 0.2 ? '#ef4444' : '#991b1b'}" stroke="#fca5a5" stroke-width="2"/>
            <!-- Hamstring (Bottom of thigh - Relaxes unless broken!) -->
            <ellipse cx="165" cy="186" rx="72" ry="${(hamstringBroken && motFrac > 0.5 ? 18 : 11).toFixed(1)}" fill="${hamstringBroken && motFrac > 0.5 ? '#ef4444' : '#1d4ed8'}" stroke="#93c5fd" stroke-width="2"/>

            <!-- Lower Leg rotating at Knee (250, 165) -->
            <g transform="translate(250,165) rotate(${-legAngle.toFixed(1)})">
              <rect x="-14" y="0" width="28" height="118" rx="12" fill="#fde68a" stroke="#d97706" stroke-width="2"/>
              <ellipse cx="8" cy="118" rx="24" ry="11" fill="#fbbf24" stroke="#b45309" stroke-width="2"/>
              <circle cx="0" cy="0" r="14" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/>
              <line x1="12" y1="6" x2="12" y2="26" stroke="#fff" stroke-width="4"/>
            </g>

            <!-- Reflex Hammer -->
            <g transform="translate(310,160) rotate(${hammerRot.toFixed(1)})">
              <line x1="0" y1="0" x2="-34" y2="24" stroke="#94a3b8" stroke-width="5" stroke-linecap="round"/>
              <polygon points="-44,18 -26,34 -46,38" fill="#f43f5e" stroke="#fda4af" stroke-width="1.5"/>
            </g>

            <!-- Spinal Cord Cross Section (Right Side, cx=640, cy=155) -->
            <g transform="translate(640,155)">
              <ellipse cx="0" cy="0" rx="88" ry="66" fill="#e2e8f0" stroke="#94a3b8" stroke-width="3"/>
              <!-- Butterfly Gray Matter -->
              <path d="M-42,-34 Q-16,-14 0,-12 Q16,-14 42,-34 Q34,0 44,34 Q18,16 0,14 Q-18,16 -44,34 Q-34,0 -42,-34 Z" fill="#64748b" stroke="#334155" stroke-width="2"/>
              <text x="0" y="-44" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="900">ماددەی سپی (دەرەوە)</text>
              <text x="0" y="5" text-anchor="middle" fill="#f8fafc" font-size="10" font-weight="900">ماددەی خۆڵەمێشی</text>
              <!-- Inhibitory interneuron dot -->
              <circle cx="-22" cy="16" r="8" fill="${hamstringBroken ? '#ef4444' : '#a855f7'}" stroke="#fff" stroke-width="1.5"/>
            </g>

            <!-- Sensory Pathway (Blue, enters Dorsal Root) -->
            <path d="M240,148 Q400,72 588,128" fill="none" stroke="#38bdf8" stroke-width="3.2"/>
            <!-- Dorsal root ganglion bump -->
            <circle cx="515" cy="105" r="9" fill="#0284c7" stroke="#e0f2fe" stroke-width="2"/>

            <!-- Motor Pathway 1: Excitatory to Quad (Green/Red, exits Ventral Root) -->
            <path d="M598,176 Q415,212 240,154" fill="none" stroke="#34d399" stroke-width="3.2"/>
            <!-- Motor Pathway 2: Inhibited to Hamstring (Purple dashed) -->
            <path d="M612,184 Q420,256 232,190" fill="none" stroke="${hamstringBroken ? '#ef4444' : '#c084fc'}" stroke-width="2.5" stroke-dasharray="${hamstringBroken ? 'none' : '6,4'}"/>

            <!-- Animated Impulse Sparks -->
            ${sensFrac > 0 && sensFrac < 1 ? `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="7.5" fill="#fde047" stroke="#fff" stroke-width="2"/>` : ''}
            ${motFrac > 0 && motFrac < 1 ? `<circle cx="${mx.toFixed(1)}" cy="${my.toFixed(1)}" r="7.5" fill="#4ade80" stroke="#fff" stroke-width="2"/>` : ''}

            <!-- Non-Clipping Labels -->
            ${pill(148, 86, 196, 26, 'ماسولکەی چوارسەری ڕان (گرژدەبێت)', '#7f1d1d', '#ef4444', '#fecaca', 10.5)}
            ${pill(126, 250, 210, 26, hamstringBroken ? '⚠️ ناوەوەی ڕان: خاونابێتەوە!' : 'ماسولکەی ناوەوەی ڕان (خاودەبێتەوە)', '#1e1b4b', hamstringBroken ? '#ef4444' : '#818cf8', '#e0e7ff', 10.5)}
            ${pill(450, 64, 175, 26, 'هەستە دەمارەخانە ← پشتە ڕەگ', '#0c4a6e', '#38bdf8', '#e0f2fe', 10.5)}
            ${pill(460, 248, 185, 26, 'جووڵە دەمارەخانە ← سکە ڕەگ', '#064e3b', '#34d399', '#d1fae5', 10.5)}
            ${pill(646, 258, 252, 28, 'نێوانە دەمارەخانەی وەستێنەر (ماددەی خۆڵەمێشی)', '#3b0764', '#c084fc', '#f5d0fe', 10)}
            ${pill(640, 62, 165, 24, 'درکەپەتک (بێ دەماخ!)', '#1e293b', '#fbbf24', '#fde047', 11)}
          `;

          el.querySelector('#m4bRefNarr').innerHTML = hamstringBroken
            ? '⚠️ <strong>تەڵەی پێداچوونەوەی کەرتی ٤-٢ (پ٦):</strong> ئەگەر نێوانە دەمارەخانەی وەستێنەر یان دەمارەخانەکانی ماسولکەی ناوەوەی ڕان تێکبچن، <u>پەرچەکرداری ئەژنۆ ڕوونادات</u> چونکە هەردوو ماسولکەی دژبەیەک بەیەکەوە گرژ دەبن!'
            : '⚡ <strong>درکە پەرچەکردار (شێوە ٤-٩):</strong> هەستە دەمارەخانە ڕاگەیاندن بە <strong>پشتە ڕەگدا</strong> دەباتە ماددەی خۆڵەمێشیی درکەپەتک ← (١) ڕاستەوخۆ بە <strong>سکە ڕەگدا</strong> ماسولکەی چوارسەری ڕان گرژ دەکات، (٢) بە <strong>نێوانە دەمارەخانەی وەستێنەر</strong> ماسولکەی ناوەوەی ڕان خاو دەکاتەوە ← لاق بەرەو پێشەوە دەجووڵێت بێ بەشداری دەماخ!';
        }

        function drawEar() {
          const vib = Math.sin(soundPhase * 4) * (soundAmp / 100) * 8;
          const hairBend = Math.sin(soundPhase * 4) * (soundAmp / 100) * 14;
          // Sound wave path
          let wPath = '';
          for (let x = 24; x <= 148; x += 4) {
            const y = 148 + Math.sin((x - soundPhase * 32) * 0.14) * (soundAmp * 0.34);
            wPath += (x === 24 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
          }

          // Fluid wave inside cochlea middle canal
          let fluidPath = '';
          for (let x = 445; x <= 715; x += 6) {
            const y = 165 + Math.sin((x - soundPhase * 42) * 0.09) * (soundAmp * 0.12);
            fluidPath += (x === 445 ? 'M' : 'L') + x + ',' + y.toFixed(1) + ' ';
          }

          // Hair cells bending in Organ of Corti
          let hairs = '';
          for (let i = 0; i < 6; i++) {
            const hx = 472 + i * 42;
            hairs += `<rect x="${hx - 10}" y="172" width="20" height="32" rx="6" fill="#0d9488" stroke="#5eead4" stroke-width="1.5"/>
              <path d="M${hx - 4},172 Q${hx - 4 + hairBend},156 ${hx - 4 + hairBend * 1.2},144" fill="none" stroke="#fde047" stroke-width="2.2"/>
              <path d="M${hx + 4},172 Q${hx + 4 + hairBend},156 ${hx + 4 + hairBend * 1.2},144" fill="none" stroke="#fde047" stroke-width="2.2"/>`;
          }

          el.querySelector('#m4bEarSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">ڕێبازی بیستن: شەپۆلی دەنگ ← گوێی ناوەڕاست ← لوولپێچ و مووە خانەکان</text>

            <!-- Outer ear + Canal + Sound wave -->
            <rect x="20" y="96" width="186" height="106" rx="14" fill="#0f172a" stroke="#334155"/>
            <path d="${wPath}" fill="none" stroke="#38bdf8" stroke-width="3"/>
            <!-- Tympanic Membrane (Eardrum) -->
            <ellipse cx="${204 + vib * 0.5}" cy="149" rx="7" ry="44" fill="#f59e0b" stroke="#fef3c7" stroke-width="2"/>

            <!-- Middle Ear: 3 Ossicles (Hammer, Anvil, Stirrup) -->
            <rect x="214" y="84" width="168" height="130" rx="12" fill="#1e293b" stroke="#475569"/>
            <g transform="translate(${vib.toFixed(1)},0)">
              <path d="M222,148 L256,120 L264,132 L232,154 Z" fill="#fef3c7" stroke="#f59e0b" stroke-width="1.5"/>
              <polygon points="262,124 306,128 298,158 264,146" fill="#fde68a" stroke="#d97706" stroke-width="1.5"/>
              <path d="M306,142 L348,130 L348,162 L306,150 Z" fill="none" stroke="#fef3c7" stroke-width="5" stroke-linejoin="round"/>
            </g>
            <!-- Oval window -->
            <ellipse cx="384" cy="148" rx="6" ry="26" fill="#34d399" stroke="#d1fae5" stroke-width="2"/>
            <!-- Eustachian tube going down -->
            <path d="M286,214 L250,264 L274,264 L310,214 Z" fill="#334155" stroke="#64748b"/>

            <!-- Inner Ear: Unrolled Cochlea 3 fluid canals & Organ of Corti -->
            <rect x="404" y="64" width="372" height="184" rx="16" fill="#082f49" stroke="#38bdf8" stroke-width="2.5"/>
            <line x1="408" y1="116" x2="772" y2="116" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="5,3"/>
            <line x1="408" y1="204" x2="772" y2="204" stroke="#34d399" stroke-width="2.5"/>
            <!-- Covering tectorial membrane above hair cells -->
            <rect x="448" y="132" width="268" height="14" rx="7" fill="#c084fc" opacity="0.72"/>
            <path d="${fluidPath}" fill="none" stroke="#7dd3fc" stroke-width="2.5" opacity="0.8"/>
            ${hairs}

            <!-- Clear Pill Callouts -->
            ${pill(104, 62, 152, 24, 'شەپۆلی دەنگ + بیستنە جۆگە', '#0c4a6e', '#38bdf8', '#e0f2fe', 10.5)}
            ${pill(296, 62, 178, 24, 'چەکوش ← دەزگا ← ئاوزەنگ', '#78350f', '#f59e0b', '#fef3c7', 10.5)}
            ${pill(590, 88, 286, 26, 'لوولپێچ (٣ جۆگەی پڕ شلە) + ئەندامی کۆرتی', '#0f172a', '#38bdf8', '#7dd3fc', 10.5)}
            ${pill(590, 228, 338, 26, 'مووە خانەکان (میکانیکە وەرگر) لەسەر پەردەی خوارەوەی جۆگەی ناوەڕاست', '#064e3b', '#34d399', '#d1fae5', 10)}
            ${pill(250, 284, 290, 26, 'جۆگەی ئۆستاکی (بۆ گەروو — لە ڕێبازی بیستندا نییە!)', '#1e293b', '#94a3b8', '#cbd5e1', 10.5)}
            ${pill(604, 284, 300, 26, 'بیستنە دەمار ← ناوەڕاستە دەماخ ← لانک ← لاجانگەپل', '#3b0764', '#a855f7', '#f5d0fe', 10.5)}
          `;

          el.querySelector('#m4bAmpLbl').textContent = `${soundAmp}%`;
          el.querySelector('#m4bEarNarr').innerHTML = '👂 <strong>تەڵەکانی وزاری لە گوێدا:</strong> (١) ئەندامی کۆرتی لەسەر <u>پەردەی خوارەوەی جۆگەی ناوەڕاست</u>ی لوولپێچە! (٢) مووە خانەکان <strong>میکانیکە وەرگرن</strong> (هەم لە لوولپێچ بۆ بیستن و هەم لە سێ کەوانە جۆگە بە دەنکۆڵەی کاربۆناتی کالسیۆم بۆ هاوسەنگی!). (٣) جۆگەی ئۆستاکی لە گوێی ناوەڕاستە بۆ هاوسەنگی پەستان و لە ڕێبازی بیستندا نییە!';
        }

        function drawEye() {
          const isDim = lightLevel < 38;
          const pupilR = Math.round(30 - (lightLevel / 100) * 18); // wide in dark (29), narrow in bright (12)
          const rodAct = isDim ? Math.round(92 - lightLevel) : Math.round(Math.max(10, 42 - lightLevel * 0.35));
          const coneBase = isDim ? Math.round(lightLevel * 0.5) : Math.round(50 + lightLevel * 0.48);
          const rCone = colorBlind ? Math.round(coneBase * 0.15) : (colorChoice === 'rgb' || colorChoice === 'red' ? coneBase : 14);
          const gCone = colorChoice === 'rgb' || colorChoice === 'green' ? coneBase : 14;
          const bCone = colorChoice === 'rgb' || colorChoice === 'blue' ? coneBase : 14;
          const rayCol = colorChoice === 'red' ? '#ef4444' : colorChoice === 'green' ? '#22c55e' : colorChoice === 'blue' ? '#38bdf8' : '#fde047';

          el.querySelector('#m4bEyeSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">چاو و تۆڕە: کارکردنی ڕەنگینە، بیلبیلە، هاوێنە و خانە چیلکەیی و قوچەکییەکان</text>

            <!-- Light rays entering eye -->
            <line x1="26" y1="${158 - pupilR + 4}" x2="178" y2="${158 - pupilR + 4}" stroke="${rayCol}" stroke-width="3" opacity="${0.35 + lightLevel / 140}"/>
            <line x1="26" y1="158" x2="178" y2="158" stroke="${rayCol}" stroke-width="3" opacity="${0.35 + lightLevel / 140}"/>
            <line x1="26" y1="${158 + pupilR - 4}" x2="178" y2="${158 + pupilR - 4}" stroke="${rayCol}" stroke-width="3" opacity="${0.35 + lightLevel / 140}"/>

            <!-- Eyeball cross-section (cx=276, cy=158) -->
            <circle cx="276" cy="158" r="102" fill="#0f172a" stroke="#e2e8f0" stroke-width="4"/>
            <!-- Retina inner layer (yellow arc at back) -->
            <path d="M294,61 A98,98 0 0,1 294,255" fill="none" stroke="#f59e0b" stroke-width="6"/>
            <!-- Cornea bulge -->
            <path d="M180,108 Q148,158 180,208" fill="rgba(56,189,248,0.16)" stroke="#38bdf8" stroke-width="3"/>
            <!-- Iris upper & lower closing around pupil -->
            <rect x="180" y="106" width="10" height="${52 - pupilR}" rx="4" fill="#0ea5e9"/>
            <rect x="180" y="${158 + pupilR}" width="10" height="${52 - pupilR}" rx="4" fill="#0ea5e9"/>
            <!-- Biconvex Lens -->
            <ellipse cx="206" cy="158" rx="13" ry="38" fill="rgba(224,242,254,0.38)" stroke="#bae6fd" stroke-width="2"/>
            <!-- Refracted rays focusing onto Retina -->
            <line x1="206" y1="${158 - pupilR + 4}" x2="372" y2="158" stroke="${rayCol}" stroke-width="2.4" opacity="0.8"/>
            <line x1="206" y1="${158 + pupilR - 4}" x2="372" y2="158" stroke="${rayCol}" stroke-width="2.4" opacity="0.8"/>
            <circle cx="372" cy="158" r="6" fill="${rayCol}"/>
            <!-- Optic nerve exit -->
            <rect x="374" y="146" width="46" height="24" rx="6" fill="#fbbf24" opacity="0.85"/>

            <!-- Right Panel: Magnified Retina Photoreceptors -->
            <rect x="444" y="46" width="334" height="218" rx="14" fill="#060d19" stroke="#334155"/>
            <text x="611" y="68" text-anchor="middle" fill="#fde047" font-size="12.5" font-weight="900">قووڵترین چینی تۆڕە (ڕۆشنە وەرگرەکان)</text>

            <!-- Rods bar -->
            <rect x="464" y="88" width="22" height="54" rx="8" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/>
            <text x="630" y="106" text-anchor="middle" fill="#e2e8f0" font-size="11" font-weight="800">خانە چیلکەییەکان (ڕۆدۆپسین — ڕۆشنایی کز)</text>
            <rect x="502" y="116" width="256" height="16" rx="8" fill="#1e293b"/>
            <rect x="502" y="116" width="${Math.round(2.56 * rodAct)}" height="16" rx="8" fill="#cbd5e1"/>
            <text x="630" y="128" text-anchor="middle" fill="#0f172a" font-size="10.5" font-weight="900">${rodAct}% چالاک</text>

            <!-- 3 Cones bars -->
            <polygon points="475,164 462,218 488,218" fill="${colorBlind ? '#64748b' : '#f43f5e'}" stroke="#fff" stroke-width="1.2"/>
            <text x="630" y="168" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="800">٣ جۆر خانەی قوچەکی (بێ ڕۆدۆپسین — ڕەنگ و وردی)</text>
            <rect x="502" y="178" width="256" height="12" rx="6" fill="#1e293b"/>
            <rect x="502" y="178" width="${Math.round(2.56 * rCone)}" height="12" rx="6" fill="${colorBlind ? '#64748b' : '#ef4444'}"/>
            <rect x="502" y="198" width="256" height="12" rx="6" fill="#1e293b"/>
            <rect x="502" y="198" width="${Math.round(2.56 * gCone)}" height="12" rx="6" fill="#22c55e"/>
            <rect x="502" y="218" width="256" height="12" rx="6" fill="#1e293b"/>
            <rect x="502" y="218" width="${Math.round(2.56 * bCone)}" height="12" rx="6" fill="#38bdf8"/>
            <text x="630" y="250" text-anchor="middle" fill="${colorBlind ? '#fca5a5' : '#6ee7b7'}" font-size="11" font-weight="800">
              ${colorBlind ? '⚠️ تێکچوونی قوچەکی سوور ← ڕەنگ کوێری!' : (isDim ? '🌑 لە تاریکیدا تەنها چیلکەیی کارایە (بێ ڕەنگ)' : '☀️ لە ڕۆشنایی بەهێزدا قوچەکییەکان وێنەی ورد و ڕەنگ دەدەن')}
            </text>

            <!-- Bottom pills -->
            ${pill(145, 286, 224, 26, `بیلبیلە: ${isDim ? 'فراوان بووە (ڕەنگینە)' : 'تەسک بووەتەوە (ڕەنگینە)'}`, '#0c4a6e', '#38bdf8', '#e0f2fe', 10.5)}
            ${pill(548, 286, 420, 26, 'ڕێباز: کۆرنییە ← بیلبیلە ← هاوێنە ← تۆڕە ← بینینە دەمار ← لانک ← پشتەپل', '#3b0764', '#a855f7', '#f5d0fe', 10)}
          `;

          el.querySelector('#m4bLightLbl').textContent = isDim ? `کز/تاریک (${lightLevel}%)` : `درەوشاوە (${lightLevel}%)`;
          el.querySelector('#m4bEyeNarr').innerHTML = colorBlind
            ? '⚠️ <strong>تەڵەی وزاری (ڕەنگ کوێری):</strong> تێکچوون یان نەبوونی یەکێک لە جۆرەکانی <u>خانە قوچەکییەکان</u> دەبێتە هۆی ڕەنگ کوێری (نەک خانە چیلکەییەکان!).'
            : '👁️ <strong>تەڵەکانی وزاری لە چاودا:</strong> (١) ڕۆشنایی بە <u>ڕەنگینەدا تێپەڕ نابێت</u> (بە کۆرنییە ← بیلبیلە ← هاوێنە ← تۆڕە تێدەپەڕێت). (٢) تەنها <u>خانە چیلکەییەکان</u> بۆیەی <strong>ڕۆدۆپسین</strong>یان تێدایە؛ قوچەکییەکان ٣ جۆرن و ڕۆدۆپسینیان تێدا نییە! (٣) ڕۆشنە وەرگرەکان لە <u>قووڵترین چینی تۆڕەدان</u>.';
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          if (tab === 'reflex' && reflexRunning) {
            reflexT = (reflexT + 0.0085) % 1;
            drawReflex();
          } else if (tab === 'ear') {
            soundPhase += 0.09;
            drawEar();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m4bT1').onclick = () => { tab = 'reflex'; syncTabs(); drawReflex(); };
        el.querySelector('#m4bT2').onclick = () => { tab = 'ear'; syncTabs(); drawEar(); };
        el.querySelector('#m4bT3').onclick = () => { tab = 'eye'; syncTabs(); drawEye(); };
        el.querySelector('#m4bStrike').onclick = () => { reflexT = 0; reflexRunning = true; el.querySelector('#m4bRefPlay').textContent = '⏸️ وەستاندن'; drawReflex(); };
        el.querySelector('#m4bRefPlay').onclick = (e) => {
          reflexRunning = !reflexRunning;
          e.target.textContent = reflexRunning ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m4bBreakBtn').onclick = (e) => {
          hamstringBroken = !hamstringBroken;
          e.target.classList.toggle('btn-warn', hamstringBroken);
          reflexT = 0;
          drawReflex();
        };
        el.querySelector('#m4bAmp').oninput = (e) => { soundAmp = Number(e.target.value); drawEar(); };
        el.querySelector('#m4bLight').oninput = (e) => { lightLevel = Number(e.target.value); drawEye(); };
        el.querySelector('#m4bColSel').onchange = (e) => { colorChoice = e.target.value; drawEye(); };
        el.querySelector('#m4bCbBtn').onclick = (e) => {
          colorBlind = !colorBlind;
          e.target.classList.toggle('btn-warn', colorBlind);
          drawEye();
        };

        syncTabs();
        drawReflex();
        drawEar();
        drawEye();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 5B (CH 5): BLOOD GLUCOSE (INSULIN/GLUCAGON) & CALCIUM SEESAW (CT/PTH)
    // Strictly Kurdistan Grade 12 Curriculum (Ch 5 Antagonistic Hormones)
    // =========================================================================
    {
      id: 'motion-5b',
      chapter: 5,
      icon: '⚖️',
      title: 'هاوسەنگی شەکری خوێن و کالیسیۆم',
      subtitle: 'Antagonistic Hormone Pairs: Insulin/Glucagon (Pancreas-Liver) & Calcitonin/PTH Calcium Seesaw',
      mount: function (el) {
        let tab = 'glucose'; // 'glucose' | 'calcium'
        let glucose = 145; // 50..185 mg/100mL
        let diabetesType1 = false;
        let calcium = 10.0; // 7.0..13.0 mg/dL
        let animT = 0;
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m5bT1">🍬 هاوسەنگی شەکری خوێن (ئەنسۆلین vs گلوکاگۆن)</button>
              <button class="btn btn-sm" id="m5bT2">🦴 تەرازووی کالیسیۆم (کالسیتۆنین vs پاراثایرۆید)</button>
            </div>

            <!-- TAB 1: BLOOD GLUCOSE -->
            <div id="m5bP1">
              <svg id="m5bGluSvg" viewBox="0 0 800 320" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  خەستیی گلوکۆز لە خوێندا (mg/100mL):
                  <input type="range" id="m5bGluSlider" min="50" max="185" value="145" style="width:170px"/>
                  <span id="m5bGluLbl" style="color:#fbbf24;font-weight:900;min-width:95px">145 (بەرز)</span>
                </label>
                <button class="btn btn-sm m5b-gp" data-v="155" data-d="0">🍽️ دوای نانخواردن</button>
                <button class="btn btn-sm m5b-gp" data-v="92" data-d="0">⚖️ ئاسایی (92)</button>
                <button class="btn btn-sm m5b-gp" data-v="58" data-d="0">⏳ نێوان ژەمەکان</button>
                <button class="btn btn-sm" id="m5bT1Btn">💉 شەکرەی جۆری I (نەبوونی ئەنسۆلین)</button>
              </div>
              <div class="motion-narration" id="m5bGluNarr"></div>
            </div>

            <!-- TAB 2: BLOOD CALCIUM SEESAW -->
            <div id="m5bP2" style="display:none">
              <svg id="m5bCalSvg" viewBox="0 0 800 320" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  خەستیی کالیسیۆم (Ca²⁺) لە خوێندا:
                  <input type="range" id="m5bCalSlider" min="70" max="130" value="100" style="width:175px"/>
                  <span id="m5bCalLbl" style="color:#34d399;font-weight:900;min-width:105px">10.0 (هاوسەنگ)</span>
                </label>
                <button class="btn btn-sm m5b-cp" data-v="124">⬆️ کالیسیۆمی بەرز (کالسیتۆنین)</button>
                <button class="btn btn-sm m5b-cp" data-v="100">⚖️ هاوسەنگ</button>
                <button class="btn btn-sm m5b-cp" data-v="76">⬇️ کالیسیۆمی نزم (پاراثایرۆید)</button>
              </div>
              <div class="motion-narration" id="m5bCalNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m5bP1').style.display = tab === 'glucose' ? '' : 'none';
          el.querySelector('#m5bP2').style.display = tab === 'calcium' ? '' : 'none';
          el.querySelector('#m5bT1').classList.toggle('btn-primary', tab === 'glucose');
          el.querySelector('#m5bT2').classList.toggle('btn-primary', tab === 'calcium');
        }

        function drawGlucose() {
          const isHigh = glucose > 110;
          const isLow = glucose < 75;
          const insulinOn = isHigh && !diabetesType1;
          const glucagonOn = isLow;
          const flow = (animT * 0.014) % 1;

          // Glucose particles in blood vessel
          const hexCount = Math.round(3 + ((glucose - 50) / 135) * 10);
          let bloodDots = '';
          for (let i = 0; i < hexCount; i++) {
            const x = 60 + ((flow * 680 + i * (680 / hexCount)) % 680);
            const y = 78 + (i % 2 === 0 ? -7 : 8);
            bloodDots += `<circle cx="${x.toFixed(1)}" cy="${y}" r="5.5" fill="#fde047" stroke="#f59e0b" stroke-width="1.2"/>`;
          }

          // Animated transfer particles between Blood (y=96) and Liver/Muscle (y=198)
          let transDots = '';
          if (insulinOn || glucagonOn) {
            for (let i = 0; i < 4; i++) {
              const p = (flow * 2 + i * 0.25) % 1;
              const ty = insulinOn ? (102 + p * 86) : (188 - p * 86);
              const tx = 560 + i * 26;
              transDots += `<circle cx="${tx}" cy="${ty.toFixed(1)}" r="5" fill="${insulinOn ? '#38bdf8' : '#f43f5e'}" stroke="#fff" stroke-width="1"/>`;
            }
          }

          el.querySelector('#m5bGluSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">
              هاودژە هۆرمۆنەکانی پەنکریاس (دوورگەکانی لانگەرهانز) — ژێرمێشکە ڕژێن کۆنترۆڵیان ناکات!
            </text>

            <!-- Blood Vessel across top -->
            <rect x="40" y="54" width="720" height="46" rx="22" fill="#450a0a" stroke="#ef4444" stroke-width="2.5"/>
            ${bloodDots}
            ${pill(400, 44, 240, 22, `خوێن: گلوکۆز = ${glucose} mg/100mL`, '#7f1d1d', '#f87171', '#fef2f2', 11)}

            <!-- Left Box: Pancreas Islets of Langerhans (Beta & Alpha cells) -->
            <rect x="40" y="138" width="320" height="158" rx="16" fill="#0f172a" stroke="#f59e0b" stroke-width="2.2"/>
            <text x="200" y="162" text-anchor="middle" fill="#fde047" font-size="13" font-weight="900">پەنکریاس — دوورگەکانی لانگەرهانز (کوێرەخانە)</text>

            <!-- Beta cell box (Insulin) -->
            <rect x="56" y="176" width="136" height="104" rx="12" fill="${insulinOn ? '#0c4a6e' : diabetesType1 ? '#450a0a' : '#1e293b'}" stroke="${insulinOn ? '#38bdf8' : diabetesType1 ? '#ef4444' : '#334155'}" stroke-width="2.2"/>
            <text x="124" y="198" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="900">خانەکانی بێتا (β)</text>
            <text x="124" y="218" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">ئەنسۆلین</text>
            <text x="124" y="242" text-anchor="middle" fill="${diabetesType1 ? '#fca5a5' : insulinOn ? '#4ade80' : '#94a3b8'}" font-size="10.5" font-weight="800">
              ${diabetesType1 ? '❌ لەناوچوون!' : insulinOn ? '⚡ چالاک (دەردەدرێت)' : 'خاو / کەم'}
            </text>
            <text x="124" y="264" text-anchor="middle" fill="#cbd5e1" font-size="9.5">شەکری خوێن دادەبەزێنێت</text>

            <!-- Alpha cell box (Glucagon) -->
            <rect x="208" y="176" width="136" height="104" rx="12" fill="${glucagonOn ? '#7c2d12' : '#1e293b'}" stroke="${glucagonOn ? '#fb923c' : '#334155'}" stroke-width="2.2"/>
            <text x="276" y="198" text-anchor="middle" fill="#fdba74" font-size="11.5" font-weight="900">خانەکانی ئەلفا (α)</text>
            <text x="276" y="218" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">گلوکاگۆن</text>
            <text x="276" y="242" text-anchor="middle" fill="${glucagonOn ? '#fde047' : '#94a3b8'}" font-size="10.5" font-weight="800">
              ${glucagonOn ? '🔥 چالاک (دەردەدرێت)' : 'خاو / کەم'}
            </text>
            <text x="276" y="264" text-anchor="middle" fill="#cbd5e1" font-size="9.5">شەکری خوێن بەرزدەکاتەوە</text>

            <!-- Connecting Hormone Signal Arrow Pancreas -> Liver -->
            <path d="M362,216 L432,216" stroke="${insulinOn ? '#38bdf8' : glucagonOn ? '#fb923c' : '#475569'}" stroke-width="3.5" stroke-dasharray="6,3"/>
            <polygon points="438,216 426,209 426,223" fill="${insulinOn ? '#38bdf8' : glucagonOn ? '#fb923c' : '#475569'}"/>
            ${pill(399, 192, 92, 22, insulinOn ? 'ئەنسۆلین' : glucagonOn ? 'گلوکاگۆن' : 'هاوسەنگ', '#1e293b', '#64748b', '#f8fafc', 10)}

            <!-- Right Box: Liver & Skeletal Muscles (Target Organs) -->
            <rect x="440" y="138" width="320" height="158" rx="16" fill="#0f172a" stroke="${insulinOn ? '#38bdf8' : glucagonOn ? '#fb923c' : '#10b981'}" stroke-width="2.2"/>
            <text x="600" y="162" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="900">خانەکانی ئامانج: جگەر و ماسولکەکان</text>
            <!-- Glycogen chain illustration -->
            <path d="M474,218 C474,186 520,178 588,184 C664,192 722,196 728,224 C732,248 666,262 560,256 C500,252 474,242 474,218 Z" fill="#4c1d95" stroke="#a855f7" stroke-width="2" opacity="0.72"/>
            <text x="600" y="216" text-anchor="middle" fill="#fff" font-size="12.5" font-weight="900">
              ${diabetesType1 ? '⚠️ بێ ئەنسۆلین: خانەکان گلوکۆز وەرناگرن!' : insulinOn ? '📥 گلوکۆز ← کۆدەکرێتەوە (گلایکۆجین / وزە)' : glucagonOn ? '📤 گلایکۆجین ← گلوکۆز (بە cAMP بۆ خوێن)' : '⚖️ کۆگای گلایکۆجین و بەکارهێنانی وزە ئاساییە'}
            </text>
            <text x="600" y="242" text-anchor="middle" fill="#e9d5ff" font-size="10.5">
              ${insulinOn ? 'ئەنسۆلین: پەردەی خانە (بەتایبەت ماسولکە و جگەر)' : glucagonOn ? 'گلوکاگۆن: وەرگری سەر پەردەی جگەر ← AMP ئەڵقەیی' : 'هەردووکیان پیپتیدە هۆرمۆنن (وەرگر لەسەر پەردەی خانە)'}
            </text>
            ${transDots}
          `;

          el.querySelector('#m5bGluSlider').value = glucose;
          el.querySelector('#m5bGluLbl').textContent = `${glucose} (${isHigh ? 'بەرز' : isLow ? 'نزم' : 'ئاسایی'})`;
          el.querySelector('#m5bGluLbl').style.color = isHigh ? '#f43f5e' : isLow ? '#38bdf8' : '#4ade80';

          el.querySelector('#m5bGluNarr').innerHTML = diabetesType1
            ? '💉 <strong>نەخۆشیی شەکرەی جۆری I (خۆییە بەرگرییە نەخۆشی):</strong> بەرگرییە کۆئەندام خانە بەرهەمهێنەرەکانی ئەنسۆلین لە دوورگەکانی لانگەرهانز دەکوژێت ← گلوکۆزی زیادە ڕێگری لە دووبارە مژینەوەی ئاو لە گورچیلەکان دەکات (زۆر میزکردن و وشکبوونەوە). چارەسەر: دەرزیلێدانی ئەنسۆلین یان چاندنی خانەکانی لانگەرهانز.'
            : isHigh
              ? '🍽️ <strong>دوای نانخواردن (گلوکۆز بەرزە):</strong> دوورگەکانی لانگەرهانز <strong>ئەنسۆلین</strong> دەردەدەن ← خانەکان (بەتایبەت ماسولکە و جگەر) گلوکۆز وەردەگرن بۆ کۆکردنەوە وەک گلایکۆجین یان بەرهەمهێنانی وزە ← شەکری خوێن دەگەڕێتەوە ئاستی ئاسایی (لە نەخۆشی شەکرەی جۆری II دوای ٤٠ ساڵی، کەمی ئەنسۆلین یان کەمی وەڵامدانەوەی وەرگرەکان هەیە).'
              : isLow
                ? '⏳ <strong>نێوان ژەمەکان / کەمی شەکر (Hypoglycemia):</strong> پەنکریاس <strong>گلوکاگۆن</strong> دەردەدات ← بە وەرگری سەر پەردەی خانەی <u>جگەر</u> دەبەسترێت ← بە نێردراوی دووەم (AMP ئەڵقەیی) گلایکۆجین هەڵدەوەشێتەوە بۆ گلوکۆز و پاڵدەنرێتە خوێن! (زێدەڕۆیی ئەنسۆلین دەبێتە هۆی سستی، وڕبوون، توڕەبوون و جووڵەی زێدەڕۆ).'
                : '⚖️ <strong>هاوسەنگی ناوەکی گلوکۆز:</strong> ئەنسۆلین و گلوکاگۆن <u>هاودژە هۆرمۆنن</u>، هەردووکیان پیپتیدین، و ڕاستەوخۆ بە خەستیی گلوکۆزی خوێن ڕێکدەخرێن (ژێرمێشکە ڕژێن کۆنترۆڵیان ناکات!).';
        }

        function drawCalcium() {
          const isHigh = calcium > 10.6;
          const isLow = calcium < 9.4;
          const tilt = (calcium - 10.0) * 5.2; // -15.6° .. +15.6°
          const flow = (animT * 0.016) % 1;

          // Animated Ca2+ particles between Blood (center) and Bone (right/left)
          let caDots = '';
          if (isHigh || isLow) {
            for (let i = 0; i < 4; i++) {
              const p = (flow * 1.8 + i * 0.25) % 1;
              const cx = isHigh ? (395 + p * 220) : (615 - p * 220);
              const cy = 225 - Math.sin(p * Math.PI) * 38;
              caDots += `<g>
                <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="8" fill="${isHigh ? '#38bdf8' : '#fbbf24'}" stroke="#fff" stroke-width="1.2"/>
                <text x="${cx.toFixed(1)}" y="${(cy + 3).toFixed(1)}" text-anchor="middle" fill="#04131a" font-size="8" font-weight="900">Ca²⁺</text>
              </g>`;
            }
          }

          el.querySelector('#m5bCalSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">تەرازووی کالیسیۆمی خوێن: کالسیتۆنین (ثایرۆید) vs هۆرمۆنی پاراثایرۆید (٤ ڕژێنی پشت ثایرۆید)</text>

            <!-- Seesaw Beam (pivoted at 400, 148) -->
            <polygon points="376,184 424,184 400,148" fill="#475569" stroke="#94a3b8" stroke-width="2"/>
            <g transform="translate(400,148) rotate(${tilt.toFixed(1)})">
              <rect x="-255" y="-7" width="510" height="14" rx="7" fill="#334155" stroke="#cbd5e1" stroke-width="2"/>
              <!-- Left pan: Parathyroid (PTH) -->
              <rect x="-245" y="-64" width="166" height="54" rx="12" fill="${isLow ? '#7c2d12' : '#1e293b'}" stroke="${isLow ? '#fbbf24' : '#475569'}" stroke-width="2.2"/>
              <text x="-162" y="-42" text-anchor="middle" fill="#fde047" font-size="11.5" font-weight="900">٤ ڕژێنی پاراثایرۆید</text>
              <text x="-162" y="-22" text-anchor="middle" fill="${isLow ? '#fff' : '#94a3b8'}" font-size="10.5" font-weight="800">${isLow ? '🔥 PTH چالاکە!' : 'هۆرمۆنی پاراثایرۆید'}</text>
              <!-- 4 tiny parathyroid dots -->
              <circle cx="-226" cy="-46" r="4" fill="#fbbf24"/><circle cx="-226" cy="-32" r="4" fill="#fbbf24"/>
              <circle cx="-98" cy="-46" r="4" fill="#fbbf24"/><circle cx="-98" cy="-32" r="4" fill="#fbbf24"/>

              <!-- Right pan: Thyroid (Calcitonin) -->
              <rect x="79" y="-64" width="166" height="54" rx="12" fill="${isHigh ? '#0c4a6e' : '#1e293b'}" stroke="${isHigh ? '#38bdf8' : '#475569'}" stroke-width="2.2"/>
              <text x="162" y="-42" text-anchor="middle" fill="#7dd3fc" font-size="11.5" font-weight="900">ثایرۆیدە ڕژێن (٢ پل)</text>
              <text x="162" y="-22" text-anchor="middle" fill="${isHigh ? '#fff' : '#94a3b8'}" font-size="10.5" font-weight="800">${isHigh ? '⚡ کالسیتۆنین چالاکە!' : 'کالسیتۆنین (بێ TSH!)'}</text>

              <!-- Center Blood Ca badge -->
              ${pill(0, -34, 134, 34, `Ca²⁺: ${calcium.toFixed(1)} mg/dL`, isHigh ? '#0c4a6e' : isLow ? '#7c2d12' : '#064e3b', '#fff', '#fff', 12)}
            </g>

            <!-- Bottom Exchange Stage: Blood <-> Bone (+ supporting Kidney/Intestine) -->
            <rect x="42" y="206" width="230" height="86" rx="14" fill="#450a0a" stroke="#ef4444" stroke-width="2"/>
            <text x="157" y="232" text-anchor="middle" fill="#fecaca" font-size="12.5" font-weight="900">🩸 خوێن (گواستنەوەی Ca²⁺)</text>
            <text x="157" y="254" text-anchor="middle" fill="#fca5a5" font-size="10.5">پێویستە بۆ: دابەشبوونی خانە،</text>
            <text x="157" y="272" text-anchor="middle" fill="#fca5a5" font-size="10.5">گرژبوونی ماسولکە، خوێنمەیین و دەمار</text>

            <rect x="292" y="206" width="216" height="86" rx="14" fill="#0f172a" stroke="#475569" stroke-width="1.8"/>
            <text x="400" y="232" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="900">گورچیلە و ڕیخۆڵە (یاریدەدەر)</text>
            <text x="400" y="254" text-anchor="middle" fill="${isHigh ? '#7dd3fc' : isLow ? '#fde047' : '#94a3b8'}" font-size="10.5" font-weight="700">
              ${isHigh ? 'دەرکردنی زیاتری Ca²⁺ بە میز' : isLow ? 'پاراستن و مژینی زیاتری Ca²⁺' : 'ئاستی پاراستنی Ca²⁺ جێگیرە'}
            </text>
            <text x="400" y="276" text-anchor="middle" fill="#94a3b8" font-size="9.5">(ئامانجی سەرەکی کتێب: ئێسک!)</text>

            <rect x="528" y="206" width="230" height="86" rx="14" fill="#78350f" stroke="#f59e0b" stroke-width="2"/>
            <text x="643" y="232" text-anchor="middle" fill="#fef3c7" font-size="12.5" font-weight="900">🦴 کۆگای سەرەکی: ئێسک</text>
            <text x="643" y="255" text-anchor="middle" fill="${isHigh ? '#7dd3fc' : isLow ? '#fde047' : '#d1fae5'}" font-size="11" font-weight="800">
              ${isHigh ? '📥 وەرگرتنی Ca²⁺ (خوێن ← ئێسک)' : isLow ? '📤 بەرەڵاکردنی Ca²⁺ (ئێسک ← خوێن)' : '⚖️ کۆگاکردنی هاوسەنگی کالسیۆم'}
            </text>
            <text x="643" y="275" text-anchor="middle" fill="#fde68a" font-size="9.8">ئێسکە خانەکان — نێوانە ماددەی کریستاڵی</text>
            ${caDots}
          `;

          el.querySelector('#m5bCalSlider').value = Math.round(calcium * 10);
          el.querySelector('#m5bCalLbl').textContent = `${calcium.toFixed(1)} (${isHigh ? 'بەرز' : isLow ? 'نزم' : 'هاوسەنگ'})`;
          el.querySelector('#m5bCalLbl').style.color = isHigh ? '#38bdf8' : isLow ? '#fbbf24' : '#4ade80';

          el.querySelector('#m5bCalNarr').innerHTML = isHigh
            ? '🔵 <strong>بەرزی کالیسیۆم لە خوێندا:</strong> <u>ثایرۆیدە ڕژێن</u> هۆرمۆنی پیپتیدیی <strong>کالسیتۆنین</strong> دەردەدات ← هانی گواستنەوەی Ca²⁺ دەدات لە <strong>خوێنەوە بۆ ئێسک</strong> (ئاستی لە خوێندا کەمدەکاتەوە). <span style="color:#fbbf24">تەڵەی وزاری:</span> هەرچەندە کالسیتۆنین لە ثایرۆیدە ڕژێنەوەیە، بەڵام <strong>TSH کۆنترۆڵی ناکات</strong>!'
            : isLow
              ? '🟡 <strong>نزمی کالیسیۆم لە خوێندا:</strong> <u>چوار ڕژێنەکەی پاراثایرۆید</u> (دوو لە هەر پلێکی پشتەوەی ثایرۆید!) هۆرمۆنی پیپتیدیی <strong>پاراثایرۆید (PTH)</strong> دەردەدەن ← هانی گواستنەوەی Ca²⁺ دەدات لە <strong>ئێسکەوە بۆ خوێن</strong> تا ئاستەکەی بەرزببێتەوە!'
              : '⚖️ <strong>هاوسەنگی کالیسیۆم:</strong> کالسیتۆنین و پاراثایرۆید دووەم جووتی <strong>هاودژە هۆرمۆنن</strong> لە کتێبەکەدا (دوای ئەنسۆلین و گلوکاگۆن)؛ هەردووکیان پیپتیدین و تەنها خەستیی کالیسیۆمی خوێن کۆنترۆڵیان دەکات (نەک ژێرمێشکە ڕژێن!).';
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          animT++;
          if (tab === 'glucose') drawGlucose();
          else drawCalcium();
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m5bT1').onclick = () => { tab = 'glucose'; syncTabs(); drawGlucose(); };
        el.querySelector('#m5bT2').onclick = () => { tab = 'calcium'; syncTabs(); drawCalcium(); };
        el.querySelector('#m5bGluSlider').oninput = (e) => { glucose = Number(e.target.value); drawGlucose(); };
        el.querySelectorAll('.m5b-gp').forEach(b => b.onclick = () => {
          glucose = Number(b.dataset.v);
          diabetesType1 = b.dataset.d === '1';
          el.querySelector('#m5bT1Btn').classList.toggle('btn-warn', diabetesType1);
          drawGlucose();
        });
        el.querySelector('#m5bT1Btn').onclick = (e) => {
          diabetesType1 = !diabetesType1;
          if (diabetesType1 && glucose < 140) glucose = 175;
          e.target.classList.toggle('btn-warn', diabetesType1);
          drawGlucose();
        };
        el.querySelector('#m5bCalSlider').oninput = (e) => { calcium = Number(e.target.value) / 10; drawCalcium(); };
        el.querySelectorAll('.m5b-cp').forEach(b => b.onclick = () => { calcium = Number(b.dataset.v) / 10; drawCalcium(); });

        syncTabs();
        drawGlucose();
        drawCalcium();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 6B (CH 6): FERTILIZATION -> IMPLANTATION (DAY 0..7) & PLACENTA BARRIER
    // =========================================================================
    {
      id: 'motion-6b',
      chapter: 6,
      icon: '🤰',
      title: 'پیتاندن تا چەقین و ئاڵوگۆڕی وێڵاش',
      subtitle: 'Day 0→7 Fertilization-to-Implantation Timeline & Interactive Placenta Exchange Visualizer',
      mount: function (el) {
        let tab = 'journey'; // 'journey' | 'placenta'
        let day = 0; // 0..7
        let playing = true;
        let subKey = 'o2'; // 'o2' | 'nutrients' | 'co2' | 'drugs' | 'rbc'
        let animT = 0;
        let rafId = null;

        const substances = {
          o2: { name: 'ئۆکسجین (O₂)', crosses: true, dir: 'm2f', color: '#ef4444', note: '✅ بە بڵاوبوونەوە لە خوێنی دایکەوە دەچێتە گۆچکەکانی کۆریۆنی ← ناوکە خوێنهێنەر (١ دانە) دەیگوازێتەوە بۆ کۆرپەلە.' },
          nutrients: { name: 'خۆراکە ماددەکان (گلوکۆز)', crosses: true, dir: 'm2f', color: '#34d399', note: '✅ خۆراکە ماددە تواوەکان بە بڵاوبوونەوە بە وێڵاشدا تێدەپەڕن بۆ گەشەی کۆرپەلە.' },
          co2: { name: 'CO₂ و پاشەڕۆکان', crosses: true, dir: 'f2m', color: '#94a3b8', note: '✅ دوو ناوکە خوێنبەرەکە خوێنی تێر CO₂ و پاشەڕۆ لە کۆرپەلەوە دەبەنە وێڵاش ← بە بڵاوبوونەوە دەچنە خوێنی دایک تا دەربکرێن.' },
          drugs: { name: 'دەرمان (سالیدۆماید) / هۆکاری نەخۆشی / دژەتەنی Rh', crosses: true, dir: 'm2f', color: '#fbbf24', note: '⚠️ تەڵەی وزاری! دەرمانە ناپێویستەکان (وەک سالیدۆماید لە سێیەکی یەکەمدا)، هۆکارەکانی نەخۆشی (وەک HIV)، و دژەتەنی Rh دەتوانن بە وێڵاشدا تێپەڕبن و زیان بە کۆرپەلە بگەیەنن!' },
          rbc: { name: 'خڕۆکە سوورەکانی خوێن (RBC)', crosses: false, dir: 'blocked', color: '#f43f5e', note: '🚫 تێپەڕ نابێت! خوێنی دایک و خوێنی کۆرپەلە هەرگیز تێکەڵ نابن! بۆیە تەنانەت ئەگەر کۆمەڵەی خوێنی دایک (A) و کۆرپەلە (B) جیاواز بن، تۆپەڵبوونی خوێن ڕوونادات!' }
        };

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m6bT1">🥚 ڕۆژی ٠ تا ٧: پیتێن ← شەقبوون ← مۆریۆلا ← چەقین</button>
              <button class="btn btn-sm" id="m6bT2">🩸 تاقیگەی ئاڵوگۆڕی وێڵاش (خوێن تێکەڵ نابێت!)</button>
            </div>

            <!-- TAB 1: DAY 0..7 -->
            <div id="m6bP1">
              <svg id="m6bJourSvg" viewBox="0 0 800 320" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m6bPlay">⏸️ وەستاندن</button>
                <label style="display:flex;align-items:center;gap:8px;font-size:.84rem;color:#cbd5e1;flex-wrap:wrap">
                  ڕۆژ دوای پیتێن (٠ تا ٧):
                  <input type="range" id="m6bDaySlider" min="0" max="70" value="0" style="width:165px"/>
                  <span id="m6bDayLbl" style="color:#38bdf8;font-weight:900;min-width:65px">ڕۆژی ٠</span>
                </label>
                <button class="btn btn-sm m6b-jump" data-d="0">پیتێن (٠)</button>
                <button class="btn btn-sm m6b-jump" data-d="2">شەقبوون (٢)</button>
                <button class="btn btn-sm m6b-jump" data-d="3.8">مۆریۆلا (٤)</button>
                <button class="btn btn-sm m6b-jump" data-d="5.5">بلاستۆچیکڵدانە (٥.٥)</button>
                <button class="btn btn-sm m6b-jump" data-d="7">چەقین (٧)</button>
              </div>
              <div class="motion-narration" id="m6bJourNarr"></div>
            </div>

            <!-- TAB 2: PLACENTA EXCHANGE -->
            <div id="m6bP2" style="display:none">
              <svg id="m6bPlacSvg" viewBox="0 0 800 315" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <span style="font-size:.82rem;color:#cbd5e1;font-weight:800">تاقیکردنەوەی تێپەڕبوون بە وێڵاشدا:</span>
                ${Object.keys(substances).map(k => `<button class="btn btn-sm m6b-sub" data-k="${k}">${substances[k].name}</button>`).join('')}
              </div>
              <div class="motion-narration" id="m6bPlacNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m6bP1').style.display = tab === 'journey' ? '' : 'none';
          el.querySelector('#m6bP2').style.display = tab === 'placenta' ? '' : 'none';
          el.querySelector('#m6bT1').classList.toggle('btn-primary', tab === 'journey');
          el.querySelector('#m6bT2').classList.toggle('btn-primary', tab === 'placenta');
        }

        function drawJourney() {
          // Path from Ovary (95, 190) -> Upper Fallopian tube (180, 95) -> Mid tube (360, 88) -> Uterus cavity (560, 150) -> Endometrium wall (676, 224)
          const t = day / 7;
          let ex, ey;
          if (t < 0.2) {
            const k = t / 0.2;
            ex = 148 + k * 72; ey = 122 - k * 24;
          } else if (t < 0.72) {
            const k = (t - 0.2) / 0.52;
            ex = 220 + k * 290; ey = 98 + Math.sin(k * Math.PI) * (-18) + k * 42;
          } else {
            const k = (t - 0.72) / 0.28;
            ex = 510 + k * 152; ey = 140 + k * 84;
          }

          // Render embryo visual according to day
          let embSvg = '';
          let stageLbl = '';
          let narr = '';
          if (day < 1) {
            stageLbl = 'ڕۆژی ٠: پیتێن لە سەرووی جۆگەی فالوپ';
            embSvg = `<circle cx="${ex}" cy="${ey}" r="20" fill="#fde047" stroke="#f59e0b" stroke-width="2.5"/>
              <circle cx="${ex - 4}" cy="${ey}" r="6" fill="#0ea5e9"/>
              <circle cx="${ex + 5}" cy="${ey}" r="5" fill="#ec4899"/>
              <path d="M${ex - 20},${ey + 3} Q${ex - 36},${ey + 12} ${ex - 46},${ey + 4}" fill="none" stroke="#94a3b8" stroke-width="2.5"/>`;
            narr = '⚡ <strong>پیتێن (جۆگەی فالوپ):</strong> ئەنزیمەکانی سەری تۆو (1n=23) چینە نیمچە جەلاتینییەکە دەسمن ← <u>ناووک و ناوەندە پارچە دەچنە ژوورەوە، کلک لە دەرەوە جێدەمێنێت!</u> پەردەی هێلکە دەگۆڕێت (ڕێگری فرەپیتێن) ← دابەشبوونی دووەمی کەمەدابەشبوونی هێلکە تەواو دەبێت ← <strong>زایگۆت (2n=46)</strong>.';
          } else if (day < 3) {
            stageLbl = 'ڕۆژی ١–٢: شەقبوون (Cleavage) — قەبارە زیاد نابێت!';
            embSvg = `<circle cx="${ex}" cy="${ey}" r="20" fill="none" stroke="#f59e0b" stroke-width="2"/>
              <circle cx="${ex - 7}" cy="${ey - 6}" r="8" fill="#38bdf8" stroke="#fff"/>
              <circle cx="${ex + 7}" cy="${ey - 6}" r="8" fill="#38bdf8" stroke="#fff"/>
              <circle cx="${ex - 7}" cy="${ey + 7}" r="8" fill="#38bdf8" stroke="#fff"/>
              <circle cx="${ex + 7}" cy="${ey + 7}" r="8" fill="#38bdf8" stroke="#fff"/>`;
            narr = '🧬 <strong>شەقبوون (لە جۆگەی فالوپدا):</strong> زنجیرە دەزووە دابەشبوونێکی ئاسایی خێرایە (2 ← 4 ← 8 خانەی لێکچوو)، <u>بەڵام قەبارەی گشتیی تۆپەڵە خانەکە زیاد نابێت</u>! کوڵکەکان و گرژبوونی لووسەماسولکەی جۆگەی فالوپ پاڵی پێوەدەنێن بەرەو منداڵدان.';
          } else if (day < 4.8) {
            stageLbl = 'ڕۆژی ٣–٤: مۆریۆلا (Morula — تۆپەڵی پڕ خانە)';
            let dots = '';
            for (let i = 0; i < 10; i++) {
              const ang = (i / 10) * Math.PI * 2;
              dots += `<circle cx="${(ex + Math.cos(ang) * 9).toFixed(1)}" cy="${(ey + Math.sin(ang) * 9).toFixed(1)}" r="5.5" fill="#a855f7" stroke="#f5d0fe" stroke-width="1"/>`;
            }
            embSvg = `<circle cx="${ex}" cy="${ey}" r="20" fill="#581c87" stroke="#e9d5ff" stroke-width="2"/>${dots}<circle cx="${ex}" cy="${ey}" r="5.5" fill="#c084fc"/>`;
            narr = '🍇 <strong>مۆریۆلا (لە جۆگەی فالوپدا):</strong> تۆپەڵێکی پڕ لە خانەیە کە هێشتا زۆر گەورەتر نییە لە هێلکەی پیتراو و خۆی ئامادە دەکات بچێتە ناو منداڵدان.';
          } else if (day < 6.4) {
            stageLbl = 'ڕۆژی ٥–٦: بلاستۆچیکڵدانە (Blastocyst — بۆشایی پڕ شلە)';
            embSvg = `<circle cx="${ex}" cy="${ey}" r="22" fill="#082f49" stroke="#38bdf8" stroke-width="3.5"/>
              <circle cx="${ex - 6}" cy="${ey - 6}" r="5" fill="#f472b6"/><circle cx="${ex + 2}" cy="${ey - 8}" r="5" fill="#f472b6"/>
              <circle cx="${ex - 1}" cy="${ey - 1}" r="5" fill="#f472b6"/><circle cx="${ex + 7}" cy="${ey - 3}" r="4.5" fill="#f472b6"/>`;
            narr = '🫧 <strong>بلاستۆچیکڵدانە:</strong> خانەکانی مۆریۆلا دابەش دەبن و <u>شلەیەک دەردەدەن</u> ← بۆشاییەکی گەورەی پڕ شلە دروست دەبێت! <strong>تەڵەی وزاری:</strong> کۆرپەلە لە <u>تۆپەڵە خانەکانی ڕووی ناوەوەی (لایەکی) بلاستۆچیکڵدانە</u> گەشە دەکات.';
          } else {
            stageLbl = 'ڕۆژی ٧ (~یەک هەفتە): چەقین لە ناوپۆشی منداڵدان (دەستپێکی سکپڕی!)';
            embSvg = `<circle cx="${ex}" cy="${ey}" r="22" fill="#831843" stroke="#f472b6" stroke-width="3.5"/>
              <circle cx="${ex - 4}" cy="${ey - 4}" r="6" fill="#fde047"/><circle cx="${ex + 5}" cy="${ey - 3}" r="5" fill="#fde047"/>
              <circle cx="${ex + 1}" cy="${ey + 5}" r="5" fill="#34d399"/>`;
            narr = '💖 <strong>چەقین (Implantation — پاش هەفتەیەک لە پیتێن):</strong> بلاستۆچیکڵدانە بە ناوپۆشە ئەستوورەکەی منداڵدانەوە دەنووسێت و <u>ئەنزیمێک دەردەدات</u> ڕووکەشە شانەکە تێکدەشکێنێت و تێیدا نوقم دەبێت ← <strong>سکپڕی لێرەوە دەستپێدەکات!</strong> لە سەرەتای هەفتەی ٢ـدا <strong>HCG</strong> دەردەدرێت تا تەنی زەرد بمێنێتەوە.';
          }

          el.querySelector('#m6bJourSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#fde047" font-size="14" font-weight="900">${stageLbl}</text>

            <!-- Ovary -->
            <ellipse cx="90" cy="195" rx="44" ry="28" fill="#7c2d12" stroke="#fb923c" stroke-width="2.5"/>
            <text x="90" y="199" text-anchor="middle" fill="#ffedd5" font-size="12" font-weight="900">هێلکەدان</text>

            <!-- Fallopian Tube arching from Ovary to Uterus -->
            <path d="M116,158 C126,76 238,54 395,78 C472,90 520,108 552,126" fill="none" stroke="#9d174d" stroke-width="46" stroke-linecap="round" opacity="0.5"/>
            <path d="M116,158 C126,76 238,54 395,78 C472,90 520,108 552,126" fill="none" stroke="#f472b6" stroke-width="2.5" stroke-dasharray="8,4"/>

            <!-- Uterus & Thick Endometrium -->
            <path d="M510,118 C590,82 722,102 746,184 C758,236 720,278 656,282 C580,286 520,256 502,196 Z" fill="#4c0519" stroke="#f43f5e" stroke-width="3"/>
            <!-- Endometrium lining -->
            <path d="M532,140 C596,112 702,130 718,192 C726,232 694,258 648,260 C590,262 544,238 532,190 Z" fill="#881337" stroke="#fda4af" stroke-width="2" stroke-dasharray="5,3"/>

            <!-- Milestone dots along journey -->
            <circle cx="195" cy="100" r="4" fill="#fde047"/><circle cx="315" cy="86" r="4" fill="#38bdf8"/>
            <circle cx="430" cy="96" r="4" fill="#c084fc"/><circle cx="555" cy="166" r="4" fill="#38bdf8"/>
            <circle cx="662" cy="224" r="5" fill="#34d399"/>

            <!-- Animated Embryo -->
            ${embSvg}

            <!-- Clear Non-Clipping Labels -->
            ${pill(240, 52, 236, 24, 'جۆگەی فالوپ (پیتێن + شەقبوون + مۆریۆلا)', '#1e293b', '#f472b6', '#fbcfe8', 10.5)}
            ${pill(634, 78, 178, 24, 'منداڵدان و ناوپۆشە ئەستوورەکەی', '#4c0519', '#fb7185', '#ffe4e6', 10.5)}
            ${pill(174, 274, 248, 28, 'هەفتەی ١: چەقین • هەفتەی ٢: وێڵاش + HCG', '#064e3b', '#10b981', '#d1fae5', 10.5)}
            ${pill(634, 294, 224, 24, day >= 6.4 ? '✅ چەقین ڕوویدا — سکپڕی دەستیپێکرد!' : 'شوێنی چەقین لە ناوپۆشی منداڵدان', '#0f172a', '#fbbf24', '#fde047', 10.5)}
          `;

          el.querySelector('#m6bDaySlider').value = Math.round(day * 10);
          el.querySelector('#m6bDayLbl').textContent = `ڕۆژی ${day.toFixed(1)}`;
          el.querySelector('#m6bJourNarr').innerHTML = narr;
        }

        function drawPlacenta() {
          const s = substances[subKey];
          const p = (animT * 0.018) % 1;

          // Particles moving across or bouncing off barrier (x=385 is the Chorionic Villi membrane)
          let parts = '';
          for (let i = 0; i < 5; i++) {
            const t = (p + i * 0.2) % 1;
            const py = 108 + i * 34;
            let px;
            if (!s.crosses) {
              // Approaches barrier from maternal side (left) and bounces back!
              const bounce = t < 0.5 ? t * 2 : (1 - t) * 2;
              px = 140 + bounce * 185;
            } else if (s.dir === 'm2f') {
              px = 140 + t * 470;
            } else {
              px = 610 - t * 470;
            }
            parts += s.crosses
              ? `<circle cx="${px.toFixed(1)}" cy="${py}" r="7.5" fill="${s.color}" stroke="#fff" stroke-width="1.5"/>`
              : `<ellipse cx="${px.toFixed(1)}" cy="${py}" rx="12" ry="7" fill="#dc2626" stroke="#fecaca" stroke-width="1.5"/>`;
          }

          el.querySelector('#m6bPlacSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">تاقیگەی وێڵاش (گۆچکەکانی کۆریۆنی + ناوپۆشی منداڵدان) — خوێنی دایک و کۆرپەلە تێکەڵ نابن!</text>

            <!-- Left: Maternal Blood Pool -->
            <rect x="28" y="54" width="318" height="202" rx="16" fill="#450a0a" stroke="#ef4444" stroke-width="2.5"/>
            <text x="187" y="80" text-anchor="middle" fill="#fecaca" font-size="13" font-weight="900">🩸 خوێنی دایک (ناوپۆشی منداڵدان)</text>
            <text x="187" y="242" text-anchor="middle" fill="#fca5a5" font-size="10.5">نموونە: کۆمەڵەی خوێنی دایک (A)</text>

            <!-- Center: Thin Placental Barrier (Chorionic Villi) -->
            <path d="M356,54 Q395,78 358,108 Q398,140 358,172 Q398,204 356,256 L416,256 Q444,204 414,172 Q444,140 414,108 Q444,78 416,54 Z" fill="#312e81" stroke="${s.crosses ? '#34d399' : '#f43f5e'}" stroke-width="3"/>
            <text x="394" y="152" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900" transform="rotate(-90 394 152)">بەربەستی گۆچکەکانی کۆریۆنی</text>

            <!-- Right: Fetal Capillaries + Umbilical Cord -->
            <rect x="438" y="54" width="334" height="202" rx="16" fill="#0c4a6e" stroke="#38bdf8" stroke-width="2.5"/>
            <text x="605" y="80" text-anchor="middle" fill="#e0f2fe" font-size="13" font-weight="900">👶 خوێنی کۆرپەلە (ناوکەپەتک)</text>
            <text x="605" y="102" text-anchor="middle" fill="#7dd3fc" font-size="10.5">١ ناوکە خوێنهێنەر (تێر O₂) • ٢ ناوکە خوێنبەر (تێر CO₂)</text>
            <text x="605" y="242" text-anchor="middle" fill="#bae6fd" font-size="10.5">نموونە: کۆمەڵەی خوێنی کۆرپەلە (B) — تێکەڵ نابن!</text>

            ${parts}

            <!-- Status Pill at bottom -->
            ${pill(400, 286, 660, 30, s.crosses ? `✅ ${s.name}: بە بڵاوبوونەوە تێدەپەڕێت (${s.dir === 'm2f' ? 'دایک ← کۆرپەلە' : 'کۆرپەلە ← دایک'})` : `🚫 ${s.name}: لە بەربەستەکەدا دەگەڕێتەوە (خوێنی دایک و کۆرپەلە تێکەڵ نابن!)`, s.crosses ? '#064e3b' : '#7f1d1d', s.crosses ? '#34d399' : '#f43f5e', '#fff', 11)}
          `;

          el.querySelector('#m6bPlacNarr').innerHTML = s.note;
          el.querySelectorAll('.m6b-sub').forEach(b => b.classList.toggle('btn-primary', b.dataset.k === subKey));
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          animT++;
          if (tab === 'journey' && playing) {
            day = (day + 0.016) % 7.4;
            if (day > 7) day = 0;
            drawJourney();
          } else if (tab === 'placenta') {
            drawPlacenta();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m6bT1').onclick = () => { tab = 'journey'; syncTabs(); drawJourney(); };
        el.querySelector('#m6bT2').onclick = () => { tab = 'placenta'; syncTabs(); drawPlacenta(); };
        el.querySelector('#m6bPlay').onclick = (e) => {
          playing = !playing;
          e.target.textContent = playing ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m6bDaySlider').oninput = (e) => {
          playing = false;
          el.querySelector('#m6bPlay').textContent = '▶️ کارپێکردن';
          day = Number(e.target.value) / 10;
          drawJourney();
        };
        el.querySelectorAll('.m6b-jump').forEach(b => b.onclick = () => {
          playing = false;
          el.querySelector('#m6bPlay').textContent = '▶️ کارپێکردن';
          day = Number(b.dataset.d);
          drawJourney();
        });
        el.querySelectorAll('.m6b-sub').forEach(b => b.onclick = () => { subKey = b.dataset.k; drawPlacenta(); });

        syncTabs();
        drawJourney();
        drawPlacenta();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 7B (CH 7): TESTCROSS DETECTIVE, MEIOSIS INDEPENDENT ASSORTMENT & MN/ABO
    // =========================================================================
    {
      id: 'motion-7b',
      chapter: 7,
      icon: '🧬',
      title: 'تاقیکردنەوەی پشکنین (Testcross) و دابەشبوونی سەربەخۆ',
      subtitle: 'Testcross Detective (B? × bb), Meiosis Independent Assortment (AaBb) & Blood Codominance (MN + ABO)',
      mount: function (el) {
        let tab = 'testcross'; // 'testcross' | 'meiosis' | 'blood'
        // Testcross state
        let secret = 'Bb';
        let babies = []; // array of 'B' | 'b'
        let guessMsg = '';
        // Meiosis state
        let alignMode = 0; // 0 = Alignment 1 (AB/ab), 1 = Alignment 2 (Ab/aB)
        let meiosisT = 0; // 0..1 separation progress
        let meiosisPlaying = true;
        let linkedTrap = false;
        // Blood Codominance state
        let mnP1 = 'MN', mnP2 = 'MN';
        let aboP1 = 'AB', aboP2 = 'Ai'; // IAIB x IAi
        let rafId = null;

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m7bT1">🕵️ لێکۆڵەری لێکدانی تاقیکاری (B? × bb)</button>
              <button class="btn btn-sm" id="m7bT2">🔀 دابەشبوونی سەربەخۆ لە کەمەدابەشبووندا (AaBb)</button>
              <button class="btn btn-sm" id="m7bT3">🩸 هاوزاڵبوونی خوێن (M/N/MN + ABO)</button>
            </div>

            <!-- TAB 1: TESTCROSS DETECTIVE -->
            <div id="m7bP1">
              <svg id="m7bTcSvg" viewBox="0 0 800 290" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m7bBreed1">🐇 بەرهەمهێنانی ١ وەچە</button>
                <button class="btn btn-purple btn-sm" id="m7bBreed10">🐇×10 بەرهەمهێنانی ١٠ وەچە</button>
                <button class="btn btn-sm" id="m7bGuessBB">✅ بڕیارم: باوانەکە BBـە</button>
                <button class="btn btn-sm" id="m7bGuessBb">✅ بڕیارم: باوانەکە Bbـە</button>
                <button class="btn btn-warn btn-sm" id="m7bNewMys">🎲 کەروێشکی نادیاری نوێ</button>
              </div>
              <div class="motion-narration" id="m7bTcNarr"></div>
            </div>

            <!-- TAB 2: MEIOSIS INDEPENDENT ASSORTMENT -->
            <div id="m7bP2" style="display:none">
              <svg id="m7bMeiSvg" viewBox="0 0 800 315" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m7bMPlay">⏸️ وەستاندن</button>
                <button class="btn btn-sm" id="m7bMAl0">ڕێکخستنی ١ (AB و ab)</button>
                <button class="btn btn-sm" id="m7bMAl1">ڕێکخستنی ٢ (Ab و aB)</button>
                <button class="btn btn-sm" id="m7bMLink">⚠️ تەڵە: هەردوو بۆهێڵ لەسەر هەمان کرۆمۆسۆم بن!</button>
              </div>
              <div class="motion-narration" id="m7bMeiNarr"></div>
            </div>

            <!-- TAB 3: MN + ABO CODOMINANCE -->
            <div id="m7bP3" style="display:none">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
                <div style="background:#0f172a;border:1px solid #334155;border-radius:14px;padding:12px">
                  <div style="font-weight:900;color:#38bdf8;margin-bottom:8px;font-size:.9rem">🩸 هاوزاڵبوونی خوێنی مرۆڤ (M / N / MN — کتێب ل ١٣٦)</div>
                  <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
                    <label style="font-size:.78rem;color:#cbd5e1;flex:1">باوانی ١:
                      <select id="m7bMn1" style="width:100%;margin-top:3px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #475569;color:#f8fafc;font-weight:800">
                        <option value="MM">LᴹLᴹ (کۆمەڵەی M)</option>
                        <option value="MN" selected>LᴹLᴺ (کۆمەڵەی MN)</option>
                        <option value="NN">LᴺLᴺ (کۆمەڵەی N)</option>
                      </select>
                    </label>
                    <label style="font-size:.78rem;color:#cbd5e1;flex:1">باوانی ٢:
                      <select id="m7bMn2" style="width:100%;margin-top:3px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #475569;color:#f8fafc;font-weight:800">
                        <option value="MM">LᴹLᴹ (کۆمەڵەی M)</option>
                        <option value="MN" selected>LᴹLᴺ (کۆمەڵەی MN)</option>
                        <option value="NN">LᴺLᴺ (کۆمەڵەی N)</option>
                      </select>
                    </label>
                  </div>
                  <svg id="m7bMnSvg" viewBox="0 0 360 175" style="width:100%;height:auto;display:block;background:#091122;border-radius:10px"></svg>
                  <div id="m7bMnRes" style="margin-top:8px;font-size:.82rem;color:#e2e8f0"></div>
                </div>

                <div style="background:#0f172a;border:1px solid #334155;border-radius:14px;padding:12px">
                  <div style="font-weight:900;color:#f472b6;margin-bottom:8px;font-size:.9rem">🩸 تاقیکردنەوەی کۆمەڵەی خوێنی ABO (هاوزاڵبوون + زاڵبوونی تەواو)</div>
                  <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap">
                    <label style="font-size:.78rem;color:#cbd5e1;flex:1">باوانی ١:
                      <select id="m7bAbo1" style="width:100%;margin-top:3px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #475569;color:#f8fafc;font-weight:800">
                        <option value="AA">IᴬIᴬ (A)</option><option value="Ai">Iᴬi (A)</option>
                        <option value="BB">IᴮIᴮ (B)</option><option value="Bi">Iᴮi (B)</option>
                        <option value="AB" selected>IᴬIᴮ (AB — هاوزاڵ)</option><option value="ii">ii (O)</option>
                      </select>
                    </label>
                    <label style="font-size:.78rem;color:#cbd5e1;flex:1">باوانی ٢:
                      <select id="m7bAbo2" style="width:100%;margin-top:3px;padding:6px;border-radius:8px;background:#1e293b;border:1px solid #475569;color:#f8fafc;font-weight:800">
                        <option value="AA">IᴬIᴬ (A)</option><option value="Ai" selected>Iᴬi (A)</option>
                        <option value="BB">IᴮIᴮ (B)</option><option value="Bi">Iᴮi (B)</option>
                        <option value="AB">IᴬIᴮ (AB — هاوزاڵ)</option><option value="ii">ii (O)</option>
                      </select>
                    </label>
                  </div>
                  <svg id="m7bAboSvg" viewBox="0 0 360 175" style="width:100%;height:auto;display:block;background:#091122;border-radius:10px"></svg>
                  <div id="m7bAboRes" style="margin-top:8px;font-size:.82rem;color:#e2e8f0"></div>
                </div>
              </div>
              <div class="motion-narration" id="m7bBloodNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m7bP1').style.display = tab === 'testcross' ? '' : 'none';
          el.querySelector('#m7bP2').style.display = tab === 'meiosis' ? '' : 'none';
          el.querySelector('#m7bP3').style.display = tab === 'blood' ? '' : 'none';
          el.querySelector('#m7bT1').classList.toggle('btn-primary', tab === 'testcross');
          el.querySelector('#m7bT2').classList.toggle('btn-primary', tab === 'meiosis');
          el.querySelector('#m7bT3').classList.toggle('btn-primary', tab === 'blood');
        }

        function drawTestcross() {
          const blk = babies.filter(x => x === 'B').length;
          const brn = babies.filter(x => x === 'b').length;

          // Draw rabbit icon helper
          function rabbit(cx, cy, isBlack, lbl) {
            const fill = isBlack ? '#1e293b' : '#92400e';
            const strk = isBlack ? '#94a3b8' : '#fbbf24';
            return `<g transform="translate(${cx},${cy})">
              <ellipse cx="-6" cy="-18" rx="4" ry="11" fill="${fill}" stroke="${strk}" stroke-width="1.4"/>
              <ellipse cx="6" cy="-18" rx="4" ry="11" fill="${fill}" stroke="${strk}" stroke-width="1.4"/>
              <circle cx="0" cy="-2" r="13" fill="${fill}" stroke="${strk}" stroke-width="1.6"/>
              <circle cx="-4" cy="-4" r="1.8" fill="#fff"/><circle cx="4" cy="-4" r="1.8" fill="#fff"/>
              ${lbl ? `<text x="0" y="23" text-anchor="middle" fill="#fde047" font-size="11" font-weight="900" style="direction:ltr">${lbl}</text>` : ''}
            </g>`;
          }

          let penSvg = '';
          const shown = babies.slice(-18);
          shown.forEach((b, i) => {
            const rx = 315 + (i % 6) * 74;
            const ry = 104 + Math.floor(i / 6) * 58;
            penSvg += rabbit(rx, ry, b === 'B', b === 'B' ? 'Bb' : 'bb');
          });

          el.querySelector('#m7bTcSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">لێکدانی تاقیکاری (Testcross — شێوە ٧-١٠): دیاریکردنی بۆماوەبابەتی نادیار (BB یان Bb)</text>

            <!-- Left Parents Box -->
            <rect x="24" y="46" width="234" height="224" rx="14" fill="#0f172a" stroke="#334155"/>
            <text x="141" y="70" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="900">باوانەکان (زاڵی نادیار × بەزیو)</text>
            ${rabbit(86, 128, true, 'B? (ڕەش)')}
            <text x="141" y="132" text-anchor="middle" fill="#fbbf24" font-size="18" font-weight="900">×</text>
            ${rabbit(196, 128, false, 'bb (قاوەیی)')}
            ${pill(141, 198, 206, 26, `کۆی وەچەکان: ${babies.length}`, '#1e293b', '#38bdf8', '#e0f2fe', 11)}
            ${pill(141, 236, 206, 28, `ڕەش: ${blk}  •  قاوەیی: ${brn}`, brn > 0 ? '#7c2d12' : '#064e3b', brn > 0 ? '#fbbf24' : '#34d399', '#fff', 11.5)}

            <!-- Right Offspring Pen -->
            <rect x="274" y="46" width="502" height="224" rx="14" fill="#060d19" stroke="#334155"/>
            <text x="525" y="68" text-anchor="middle" fill="#94a3b8" font-size="11.5" font-weight="800">وەچە پەیدابووەکان (کلیک لە «بەرهەمهێنانی وەچە» بکە و بزانە باوانەکە BBـە یان Bb!)</text>
            ${babies.length === 0 ? `<text x="525" y="164" text-anchor="middle" fill="#64748b" font-size="13" font-weight="700">هێشتا هیچ وەچەیەک بەرهەم نەهاتووە — کرتە لە دوگمەکان بکە 🐇</text>` : penSvg}
          `;

          el.querySelector('#m7bTcNarr').innerHTML = guessMsg || (brn > 0
            ? `🔎 <strong>بەڵگەی یەکلاکەرەوە دۆزرایەوە!</strong> تەنانەت دەرکەوتنی <strong>${brn} وەچەی قاوەیی (bb)</strong> دڵنیامان دەکاتەوە کە باوانە ڕەشە نادیارەکە ئەلیلی <code>b</code>ـی هەیە ← کەواتە دووڕەگە (<strong>Bb</strong>)! ئێستا بڕیارەکەت بدە!`
            : babies.length >= 6
              ? `🔎 هەموو <strong>${blk} وەچەکە</strong> ڕەشن و هیچ قاوەیییەک دەرنەکەوت! بە ئەگەری زۆر بەرز باوانەکە یەکڕەگی زاڵە (<strong>BB</strong>) — تاقیبکەرەوە و بڕیارەکەت بدە!`
              : '💡 <strong>یاسای لێکدانی تاقیکاری (شێوە ٧-١٠):</strong> بۆ زانینی بۆماوەبابەتی تاکێکی ڕووخسار زاڵ (<code>B?</code>)، لەگەڵ تاکێکی <u>یەکڕەگی بەزیو (<code>bb</code>)</u> جووتی دەکەین. (هەرگیز پێویست ناکات تاقیکاری بۆ قاوەیی بکرێت چونکە بە دڵنیاییەوە <code>bb</code>ـیە!).');
        }

        function drawMeiosis() {
          // 0..0.35 metaphase alignment, 0.35..0.75 anaphase separation, 0.75..1.0 gametes formed
          const sep = Math.max(0, Math.min(1, (meiosisT - 0.25) / 0.55));
          const leftShift = -sep * 118;
          const rightShift = sep * 118;

          // Alignment 0: Left gets A + B, Right gets a + b -> AB, ab
          // Alignment 1: Left gets A + b, Right gets a + B -> Ab, aB
          const topLeft = 'A', topRight = 'a';
          const botLeft = linkedTrap ? 'B' : (alignMode === 0 ? 'B' : 'b');
          const botRight = linkedTrap ? 'b' : (alignMode === 0 ? 'b' : 'B');
          const gL = topLeft + botLeft;
          const gR = topRight + botRight;

          function chromo(x, y, h, col, label, label2) {
            return `<g transform="translate(${x.toFixed(1)},${y})">
              <rect x="-9" y="${-h / 2}" width="18" height="${h}" rx="9" fill="${col}" stroke="#fff" stroke-width="1.6"/>
              <text x="0" y="${label2 ? -h / 5 : 4}" text-anchor="middle" fill="#04131a" font-size="12" font-weight="900">${label}</text>
              ${label2 ? `<text x="0" y="${h / 3}" text-anchor="middle" fill="#04131a" font-size="12" font-weight="900">${label2}</text>` : ''}
            </g>`;
          }

          el.querySelector('#m7bMeiSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">
              ${linkedTrap ? '⚠️ تەڵەی وزاری: ئەگەر هەردوو بۆهێڵ لەسەر هەمان کرۆمۆسۆم بن (بەستراو) ← دابەشبوونی سەربەخۆ ڕوونادات!' : 'یاسای دابەشکردنی سەربەخۆ لە کەمەدابەشبووندا (شێوە ٧-٥) — AaBb ← ٤ گەمیتی یەکسان (2² = 4)'}
            </text>

            <!-- Cell outline -->
            <ellipse cx="265" cy="166" rx="225" ry="118" fill="#060d19" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="7,4"/>
            <line x1="265" y1="54" x2="265" y2="278" stroke="#334155" stroke-dasharray="4,4"/>
            <text x="265" y="68" text-anchor="middle" fill="#94a3b8" font-size="11" font-weight="800">${sep < 0.2 ? 'ڕیزبوونی کرۆمۆسۆمەکان لە ناوەڕاستدا (کەمەدابەشبوون)' : 'جیابوونەوەی سەربەخۆی کرۆمۆسۆمە لێکچووەکان'}</text>

            <!-- Long Chromosome Pair (A / a) or Linked (AB / ab) -->
            ${linkedTrap
              ? chromo(240 + leftShift, 166, 118, '#38bdf8', 'A', 'B') + chromo(290 + rightShift, 166, 118, '#fb7185', 'a', 'b')
              : chromo(240 + leftShift, 122, 74, '#38bdf8', topLeft) +
                chromo(290 + rightShift, 122, 74, '#fb7185', topRight) +
                chromo(240 + leftShift, 214, 48, botLeft === 'B' ? '#34d399' : '#fbbf24', botLeft) +
                chromo(290 + rightShift, 214, 48, botRight === 'B' ? '#34d399' : '#fbbf24', botRight)
            }

            <!-- Live resulting gametes on poles -->
            ${sep > 0.65 ? pill(122, 266, 98, 26, `گەمیت: ${gL}`, '#064e3b', '#34d399', '#d1fae5', 12) : ''}
            ${sep > 0.65 ? pill(408, 266, 98, 26, `گەمیت: ${gR}`, '#881337', '#fb7185', '#ffe4e6', 12) : ''}

            <!-- Right Summary Box: All 4 Gametes (25% each) -->
            <rect x="514" y="48" width="262" height="236" rx="14" fill="#0f172a" stroke="#334155"/>
            <text x="645" y="72" text-anchor="middle" fill="#fde047" font-size="12.5" font-weight="900">گەمیتە پەیدابووەکانی AaBb</text>
            <text x="645" y="92" text-anchor="middle" fill="#94a3b8" font-size="11">یاسای ژمارەی گەمیت: 2ⁿ = ${linkedTrap ? 'تەنها ٢ جۆر!' : '2² = 4 جۆر'}</text>

            ${pill(582, 134, 108, 34, linkedTrap ? 'AB (50%)' : 'AB (25%)', alignMode === 0 || linkedTrap ? '#065f46' : '#1e293b', '#34d399', '#fff', 12)}
            ${pill(708, 134, 108, 34, linkedTrap ? 'ab (50%)' : 'ab (25%)', alignMode === 0 || linkedTrap ? '#065f46' : '#1e293b', '#34d399', '#fff', 12)}
            ${pill(582, 186, 108, 34, linkedTrap ? 'Ab (0% ❌)' : 'Ab (25%)', !linkedTrap && alignMode === 1 ? '#0c4a6e' : '#1e293b', linkedTrap ? '#ef4444' : '#38bdf8', '#fff', 12)}
            ${pill(708, 186, 108, 34, linkedTrap ? 'aB (0% ❌)' : 'aB (25%)', !linkedTrap && alignMode === 1 ? '#0c4a6e' : '#1e293b', linkedTrap ? '#ef4444' : '#38bdf8', '#fff', 12)}

            <text x="645" y="238" text-anchor="middle" fill="#e2e8f0" font-size="10.8" font-weight="700">
              ${linkedTrap ? 'مەرجی یاسای دووەمی مەندل:' : 'ڕێکخستنی ١ (٥٠٪) + ڕێکخستنی ٢ (٥٠٪)'}
            </text>
            <text x="645" y="258" text-anchor="middle" fill="#fbbf24" font-size="10.8" font-weight="800">
              ${linkedTrap ? 'دەبێت لەسەر کرۆمۆسۆمی جیاواز بن!' : 'هەر گەمیتێک یەک ئەلیل لە هەر سیفەتێک وەردەگرێت'}
            </text>
          `;

          el.querySelector('#m7bMeiNarr').innerHTML = linkedTrap
            ? '⚠️ <strong>تەڵەی کتێب و وزاری:</strong> یاسای دابەشکردنی سەربەخۆ <u>تەنها لەسەر ئەو بۆهێڵانە جێبەجێ دەبێت کە دەکەونە سەر کرۆمۆسۆمە جیاکان</u>! ئەگەر لەسەر هەمان کرۆمۆسۆم بن، پێکەوە دەگوازرێنەوە و تەنها AB و ab دروستدەبن.'
            : '🔀 <strong>یاسای دووەمی مەندل (دابەشکردنی سەربەخۆ — شێوە ٧-٥):</strong> لە کەمەدابەشبووندا، جووتە کرۆمۆسۆمی درێژ (A/a) و جووتە کرۆمۆسۆمی کورت (B/b) بە هەڕەمەکی و سەربەخۆ دابەش دەبن ← بە ئەگەری یەکسان <strong>٤ جۆر گەمیت (25% هەریەکە: AB, Ab, aB, ab)</strong> پەیدادەبن!';
        }

        function drawBlood() {
          // 1. MN Codominance
          const g1 = [mnP1[0], mnP1[1]];
          const g2 = [mnP2[0], mnP2[1]];
          const mnCnt = { MM: 0, MN: 0, NN: 0 };
          g1.forEach(a => g2.forEach(b => {
            const k = [a, b].sort().join('');
            mnCnt[k]++;
          }));

          function rbcCell(cx, cy, type) {
            const hasM = type.includes('M');
            const hasN = type.includes('N');
            const hasA = type === 'A' || type === 'AB';
            const hasB = type === 'B' || type === 'AB';
            let markers = '';
            const count = 8;
            for (let i = 0; i < count; i++) {
              const ang = (i / count) * Math.PI * 2;
              const mx = cx + Math.cos(ang) * 32;
              const my = cy + Math.sin(ang) * 32;
              if (hasM && (!hasN || i % 2 === 0)) markers += `<polygon points="${mx},${my - 6} ${mx - 5},${my + 4} ${mx + 5},${my + 4}" fill="#38bdf8"/>`;
              if (hasN && (!hasM || i % 2 === 1)) markers += `<circle cx="${mx}" cy="${my}" r="4.8" fill="#fbbf24"/>`;
              if (hasA && (!hasB || i % 2 === 0)) markers += `<polygon points="${mx},${my - 6} ${mx - 5},${my + 4} ${mx + 5},${my + 4}" fill="#34d399"/>`;
              if (hasB && (!hasA || i % 2 === 1)) markers += `<circle cx="${mx}" cy="${my}" r="4.8" fill="#c084fc"/>`;
            }
            return `<g><circle cx="${cx}" cy="${cy}" r="27" fill="#991b1b" stroke="#fca5a5" stroke-width="2"/>${markers}
              <text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#fff" font-size="12" font-weight="900">${type}</text></g>`;
          }

          el.querySelector('#m7bMnSvg').innerHTML = `
            <text x="180" y="18" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="800">گەردەکانی M (سێگۆشە شین) و N (بازنە زەرد) بێ تێکەڵبوون!</text>
            ${rbcCell(68, 92, 'M')}
            ${rbcCell(180, 92, 'MN')}
            ${rbcCell(292, 92, 'N')}
            <text x="68" y="154" text-anchor="middle" fill="#38bdf8" font-size="12" font-weight="900">M: ${mnCnt.MM * 25}%</text>
            <text x="180" y="154" text-anchor="middle" fill="#4ade80" font-size="12" font-weight="900">MN: ${mnCnt.MN * 25}%</text>
            <text x="292" y="154" text-anchor="middle" fill="#fbbf24" font-size="12" font-weight="900">N: ${mnCnt.NN * 25}%</text>
          `;
          el.querySelector('#m7bMnRes').innerHTML = `بۆماوەبابەت = ڕووخسارەبابەت: <strong>${mnCnt.MM}/4 M</strong> (LᴹLᴹ) • <strong>${mnCnt.MN}/4 MN</strong> (LᴹLᴺ) • <strong>${mnCnt.NN}/4 N</strong> (LᴺLᴺ)`;

          // 2. ABO Blood group
          const a1 = [aboP1[0], aboP1[1]];
          const a2 = [aboP2[0], aboP2[1]];
          const aboP = { A: 0, B: 0, AB: 0, O: 0 };
          a1.forEach(x => a2.forEach(y => {
            const pair = [x, y].sort().join('');
            if (pair === 'AB') aboP.AB++;
            else if (pair === 'AA' || pair === 'Ai') aboP.A++;
            else if (pair === 'BB' || pair === 'Bi') aboP.B++;
            else aboP.O++;
          }));

          el.querySelector('#m7bAboSvg').innerHTML = `
            <text x="180" y="18" text-anchor="middle" fill="#cbd5e1" font-size="11.5" font-weight="800">Iᴬ و Iᴮ هاوزاڵن (AB) • هەردووکیان زاڵن بەسەر i (O)</text>
            ${rbcCell(50, 92, 'A')}
            ${rbcCell(136, 92, 'B')}
            ${rbcCell(224, 92, 'AB')}
            ${rbcCell(310, 92, 'O')}
            <text x="50" y="154" text-anchor="middle" fill="#34d399" font-size="12" font-weight="900">A: ${aboP.A * 25}%</text>
            <text x="136" y="154" text-anchor="middle" fill="#c084fc" font-size="12" font-weight="900">B: ${aboP.B * 25}%</text>
            <text x="224" y="154" text-anchor="middle" fill="#fde047" font-size="12" font-weight="900">AB: ${aboP.AB * 25}%</text>
            <text x="310" y="154" text-anchor="middle" fill="#94a3b8" font-size="12" font-weight="900">O: ${aboP.O * 25}%</text>
          `;
          el.querySelector('#m7bAboRes').innerHTML = `ئەنجامی نەوەکان: <strong>A (${aboP.A * 25}%)</strong> • <strong>B (${aboP.B * 25}%)</strong> • <strong>AB (${aboP.AB * 25}%)</strong> • <strong>O (${aboP.O * 25}%)</strong>`;

          el.querySelector('#m7bBloodNarr').innerHTML = '🩸 <strong>جیاوازیی هاوزاڵبوون (Codominance) لە زاڵبوونی ناتەواو:</strong> لە هاوزاڵبووندا (وەک کۆمەڵەی خوێنی <strong>MN</strong> بە ئەلیلەکانی LᴹLᴺ، و کۆمەڵەی <strong>AB</strong> بە IᴬIᴮ)، <u>هەردوو ئەلیلەکە بە تەواوی و بێ هیچ تێکەڵبوونێک</u> لەسەر پەردەی خڕۆکە سوورەکان دەردەکەون! لە هەموو لێکدانێکی هاوزاڵبوونی MNـدا ڕێژەی بۆماوەبابەت یەکسانە بە ڕێژەی ڕووخسارەبابەت (١:٢:١).';
        }

        function breed(n) {
          guessMsg = '';
          for (let i = 0; i < n; i++) {
            const allele = secret === 'BB' ? 'B' : (Math.random() < 0.5 ? 'B' : 'b');
            babies.push(allele);
          }
          drawTestcross();
        }

        function tick() {
          if (!el.isConnected) { cancelAnimationFrame(rafId); rafId = null; return; }
          if (tab === 'meiosis' && meiosisPlaying) {
            meiosisT += 0.008;
            if (meiosisT >= 1) {
              meiosisT = 0;
              if (!linkedTrap) alignMode = alignMode === 0 ? 1 : 0;
            }
            drawMeiosis();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m7bT1').onclick = () => { tab = 'testcross'; syncTabs(); drawTestcross(); };
        el.querySelector('#m7bT2').onclick = () => { tab = 'meiosis'; syncTabs(); drawMeiosis(); };
        el.querySelector('#m7bT3').onclick = () => { tab = 'blood'; syncTabs(); drawBlood(); };
        el.querySelector('#m7bBreed1').onclick = () => breed(1);
        el.querySelector('#m7bBreed10').onclick = () => breed(10);
        el.querySelector('#m7bGuessBB').onclick = () => {
          guessMsg = secret === 'BB'
            ? '🎉 <strong>ئافەرین! وەڵامەکەت ڕاستە!</strong> باوانە نادیارەکە <strong>BB</strong> بوو (زاڵی یەکڕەگ) ← بۆیە ١٠٠٪ـی وەچەکان ڕەش (Bb) دەردەچن!'
            : '❌ <strong>بەهەڵەدا چوویت!</strong> باوانە نادیارەکە لە ڕاستیدا <strong>Bb</strong> بوو (دووڕەگ)! وەچەی زیاتر بەرهەم بهێنە تا کەروێشکی قاوەیی (bb) ببینی!';
          drawTestcross();
        };
        el.querySelector('#m7bGuessBb').onclick = () => {
          guessMsg = secret === 'Bb'
            ? '🎉 <strong>ئافەرین! وەڵامەکەت ڕاستە!</strong> باوانە نادیارەکە <strong>Bb</strong> بوو (زاڵی دووڕەگ) ← ڕێژەی چاوەڕوانکراوی Bb × bb بریتییە لە ٥٠٪ ڕەش (Bb) : ٥٠٪ قاوەیی (bb)!'
            : '❌ <strong>نا، هێشتا هیچ قاوەیییەک نییە!</strong> باوانە نادیارەکە لە ڕاستیدا <strong>BB</strong> بوو (زاڵی یەکڕەگ) ← هەرگیز وەچەی قاوەیی (bb) نادات!';
          drawTestcross();
        };
        el.querySelector('#m7bNewMys').onclick = () => {
          secret = Math.random() < 0.5 ? 'BB' : 'Bb';
          babies = [];
          guessMsg = '🎲 کەروێشکێکی ڕەشی نادیاری نوێ (B?) ئامادە کرا! کلیک لە «بەرهەمهێنانی وەچە» بکە بۆ دۆزینەوەی بۆماوەبابەتەکەی.';
          drawTestcross();
        };

        el.querySelector('#m7bMPlay').onclick = (e) => {
          meiosisPlaying = !meiosisPlaying;
          e.target.textContent = meiosisPlaying ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m7bMAl0').onclick = () => { alignMode = 0; meiosisT = 0.85; meiosisPlaying = false; el.querySelector('#m7bMPlay').textContent = '▶️ کارپێکردن'; drawMeiosis(); };
        el.querySelector('#m7bMAl1').onclick = () => { alignMode = 1; meiosisT = 0.85; meiosisPlaying = false; el.querySelector('#m7bMPlay').textContent = '▶️ کارپێکردن'; drawMeiosis(); };
        el.querySelector('#m7bMLink').onclick = (e) => {
          linkedTrap = !linkedTrap;
          e.target.classList.toggle('btn-warn', linkedTrap);
          meiosisT = 0.85;
          drawMeiosis();
        };

        el.querySelector('#m7bMn1').onchange = (e) => { mnP1 = e.target.value; drawBlood(); };
        el.querySelector('#m7bMn2').onchange = (e) => { mnP2 = e.target.value; drawBlood(); };
        el.querySelector('#m7bAbo1').onchange = (e) => { aboP1 = e.target.value; drawBlood(); };
        el.querySelector('#m7bAbo2').onchange = (e) => { aboP2 = e.target.value; drawBlood(); };

        syncTabs();
        drawTestcross();
        drawMeiosis();
        drawBlood();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => { if (rafId) { cancelAnimationFrame(rafId); rafId = null; } });
      }
    },

    // =========================================================================
    // LAB 8B (CH 8): LIVE DNA REPLICATION FORK & UV THYMINE DIMER EXCISION REPAIR
    // =========================================================================
    {
      id: 'motion-8b',
      chapter: 8,
      icon: '🧬',
      title: 'دوو هێندبوونی DNA و چاککردنەوەی تیشکی UV',
      subtitle: 'Live DNA Replication Fork (Helicase, Leading/Lagging, Ligase, Proofreading) & UV Thymine Dimer Repair',
      mount: function (el) {
        let tab = 'fork'; // 'fork' | 'uv'
        let forkP = 0.55; // 0.1..0.95 unzip progress
        let forkPlaying = true;
        let errorMode = 0; // 0=normal, 1=A-C error shown, 2=proofread fixed to A-T
        let uvStep = 0; // 0=healthy, 1=UV dimer, 2=nuclease cut, 3=polymerase fill, 4=ligase seal
        let photoMode = false;
        let uvTimer = null;
        let rafId = null;

        const topSeq = ['A', 'T', 'G', 'C', 'C', 'A', 'T', 'G', 'A', 'C', 'G', 'T'];
        const comp = { A: 'T', T: 'A', C: 'G', G: 'C' };

        el.innerHTML = `
          <div class="motion-canvas-box">
            <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
              <button class="btn btn-sm btn-primary" id="m8bT1">⚡ دووڕێیانی دووهێندبوونی DNA (شێوە ٨-٩ و ٨-١٠)</button>
              <button class="btn btn-sm" id="m8bT2">☀️ تیشکی UV ← جووتە ثایمین و چاکسازیی ڕیشەکێشان (ل ١٥٣)</button>
            </div>

            <!-- TAB 1: REPLICATION FORK -->
            <div id="m8bP1">
              <svg id="m8bForkSvg" viewBox="0 0 800 325" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m8bFPlay">⏸️ وەستاندن</button>
                <label style="display:flex;align-items:center;gap:8px;font-size:.82rem;color:#cbd5e1;flex-wrap:wrap">
                  پێشکەوتنی هیلیکێز:
                  <input type="range" id="m8bFSlider" min="15" max="95" value="55" style="width:155px"/>
                  <span id="m8bFPct" style="color:#38bdf8;font-weight:900">55%</span>
                </label>
                <button class="btn btn-warn btn-sm" id="m8bErrBtn">⚠️ هەڵەی جووتبوون (A–C) و چاکسازی پەڵمەرە</button>
              </div>
              <div class="motion-narration" id="m8bForkNarr"></div>
            </div>

            <!-- TAB 2: UV THYMINE DIMER & EXCISION REPAIR -->
            <div id="m8bP2" style="display:none">
              <svg id="m8bUvSvg" viewBox="0 0 800 315" style="width:100%;height:auto;display:block;background:#091122;border-radius:12px;border:1px solid #1e293b"></svg>
              <div class="motion-controls">
                <button class="btn btn-primary btn-sm" id="m8bUvNext">⏭️ هەنگاوی دواتر (0→4)</button>
                <button class="btn btn-sm" id="m8bUvAuto">▶️ نمایشی خۆکار</button>
                ${['٠. ساغ', '١. UV و گرێی T-T', '٢. بڕین (Nuclease)', '٣. پڕکردنەوە (Polymerase)', '٤. بەستنەوە (Ligase)'].map((lbl, idx) => `<button class="btn btn-sm m8b-uvb" data-s="${idx}">${lbl}</button>`).join('')}
                <button class="btn btn-purple btn-sm" id="m8bPhotoBtn">✨ بەراورد: ئەنزیمی فۆتۆلایز</button>
              </div>
              <div class="motion-narration" id="m8bUvNarr"></div>
            </div>
          </div>
        `;

        function syncTabs() {
          el.querySelector('#m8bP1').style.display = tab === 'fork' ? '' : 'none';
          el.querySelector('#m8bP2').style.display = tab === 'uv' ? '' : 'none';
          el.querySelector('#m8bT1').classList.toggle('btn-primary', tab === 'fork');
          el.querySelector('#m8bT2').classList.toggle('btn-primary', tab === 'uv');
        }

        function drawFork() {
          // Fork vertex moves LEFT -> RIGHT from x=210 to x=620
          const forkX = 180 + forkP * 440;
          const unzippedCount = Math.floor(forkP * topSeq.length);

          let basesSvg = '';
          for (let i = 0; i < topSeq.length; i++) {
            const bx = 92 + i * 54;
            const bTop = topSeq[i];
            const bBot = comp[bTop];
            const isUnzipped = bx < forkX - 10;

            if (!isUnzipped) {
              // Zipped double helix on the right
              const hb = (bTop === 'A' || bTop === 'T') ? 2 : 3;
              let hLines = '';
              for (let h = 0; h < hb; h++) {
                const lx = bx - (hb - 1) * 3.5 + h * 7;
                hLines += `<line x1="${lx}" y1="150" x2="${lx}" y2="178" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="3,2"/>`;
              }
              basesSvg += `${hLines}
                <rect x="${bx - 13}" y="128" width="26" height="22" rx="6" fill="#1d4ed8" stroke="#93c5fd"/><text x="${bx}" y="143" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">${bTop}</text>
                <rect x="${bx - 13}" y="178" width="26" height="22" rx="6" fill="#1d4ed8" stroke="#93c5fd"/><text x="${bx}" y="193" text-anchor="middle" fill="#fff" font-size="11" font-weight="900">${bBot}</text>`;
            } else {
              // Unzipped Y branches!
              const spread = Math.min(72, (forkX - bx) * 0.42);
              const yT = 138 - spread; // original top strand (3'->5')
              const yB = 190 + spread; // original bottom strand (5'->3')

              // Original Parental Strands (Blue)
              basesSvg += `<rect x="${bx - 12}" y="${yT - 11}" width="24" height="21" rx="6" fill="#1d4ed8" stroke="#93c5fd"/><text x="${bx}" y="${yT + 4}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${bTop}</text>`;
              basesSvg += `<rect x="${bx - 12}" y="${yB - 10}" width="24" height="21" rx="6" fill="#1d4ed8" stroke="#93c5fd"/><text x="${bx}" y="${yB + 5}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${bBot}</text>`;

              // New Leading Strand (Green, continuous 5'->3' along TOP parental strand)
              if (bx < forkX - 38) {
                const isErrSite = (i === 0 && errorMode === 1);
                const newBase = isErrSite ? 'C' : bBot;
                const fillNew = isErrSite ? '#ef4444' : '#059669';
                basesSvg += `<line x1="${bx}" y1="${yT + 10}" x2="${bx}" y2="${yT + 26}" stroke="${isErrSite ? '#ef4444' : '#6ee7b7'}" stroke-dasharray="3,2" stroke-width="1.8"/>
                  <rect x="${bx - 12}" y="${yT + 26}" width="24" height="21" rx="6" fill="${fillNew}" stroke="${isErrSite ? '#fde047' : '#6ee7b7'}" stroke-width="${isErrSite ? 2.4 : 1.2}"/>
                  <text x="${bx}" y="${yT + 41}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${newBase}</text>`;
              }

              // New Lagging Strand (Gold Okazaki fragments along BOTTOM parental strand, with visible gap between fragments!)
              if (bx < forkX - 50) {
                const isGapEdge = (i === 3 || i === 7);
                basesSvg += `<line x1="${bx}" y1="${yB - 10}" x2="${bx}" y2="${yB - 26}" stroke="#fde047" stroke-dasharray="3,2" stroke-width="1.6"/>
                  <rect x="${bx - 12}" y="${yB - 47}" width="24" height="21" rx="6" fill="#d97706" stroke="#fde68a" stroke-width="1.2"/>
                  <text x="${bx}" y="${yB - 32}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="900">${bTop}</text>`;
                if (isGapEdge) {
                  // DNA Ligase glowing seal on Okazaki gap
                  basesSvg += `<circle cx="${bx + 27}" cy="${yB - 36}" r="9" fill="#a855f7" stroke="#f5d0fe" stroke-width="1.8"/>
                    <text x="${bx + 27}" y="${yB - 33}" text-anchor="middle" fill="#fff" font-size="7.5" font-weight="900">Lig</text>`;
                }
              }
            }
          }

          el.querySelector('#m8bForkSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="#e2e8f0" font-size="14" font-weight="900">دووڕێیانی دووهێندبوونی DNA (نیوە پارێزراو: ١ زنجیرەی بنەڕەتی شین + ١ زنجیرەی نوێ)</text>

            <!-- Backbone Curves -->
            <path d="M72,66 L${Math.max(120, forkX - 160)},66 Q${forkX - 60},66 ${forkX},138 L742,138" fill="none" stroke="#3b82f6" stroke-width="4"/>
            <path d="M72,262 L${Math.max(120, forkX - 160)},262 Q${forkX - 60},262 ${forkX},190 L742,190" fill="none" stroke="#3b82f6" stroke-width="4"/>

            <!-- Leading new strand backbone (continuous green) -->
            ${forkX > 220 ? `<path d="M76,102 L${forkX - 50},102" fill="none" stroke="#10b981" stroke-width="4.5" stroke-linecap="round"/>` : ''}
            <!-- Lagging new strand Okazaki fragments (dashed amber segments) -->
            ${forkX > 240 ? `<path d="M76,226 L${forkX - 64},226" fill="none" stroke="#f59e0b" stroke-width="4.5" stroke-dasharray="92,16" stroke-linecap="round"/>` : ''}

            ${basesSvg}

            <!-- Helicase Enzyme Wedge at Fork Vertex -->
            <polygon points="${forkX - 24},164 ${forkX + 22},132 ${forkX + 22},196" fill="#f43f5e" stroke="#fda4af" stroke-width="2.5"/>
            <text x="${forkX + 5}" y="168" text-anchor="middle" fill="#fff" font-size="10" font-weight="900">هیلیکێز</text>

            <!-- Two DNA Polymerases -->
            ${forkX > 235 ? `
              <ellipse cx="${forkX - 62}" cy="102" rx="34" ry="15" fill="#065f46" stroke="#34d399" stroke-width="2"/>
              <text x="${forkX - 62}" y="106" text-anchor="middle" fill="#d1fae5" font-size="9.5" font-weight="900">پەڵمەرە →</text>
              <ellipse cx="${forkX - 78}" cy="226" rx="34" ry="15" fill="#78350f" stroke="#fbbf24" stroke-width="2"/>
              <text x="${forkX - 78}" y="230" text-anchor="middle" fill="#fef3c7" font-size="9.5" font-weight="900">← پەڵمەرە</text>
            ` : ''}

            <!-- Polarity 5' / 3' labels -->
            <text x="52" y="70" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="900">3'</text>
            <text x="52" y="106" text-anchor="middle" fill="#34d399" font-size="11" font-weight="900">5'</text>
            <text x="52" y="230" text-anchor="middle" fill="#fbbf24" font-size="11" font-weight="900">3'</text>
            <text x="52" y="266" text-anchor="middle" fill="#93c5fd" font-size="11" font-weight="900">5'</text>

            <!-- Clear Bottom Legend Pills -->
            ${pill(144, 302, 240, 26, 'زنجیرەی پێشڕەو (5\'→3\' بەردەوام، بێ کەلێن)', '#064e3b', '#10b981', '#d1fae5', 10.5)}
            ${pill(416, 302, 268, 26, 'زنجیرەی دواکەوتوو (پچڕپچڕ + بەستەری DNA)', '#78350f', '#f59e0b', '#fef3c7', 10.5)}
            ${pill(674, 302, 206, 26, `کرانەوەی بەندی H: ${unzippedCount}/${topSeq.length}`, '#1e293b', '#f43f5e', '#fecdd3', 10.5)}
          `;

          el.querySelector('#m8bFSlider').value = Math.round(forkP * 100);
          el.querySelector('#m8bFPct').textContent = `${Math.round(forkP * 100)}%`;

          el.querySelector('#m8bForkNarr').innerHTML = errorMode === 1
            ? '⚠️ <strong>هەڵەی جووتبوون (A لەگەڵ C!):</strong> سەرنج بدە لە سەرەتای زنجیرەی پێشڕەودا <code>C</code> بە هەڵە لە بەرامبەر <code>A</code> دانراوە! کلیک لە دوگمەی چاکسازی بکەرەوە تا ئەنزیمی <strong>پەڵمەرەی DNA</strong> بە وردبینی (Proofreading) لایببات و بیگۆڕێت بە <code>T</code>!'
            : errorMode === 2
              ? '✅ <strong>چاکسازی (وردبینیی پەڵمەرەی DNA — شێوە ٨-١٠):</strong> پەڵمەرەی DNA هەڵەی <code>C</code>ـی لابرد و <code>T</code>ـی دروستی لە بەرامبەر <code>A</code> دانا! بەهۆی ئەم وردبینییەوە تەنها <strong>١ هەڵە لە هەر ١ ملیار جووتە نیوکلیۆتایددا</strong> دەمێنێتەوە!'
              : '⚡ <strong>سێ ئەنزیمەکەی دووهێندبوونی DNA:</strong> (١) <strong>هیلیکێز</strong> بەندە هایدرۆجینییەکان هەڵدەوەشێنێت (٢ بەند لە A=T، ٣ بەند لە G≡C) و دووڕێیانی شێوە Y دروستدەکات. (٢) <strong>دوو پەڵمەرەی DNA</strong> زنجیرەی نوێ بە ئاراستەی 5\'→3\' دروستدەکەن (بەردەوام بەرەو دووڕێیان + پچڕپچڕ بە پێچەوانە). (٣) <strong>بەستەری DNA (Ligase)</strong> تەنها کەلێنەکانی زنجیرە پچڕپچڕەکە پێکەوە دەبەستێتەوە!';
        }

        function drawUv() {
          const uvNarrs = [
            '🧬 <strong>قۆناغی ٠ (DNAـی ساغی خانەی پێست):</strong> دوو تفتی ثایمین (<code>T</code> و <code>T</code>) لەسەر هەمان زنجیرە بە شێوەی ئاسایی لەگەڵ <code>A</code> و <code>A</code>ـی بەرامبەر جووت بوون و هیچ گرێیەک نییە.',
            '☀️ <strong>قۆناغی ١ (تیشکی سەروو وەنەوشەیی UV — شێرپەنجەی پێست، ل ١٥٣):</strong> تیشکی UV دەبێتە هۆی پێکەوەبەستنی دوو ثایمینی هاوسێ بە بەندی هاوبەش ← <strong>جووتە ثایمینی بەیەکەوە بەستراو (Thymine Dimer)</strong> دروست دەبێت و <u>گرێ / پێچۆکە (Kink)</u> لە DNA پەیدادەکات کە ڕێگری لە دووهێندبوون و لەبەرگرتنەوە دەکات!',
            '✂️ <strong>قۆناغی ٢ (چاکسازیی ڕیشەکێشان — بڕین / Nuclease):</strong> لە خانەکانی پێستی مرۆڤدا، ئەنزیمە بڕەرەکانی ڕیشەکێشان شوێنی گرێکە دەناسنەوە و ئەو پارچە تێکچووەی جووتە ثایمینەکە دەبڕن و لایدەبەن.',
            '🧱 <strong>قۆناغی ٣ (پڕکردنەوە — پەڵمەرەی DNA):</strong> ئەنزیمی پەڵمەرەی DNA زنجیرە ساغەکەی بەرامبەر (<code>A—A</code>) وەک قاڵب بەکاردێنێت و نیوکلیۆتایدە ساغەکانی ثایمین (<code>T—T</code>) دادەنێتەوە.',
            '🔗 <strong>قۆناغی ٤ (پێکەوەبەستنەوە — بەستەری DNA):</strong> ئەنزیمی بەستەری DNA (Ligase) کەلێنە هاوبەشەکان دەبەستێتەوە و گەردی DNA بە تەواوی ساغ دەبێتەوە!'
          ];

          const basesT = ['G', 'A', 'T', 'T', 'C', 'G', 'A'];
          const basesB = ['C', 'T', 'A', 'A', 'G', 'C', 'T'];
          let dnaSvg = '';

          for (let i = 0; i < basesT.length; i++) {
            const x = 135 + i * 88;
            const isTT = (i === 2 || i === 3);
            const isCutZone = (i >= 1 && i <= 4);
            const kinkY = (uvStep === 1 && isTT) ? -22 : 0;
            const cutLift = (uvStep === 2 && isCutZone) ? -62 : 0;
            const showTop = !(uvStep === 2 && isCutZone);
            const topColor = (uvStep === 1 && isTT) ? '#ef4444' : (uvStep >= 3 && isCutZone) ? '#10b981' : '#1d4ed8';

            // Bottom intact template strand ALWAYS present
            dnaSvg += `<rect x="${x - 18}" y="206" width="36" height="28" rx="7" fill="#1e3a8a" stroke="#60a5fa" stroke-width="1.8"/>
              <text x="${x}" y="225" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">${basesB[i]}</text>`;

            // H-bonds (broken at dimer or cut)
            if (showTop && !(uvStep === 1 && isTT)) {
              dnaSvg += `<line x1="${x}" y1="156" x2="${x}" y2="206" stroke="#64748b" stroke-width="2" stroke-dasharray="4,3"/>`;
            }

            // Top strand base
            if (showTop) {
              dnaSvg += `<rect x="${x - 18}" y="${128 + kinkY}" width="36" height="28" rx="7" fill="${topColor}" stroke="${uvStep === 1 && isTT ? '#fde047' : '#93c5fd'}" stroke-width="2"/>
                <text x="${x}" y="${147 + kinkY}" text-anchor="middle" fill="#fff" font-size="13" font-weight="900">${basesT[i]}</text>`;
            } else {
              // Excised piece floating away in step 2!
              dnaSvg += `<g opacity="0.65"><rect x="${x - 16}" y="${128 + cutLift}" width="32" height="24" rx="6" fill="#7f1d1d" stroke="#fca5a5" stroke-dasharray="3,2"/>
                <text x="${x}" y="${144 + cutLift}" text-anchor="middle" fill="#fecaca" font-size="11.5" font-weight="900">${basesT[i]}</text></g>`;
            }
          }

          // Backbone lines
          const topBackPath = uvStep === 1
            ? 'M80,128 L266,128 Q355,86 442,128 L720,128'
            : uvStep === 2
              ? 'M80,128 L190,128 M535,128 L720,128'
              : 'M80,128 L720,128';

          el.querySelector('#m8bUvSvg').innerHTML = `
            <text x="400" y="24" text-anchor="middle" fill="${uvStep === 1 ? '#fca5a5' : '#e2e8f0'}" font-size="14" font-weight="900">
              ${photoMode ? '✨ ئەنزیمی فۆتۆلایز (Photolyase — لە هەندێک زیندەوەری تردا): چاکسازی ڕاستەوخۆ بە ڕۆشنایی!' : 'چاکسازیی ڕیشەکێشان (Excision Repair) لە خانەکانی پێستی مرۆڤدا — لاپەڕە ١٥٣'}
            </text>

            <!-- UV Rays during Step 1 -->
            ${uvStep === 1 ? `
              <path d="M290,34 L312,72 L302,72 L322,102" fill="none" stroke="#c084fc" stroke-width="4" stroke-linecap="round"/>
              <path d="M385,34 L398,72 L388,72 L404,102" fill="none" stroke="#e879f9" stroke-width="4" stroke-linecap="round"/>
              ${pill(355, 52, 160, 24, '☀️ تیشکی UV (خۆر)', '#581c87', '#e879f9', '#fae8ff', 11)}
            ` : ''}

            <!-- Top & Bottom Backbones -->
            <path d="${topBackPath}" fill="none" stroke="${uvStep >= 3 ? '#34d399' : '#38bdf8'}" stroke-width="5" stroke-linecap="round"/>
            <path d="M80,234 L720,234" fill="none" stroke="#3b82f6" stroke-width="5" stroke-linecap="round"/>

            <!-- Abnormal covalent bond between T-T dimer in step 1 -->
            ${uvStep === 1 ? `
              <line x1="329" y1="120" x2="381" y2="120" stroke="#fde047" stroke-width="5"/>
              ${pill(355, 178, 226, 26, '⚠️ جووتە ثایمین (T–T) + گرێی DNA!', '#7f1d1d', '#fde047', '#fef08a', 11)}
            ` : ''}

            <!-- Step 2 Nuclease Scissors -->
            ${uvStep === 2 ? pill(355, 176, 248, 28, '✂️ ئەنزیمی بڕەر پارچە تێکچووەکەی لابرد', '#7c2d12', '#f97316', '#ffedd5', 11) : ''}
            <!-- Step 3 DNA Polymerase filling -->
            ${uvStep === 3 ? pill(355, 76, 270, 28, '🧱 پەڵمەرەی DNA نیوکلیۆتایدە ساغەکان دادەنێت', '#065f46', '#34d399', '#d1fae5', 11) : ''}
            <!-- Step 4 DNA Ligase sealing nicks -->
            ${uvStep === 4 ? `
              <circle cx="195" cy="128" r="11" fill="#a855f7" stroke="#fff" stroke-width="2"/>
              <circle cx="530" cy="128" r="11" fill="#a855f7" stroke="#fff" stroke-width="2"/>
              ${pill(355, 76, 275, 28, '🔗 بەستەری DNA کەلێنەکان دەبەستێتەوە ✅', '#3b0764', '#c084fc', '#f5d0fe', 11)}
            ` : ''}

            ${dnaSvg}

            <!-- Photolyase Comparison Banner -->
            ${photoMode ? pill(400, 282, 680, 28, '✨ فۆتۆلایز (بە ڕۆشنایی چالاک دەبێت): ڕاستەوخۆ بەندی T–T دەشکێنێت بێ بڕینی پارچەکە! (چارەسەری بۆهێڵی)', '#4c1d95', '#c084fc', '#f5d0fe', 10.5)
              : pill(400, 282, 580, 26, 'ڕیزبەندیی چاکسازیی ڕیشەکێشان: ناسینەوە ← بڕین (Nuclease) ← پڕکردنەوە (Polymerase) ← بەستنەوە (Ligase)', '#0f172a', '#38bdf8', '#bae6fd', 10.5)}
          `;

          el.querySelector('#m8bUvNarr').innerHTML = photoMode
            ? '✨ <strong>ئەنزیمی فۆتۆلایز (Photolyase — ل ١٥٣):</strong> لە خانەکانی پێستی مرۆڤدا نییە، بەڵکو لە هەندێک زیندەوەری دیکەدایە؛ بەهۆی ڕۆشنایی چالاک دەبێت و بە میکانیزمێکی ڕاستەوخۆتر و کاراتر جووتە ثایمینەکان چاکدەکاتەوە! زانایان دەیانەوێت لە ئامادەکراوی خۆپاراستن لە خۆر و <strong>چارەسەری بۆهێڵیدا</strong> بەکاریبهێنن.'
            : uvNarrs[uvStep];
          el.querySelectorAll('.m8b-uvb').forEach(b => b.classList.toggle('btn-primary', Number(b.dataset.s) === uvStep));
        }

        function tick() {
          if (!el.isConnected) {
            if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
            if (uvTimer) { clearInterval(uvTimer); uvTimer = null; }
            return;
          }
          if (tab === 'fork' && forkPlaying) {
            forkP += 0.0028;
            if (forkP > 0.95) forkP = 0.18;
            drawFork();
          }
          rafId = requestAnimationFrame(tick);
        }

        el.querySelector('#m8bT1').onclick = () => { tab = 'fork'; syncTabs(); drawFork(); };
        el.querySelector('#m8bT2').onclick = () => { tab = 'uv'; syncTabs(); drawUv(); };
        el.querySelector('#m8bFPlay').onclick = (e) => {
          forkPlaying = !forkPlaying;
          e.target.textContent = forkPlaying ? '⏸️ وەستاندن' : '▶️ کارپێکردن';
        };
        el.querySelector('#m8bFSlider').oninput = (e) => {
          forkPlaying = false;
          el.querySelector('#m8bFPlay').textContent = '▶️ کارپێکردن';
          forkP = Number(e.target.value) / 100;
          drawFork();
        };
        el.querySelector('#m8bErrBtn').onclick = (e) => {
          forkPlaying = false;
          el.querySelector('#m8bFPlay').textContent = '▶️ کارپێکردن';
          if (forkP < 0.45) forkP = 0.62;
          errorMode = (errorMode + 1) % 3;
          e.target.textContent = errorMode === 1
            ? '✅ چاککردنەوەی هەڵەی A–C بە پەڵمەرەی DNA'
            : '⚠️ هەڵەی جووتبوون (A–C) و چاکسازی پەڵمەرە';
          drawFork();
        };

        el.querySelector('#m8bUvNext').onclick = () => { photoMode = false; uvStep = (uvStep + 1) % 5; drawUv(); };
        el.querySelectorAll('.m8b-uvb').forEach(b => b.onclick = () => { photoMode = false; uvStep = Number(b.dataset.s); drawUv(); });
        el.querySelector('#m8bPhotoBtn').onclick = (e) => {
          photoMode = !photoMode;
          if (photoMode && uvStep === 0) uvStep = 1;
          e.target.classList.toggle('btn-warn', photoMode);
          drawUv();
        };
        el.querySelector('#m8bUvAuto').onclick = (e) => {
          if (uvTimer) {
            clearInterval(uvTimer);
            uvTimer = null;
            e.target.textContent = '▶️ نمایشی خۆکار';
          } else {
            photoMode = false;
            e.target.textContent = '⏸️ وەستاندن';
            uvTimer = setInterval(() => {
              if (!el.isConnected) { clearInterval(uvTimer); uvTimer = null; return; }
              uvStep = (uvStep + 1) % 5;
              drawUv();
            }, 2200);
          }
        };

        syncTabs();
        drawFork();
        drawUv();
        rafId = requestAnimationFrame(tick);
        registerCleanup(() => {
          if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
          if (uvTimer) { clearInterval(uvTimer); uvTimer = null; }
        });
      }
    }
  );
})();
