/*!
 * ELLOO TOOLS — Golden Line free-preview gate (ellootools.com)
 * ---------------------------------------------------------------------------
 * Free preview (100% open): type values, run calculations, see the result on screen.
 * Full version only (locked):
 *   - print / PDF (window.print, print buttons, @media print bypass overlay)
 *   - Excel / CSV / TSV / JSON / TXT / HTML / Word downloads and backups
 *   - copy-result buttons (clipboard API / execCommand copy / copy buttons)
 *   - save / load / import buttons
 *   - adding a 4th row/item in any table or list, bulk paste-add, bulk upload (4+ files)
 * Every locked action opens a dark/mint upgrade modal with that product's real buy links.
 * Config is provided by the page as window.ELLOO_GATE (set by build_hub.py per demo).
 */
(function () {
  'use strict';
  if (window.__ELLOO_GATE_READY__) return;
  window.__ELLOO_GATE_READY__ = true;

  var CFG = window.ELLOO_GATE || {};
  var EN = (CFG.lang === 'en') || /^en/i.test(String(document.documentElement.lang || ''));
  var T = EN ? {
    eyebrow: 'ELLOO TOOLS · FREE PREVIEW',
    titleLocked: 'This feature is part of the full version',
    lead: 'Previewing is free and unlimited. Printing, PDF/Excel export, saving and bulk work over 3 items are available right away in the full version (one-time purchase, lifetime access, up to 2 devices).',
    leadBold: 'free and unlimited',
    full: 'Full version',
    priceNote: 'One-time payment · Lifetime use · 1 license for up to 2 devices',
    lockedAs: 'Locked: ',
    close: 'Close',
    cont: 'Continue free preview',
    foot: 'ELLOO TOOLS · ellootools.com · ellootools@gmail.com',
    reasons: { print: 'Print / PDF', download: 'Download', export: 'Export · Save', copy: 'Copy result', save: 'Save', load: 'Load / Restore', upload: 'Bulk upload (4+ files)', rows: '4th item and up', bulk: 'Bulk add', lock: 'Full-version feature' },
    printHead: 'ELLOO TOOLS — Free Preview — Printing and PDF saving are available in the full version (ellootools.com)',
    printBody: 'This free preview is for on-screen previewing only. Printing, PDF saving, Excel export and bulk work over 3 items are available right away in the full version.',
    printBack: 'Continue previewing free at ellootools.com'
  } : {
    eyebrow: 'ELLOO TOOLS · 무료 체험판',
    titleLocked: '이 기능은 정식판에서 바로 이용하실 수 있습니다',
    lead: '미리보기는 무료로 무제한 확인하실 수 있습니다. 인쇄·PDF·엑셀 저장 및 4건 이상 대량 작업은 정식판(1인 최대 2기기 영구 사용)에서 바로 이용하실 수 있습니다.',
    leadBold: '무료로 무제한',
    full: '정식판',
    priceNote: '1회 결제 · 평생 사용 · 1인 최대 2기기 등록',
    lockedAs: '잠금 기능: ',
    close: '닫기',
    cont: '무료 미리보기 계속하기',
    foot: 'ELLOO TOOLS · ellootools.com · ellootools@gmail.com',
    reasons: { print: '인쇄 · PDF 저장', download: '파일 다운로드', export: '내보내기 · 저장', copy: '결과 복사', save: '저장', load: '불러오기 · 복원', upload: '대량 업로드(4건 이상)', rows: '4건 이상 추가', bulk: '대량 일괄 처리', lock: '정식판 전용 기능' },
    printHead: 'ELLOO TOOLS 무료 체험판 — 정식판 구매 후 인쇄·PDF 저장 가능 (ellootools.com)',
    printBody: '이 무료 체험판은 화면 미리보기만 제공합니다. 인쇄·PDF 저장·엑셀 내보내기·4건 이상 대량 작업은 정식판에서 바로 이용하실 수 있습니다.',
    printBack: 'ellootools.com 에서 무료 미리보기를 계속하실 수 있습니다'
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  /* ------------------------------------------------------------------ modal */
  var host = document.createElement('div');
  host.id = 'ellooGateRoot';
  host.style.cssText = 'position:fixed;inset:0;z-index:2147483000;pointer-events:none;';
  var shadow;
  try { shadow = host.attachShadow({ mode: 'open' }); } catch (e) { shadow = null; }

  var buyLinks = Array.isArray(CFG.buyLinks) ? CFG.buyLinks.filter(function (b) { return b && b.url; }) : [];
  var primary = null, secondary = [];
  for (var bi = 0; bi < buyLinks.length; bi++) {
    if (!primary || buyLinks[bi].primary) { if (primary) secondary.push(primary); primary = buyLinks[bi]; } else secondary.push(buyLinks[bi]);
  }
  if (!primary) primary = { label: EN ? 'Open ellootools.com' : 'ellootools.com 에서 정식판 보기', url: 'https://ellootools.com/' };

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box}',
    '.eg-back{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;padding:16px;',
    'background:rgba(2,10,15,.78);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);',
    "font-family:system-ui,-apple-system,'Segoe UI','Malgun Gothic','Apple SD Gothic Neo',Roboto,sans-serif;}",
    '.eg-back.open{display:flex}',
    '.eg-dialog{position:relative;width:min(468px,100%);max-height:92vh;overflow:auto;text-align:center;',
    'background:radial-gradient(120% 90% at 50% 0%,#123a3b 0%,#0a1f26 46%,#06131a 100%);',
    'border:1px solid rgba(143,240,212,.42);border-radius:20px;padding:26px 22px 18px;color:#e8fffa;',
    'box-shadow:0 30px 80px rgba(0,0,0,.6),0 0 0 1px rgba(94,234,212,.08) inset,0 0 42px rgba(45,212,191,.16);',
    'animation:egPop .18s ease-out}',
    '@keyframes egPop{from{transform:translateY(10px) scale(.98);opacity:.4}to{transform:none;opacity:1}}',
    '.eg-x{position:absolute;top:10px;right:12px;width:32px;height:32px;border-radius:50%;border:1px solid rgba(143,240,212,.22);',
    'background:rgba(255,255,255,.05);color:#cfeee7;font-size:18px;line-height:1;cursor:pointer}',
    '.eg-x:hover{background:rgba(143,240,212,.14)}',
    '.eg-lock{width:52px;height:52px;margin:0 auto 10px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:24px;',
    'background:radial-gradient(circle at 35% 30%,rgba(94,234,212,.32),rgba(94,234,212,.06));border:1px solid rgba(143,240,212,.45)}',
    '.eg-eyebrow{font-size:11px;font-weight:800;letter-spacing:.12em;color:#8ff0d4;margin:0 0 8px}',
    '.eg-reason{display:inline-block;font-size:11.5px;font-weight:700;color:#ffd98a;background:rgba(255,205,110,.1);border:1px solid rgba(255,205,110,.32);',
    'border-radius:999px;padding:3px 10px;margin:0 0 10px}',
    '.eg-dialog h2{margin:0 0 10px;font-size:19px;line-height:1.38;font-weight:800;color:#f2fffc;letter-spacing:-.01em;word-break:keep-all;overflow-wrap:anywhere}',
    '.eg-lead{margin:0 0 14px;font-size:13px;line-height:1.72;color:#b8d9d2;word-break:keep-all;overflow-wrap:anywhere}',
    '.eg-lead b{color:#8ff0d4}',
    '.eg-prod{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 14px;padding:10px 12px;border-radius:12px;',
    'background:rgba(255,255,255,.045);border:1px solid rgba(143,240,212,.18);text-align:left;font-size:12.5px}',
    '.eg-prod b{color:#eafff9;font-size:13.5px;overflow-wrap:anywhere}',
    '.eg-prod span{color:#8ff0d4;font-weight:800;white-space:nowrap}',
    '.eg-buy{display:flex;flex-direction:column;gap:8px;margin:0 0 12px}',
    '.eg-buy a{display:block;text-decoration:none;border-radius:12px;font-weight:800;font-size:14px;line-height:1.3;padding:13px 14px;',
    'transition:transform .12s ease,filter .12s ease;overflow-wrap:anywhere}',
    '.eg-buy a:active{transform:translateY(1px)}',
    '.eg-buy a.eg-primary{background:linear-gradient(135deg,#7df3d9,#2dd4bf);color:#03251e;box-shadow:0 10px 26px rgba(45,212,191,.28)}',
    '.eg-buy a.eg-primary:hover{filter:brightness(1.05)}',
    '.eg-buy .eg-sec{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}',
    '.eg-buy .eg-sec a{flex:1 1 118px;padding:9px 10px;font-size:12px;font-weight:700;color:#a9f5dd;background:rgba(143,240,212,.07);border:1px solid rgba(143,240,212,.3)}',
    '.eg-note{margin:0 0 10px;font-size:11.5px;line-height:1.6;color:#83aaa3;word-break:keep-all;overflow-wrap:anywhere}',
    '.eg-cont{background:none;border:0;color:#a8d6cd;font-size:12.5px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:6px 8px}',
    '.eg-cont:hover{color:#d8fff5}',
    '.eg-foot{margin:8px 0 0;font-size:10.5px;color:#5f8a84;letter-spacing:.01em}',
    '@media (max-width:380px){.eg-dialog{padding:22px 14px 14px}.eg-dialog h2{font-size:17px}.eg-lead{font-size:12.2px}}',
    '@media (prefers-reduced-motion:reduce){.eg-dialog{animation:none}}'
  ].join('');

  var dialogHTML = '';
  if (EN) {
    dialogHTML = '<div class="eg-back" data-role="back">' +
      '<div class="eg-dialog" role="dialog" aria-modal="true" aria-labelledby="egTitle" data-reason="">' +
      '<button class="eg-x" type="button" aria-label="' + esc(T.close) + '" data-act="close">×</button>' +
      '<div class="eg-lock" aria-hidden="true">🔒</div>' +
      '<p class="eg-eyebrow">' + esc(T.eyebrow) + '</p>' +
      '<div class="eg-reason" data-role="reason"></div>' +
      '<h2 id="egTitle">' + esc(T.titleLocked) + '</h2>' +
      '<p class="eg-lead">' + esc(T.lead) + '</p>' +
      '<div class="eg-prod"><b>' + esc(CFG.name || 'ELLOO TOOLS') + '</b><span>' + esc(CFG.price || '') + '</span></div>' +
      '<div class="eg-buy"><a class="eg-primary" href="' + esc(primary.url) + '" target="_blank" rel="noopener" data-role="buy-primary">' + esc(primary.label || 'Buy full version') + (CFG.price ? ' — ' + esc(CFG.price) : '') + ' →</a>' +
      (secondary.length ? '<div class="eg-sec">' + secondary.map(function (b) { return '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.label) + '</a>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<p class="eg-note">' + esc(T.priceNote) + '</p>' +
      '<button class="eg-cont" type="button" data-act="close">' + esc(T.cont) + '</button>' +
      '<p class="eg-foot">' + esc(T.foot) + '</p>' +
      '</div></div>';
  } else {
    dialogHTML = '<div class="eg-back" data-role="back">' +
      '<div class="eg-dialog" role="dialog" aria-modal="true" aria-labelledby="egTitle" data-reason="">' +
      '<button class="eg-x" type="button" aria-label="' + esc(T.close) + '" data-act="close">×</button>' +
      '<div class="eg-lock" aria-hidden="true">🔒</div>' +
      '<p class="eg-eyebrow">' + esc(T.eyebrow) + '</p>' +
      '<div class="eg-reason" data-role="reason"></div>' +
      '<h2 id="egTitle">' + esc(T.titleLocked) + '</h2>' +
      '<p class="eg-lead">' + esc(T.lead) + '</p>' +
      '<div class="eg-prod"><b>' + esc(CFG.name || 'ELLOO TOOLS') + '</b><span>' + esc(CFG.price || '') + '</span></div>' +
      '<div class="eg-buy"><a class="eg-primary" href="' + esc(primary.url) + '" target="_blank" rel="noopener" data-role="buy-primary">' + esc(primary.label || '정식판 구매') + (CFG.price ? ' — ' + esc(CFG.price) : '') + ' →</a>' +
      (secondary.length ? '<div class="eg-sec">' + secondary.map(function (b) { return '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.label) + '</a>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<p class="eg-note">' + esc(T.priceNote) + '</p>' +
      '<button class="eg-cont" type="button" data-act="close">' + esc(T.cont) + '</button>' +
      '<p class="eg-foot">' + esc(T.foot) + '</p>' +
      '</div></div>';
  }

  if (shadow) {
    shadow.innerHTML = '<style>' + CSS + '</style>' + dialogHTML;
  } else {
    host.innerHTML = '<style>' + CSS.replace(/:host/g, '#ellooGateRoot') + '</style>' + dialogHTML;
  }
  var $ = function (sel) { return (shadow || host).querySelector(sel); };
  var back = $('[data-role="back"]');
  var dlgEl = $('.eg-dialog');

  function openGate(reason) {
    var r = reason || 'lock';
    var label = (T.reasons[r] || T.reasons.lock);
    if (dlgEl) dlgEl.setAttribute('data-reason', r);
    var rEl = $('[data-role="reason"]');
    if (rEl) rEl.textContent = T.lockedAs + label;
    if (back) back.classList.add('open');
    host.style.pointerEvents = 'auto';
    try { window.__ELLOO_GATE_LAST__ = r; } catch (e) {}
    var pb = $('[data-role="buy-primary"]');
    if (pb && pb.focus) { try { pb.focus({ preventScroll: true }); } catch (e2) {} }
  }
  function closeGate() {
    if (back) back.classList.remove('open');
    host.style.pointerEvents = 'none';
  }

  function mount() {
    if (!document.body) return;
    if (!host.parentNode) document.body.appendChild(host);
    if (shadow) {
      $('[data-act="close"]');
      var closes = (shadow || host).querySelectorAll('[data-act="close"]');
      for (var i = 0; i < closes.length; i++) closes[i].addEventListener('click', closeGate);
      if (back) back.addEventListener('click', function (ev) { if (ev.target === back) closeGate(); });
      host.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') closeGate(); });
    }
  }
  mount();

  /* ----------------------------------------------------------- print cover */
  var printEl = document.createElement('div');
  printEl.id = 'ellooGatePrint';
  printEl.setAttribute('data-elloo-gate-print', '1');
  printEl.innerHTML =
    '<div style="max-width:640px;margin:0 auto;text-align:center;font-family:system-ui,-apple-system,\'Segoe UI\',\'Malgun Gothic\',sans-serif;color:#0f172a;">' +
    '<div style="display:inline-block;font-size:11px;font-weight:800;letter-spacing:.12em;color:#0e5b48;background:#e8f7f0;border:1px solid #bfe3d4;border-radius:999px;padding:4px 12px;margin-bottom:14px;">🔒 ELLOO TOOLS</div>' +
    '<h1 style="margin:0 0 12px;font-size:20px;line-height:1.45;font-weight:800;word-break:keep-all;">' + esc(T.printHead) + '</h1>' +
    '<p style="margin:0 0 12px;font-size:13px;line-height:1.8;color:#334155;word-break:keep-all;">' + esc(T.printBody) + '</p>' +
    '<p style="margin:0 0 14px;font-size:13px;font-weight:700;">' + esc(CFG.name || 'ELLOO TOOLS') + (CFG.price ? ' · ' + esc(CFG.price) : '') + '</p>' +
    '<p style="margin:0 0 6px;font-size:12px;font-weight:700;color:#0e5b48;">' + esc(primary.label || '') + ' — ' + esc(primary.url) + '</p>' +
    '<p style="margin:0 0 10px;font-size:12px;color:#0f766e;word-break:break-all;">ellootools.com</p>' +
    '<p style="margin:0;font-size:11px;color:#64748b;">' + esc(T.printBack) + '</p>' +
    '</div>';

  var printCSS = [
    '#ellooGatePrint{display:none}',
    '@media print{',
    '  html,body{background:#fff !important;height:auto !important;overflow:visible !important}',
    '  html body > *:not(#ellooGatePrint){display:none !important}',
    '  html body > #ellooGatePrint#ellooGatePrint{display:block !important;position:static !important;width:auto !important;max-width:100% !important;',
    '    height:auto !important;min-height:0 !important;margin:0 !important;padding:36px 16px !important;box-sizing:border-box !important;',
    '    visibility:visible !important;opacity:1 !important;overflow:visible !important;background:#fff !important;color:#0f172a !important;',
    '    transform:none !important;page-break-inside:avoid !important}',
    '  html body > #ellooGatePrint#ellooGatePrint *{visibility:visible !important}',
    '  #ellooGateRoot{display:none !important}',
    '}'
  ].join('\n');
  var styleEl = document.createElement('style');
  styleEl.id = 'ellooGatePrintStyle';
  styleEl.textContent = printCSS;

  function mountPrint() {
    if (!document.body) return;
    if (!styleEl.parentNode) (document.head || document.documentElement).appendChild(styleEl);
    if (!printEl.parentNode) document.body.appendChild(printEl);
  }
  if (document.body) mountPrint();
  else document.addEventListener('DOMContentLoaded', mountPrint);

  /* ------------------------------------------------------- API interception */
  // 1) window.print -> grab instead of printing
  try {
    window.print = function () { openGate('print'); };
  } catch (e) {}

  // 2) programmatic anchor download (a.download / blob: / data:text) -> grab
  try {
    var origAnchorClick = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () {
      try {
        var dl = this.hasAttribute('download') || (this.download && this.download !== '');
        var href = String(this.getAttribute('href') || '');
        if (dl || /^(blob:|data:(application|text|image\/svg))/i.test(href)) {
          openGate('download');
          return;
        }
      } catch (e) {}
      return origAnchorClick.apply(this, arguments);
    };
  } catch (e) {}

  // 3) window.open(blob/data) -> grab
  try {
    var origOpen = window.open;
    window.open = function (url) {
      var u = String(url == null ? '' : url);
      if (/^(blob:|data:(application|text))/i.test(u)) { openGate('download'); return null; }
      return origOpen.apply(window, arguments);
    };
  } catch (e) {}

  // 4) clipboard copy -> grab (pretend success so no console errors / failure toasts)
  try {
    if (navigator.clipboard) {
      var blocked = function () { openGate('copy'); return Promise.resolve(); };
      try { navigator.clipboard.writeText = blocked; } catch (e) {}
      try { navigator.clipboard.write = blocked; } catch (e) {}
    }
  } catch (e) {}
  try {
    var origExec = document.execCommand;
    document.execCommand = function (cmd) {
      if (String(cmd || '').toLowerCase() === 'copy') { openGate('copy'); return true; }
      return origExec.apply(document, arguments);
    };
  } catch (e) {}

  // 5) save-file pickers (future-proof)
  try {
    if (window.showSaveFilePicker) window.showSaveFilePicker = function () { openGate('download'); return Promise.reject(new Error('ELLOO gate')); };
  } catch (e) {}

  /* --------------------------------------------------------- classification */
  var MAX_ROWS = 3;

  var SKIP_CLASS = /(^|\s)(tab|tabs|tabbtn|tab-btn|chip|chip-btn|segbtn|seg-btn|themebtn|theme-btn|swatch|emojibtn|toolbtn|tool-btn|stat-btn)(\s|$)/i;
  var EXCLUDE_TEXT = /예시|샘플|sample|체험|초기화|지우기|삭제|취소|닫기|다시|리셋|reset|clear|delete|cancel|close|undo|되돌리기|채워|채우기|양식|여백|기본값/i;
  var NAV_TEXT = /미리보기로\s*이동|go\s+to\s+preview|jump\s+to\s+preview|^(저장된|saved)\b/i;

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function descOf(el) {
    var text = norm(el.innerText || el.textContent || el.value || '');
    var id = el.id || '';
    var cls = (typeof el.className === 'string' ? el.className : '') || '';
    var aria = el.getAttribute('aria-label') || '';
    var title = el.getAttribute('title') || '';
    var dl = el.getAttribute('data-lock') || '';
    var role = el.getAttribute('role') || '';
    return { text: text, id: id, cls: cls, aria: aria, title: title, dl: dl, role: role,
      idcls: (id + ' ' + cls + ' ' + aria + ' ' + title + ' ' + role).toLowerCase() };
  }

  function isTabLike(el, d) {
    if (d.role === 'tab' || d.role === 'option') return true;
    if (SKIP_CLASS.test(d.cls)) return true;
    if (el.hasAttribute('data-view') || el.hasAttribute('data-tab') || el.hasAttribute('data-goto')) return true;
    if (/^(저장된|saved)\b/i.test(d.text)) return true;
    if (el.closest('[role="tablist"]')) return true;
    return false;
  }

  function hasFileControlNear(el) {
    try {
      var sc = el.closest('section,.card,form,fieldset,[role="tabpanel"],.pane,.panel,main,article') || el.parentElement;
      return !!(sc && sc.querySelector('input[type="file"]'));
    } catch (e) { return false; }
  }

  // A nearby file input that restores a JSON/backup file (not a CSV preview loader)
  function fileRestoreNear(el) {
    try {
      var sc = el.closest('section,.card,form,fieldset,[role="tabpanel"],.pane,.panel,main,article') || el.parentElement;
      if (!sc) return false;
      var fs = sc.querySelectorAll('input[type="file"]');
      for (var i = 0; i < fs.length; i++) {
        var acc = String(fs[i].getAttribute('accept') || '').toLowerCase();
        var fid = String(fs[i].id || '').toLowerCase();
        if (!acc || /json|backup/.test(acc) || /import|restore|backup/.test(fid)) return true;
      }
      return false;
    } catch (e) { return false; }
  }

  // returns locked reason key or null
  function classify(el, d) {
    var text = d.text, idcls = d.idcls;
    if (isTabLike(el, d)) return null;
    if (NAV_TEXT.test(text)) return null;
    if (d.dl) return 'lock';                                     // data-lock="..." (already a pro-only control)
    if (el.hasAttribute('data-lock')) return 'lock';

    if (text === '복원' || text === 'Restore') return null;     // page/visibility toggle word
    if (EXCLUDE_TEXT.test(text)) return null;

    // print / PDF output (text or identifier)
    if (/인쇄|프린트|\bprint\b|pdf\s*(저장|내보내기|다운)|(저장|내보내기|다운).*pdf/i.test(text) ||
        /(^|[\s_-])(btnprint[0-9]*|printbtn|print[a-z0-9_]*btn|pr[a-z]*print|[a-z]*printbtn[a-z0-9]*)/i.test(idcls)) {
      return 'print';
    }

    // restore / backup load (file-based)
    if (/restore/i.test(idcls)) return 'load';
    if (/(btnimport[0-9]*|importbtn)/i.test(idcls) && fileRestoreNear(el) && !/export/i.test(idcls)) return 'load';

    // identifiers that are unambiguously export/download/save controls
    if (/(^|[\s_-])(btnbackup|backupbtn|btnsave|savebtn|btncsv|exportcsv[a-z0-9_]*|exportjson[a-z0-9_]*|exportanalysis[a-z0-9_]*|btnexport[0-9]*|btnexport|downloadbtn|btndownload|exportbtn|gljsonsave|presetsave)/i.test(idcls)) {
      return 'export';
    }

    // export / download / save / backup
    if (/내보내기|내려받기|다운로드|저장|백업|익스포트|\bexport\b|\bdownload\b|\bbackup\b|\bsave\b/i.test(text)) return 'export';

    // CSV / TSV / XLSX / JSON / TXT / Word style outputs (not parse/preview helpers)
    if (/\bcsv\b|\btsv\b|\bxlsx?\b|excel|엑셀|\bjson\b|\bword\b|docx|\btxt\b|타임코드|대본/i.test(text)) {
      if (/분석|파싱|읽기|붙여넣|선택|업로드|불러오기|만들기|생성|\bmake\b|\bbuild\b|\bparse\b|\bcreate\b/i.test(text)) return null;
      return 'export';
    }

    // copy result
    if (/복사|\bcopy\b/i.test(text)) return 'copy';

    // restore / backup load
    if (/백업\s*복원|복원|restore/i.test(text)) return 'load';
    if (/(json|백업|파일|데이터).*(불러오기|복원|열기|가져오기)|(불러오기|복원|가져오기).*(json|백업|파일|데이터)/i.test(text)) return 'load';

    // bulk paste-add / bulk operations
    if (/붙여넣.*추가|추가.*붙여넣|명단\s*추가|일괄\s*(추가|업로드|등록|입력)|대량\s*(추가|업로드|등록|입력)|bulk\s*(add|upload|import)/i.test(text)) return 'bulk';

    // upload wording (excluding sample/exclude cases handled above)
    if (/업로드|upload/i.test(text) && !/분석|선택|예시|sample/i.test(text)) return 'upload';

    return null;
  }

  /* ------------------------------------------------------------- row counting */
  var ADD_TEXT = /(\+\s*\S+.*(추가|등록)|(항목|재료|포장재|품목|채권자|참석자|멤버|지출|입금|내역|직원|수강생|행사|매물|공종|차량|운행|규칙|리드|단가|템플릿|행|표|테이블|사진|슬라이드|카드|물건|견적)\s*(추가|등록)|추가$|등록$|\badd\b|\bnew\b)/i;
  var ADD_EXCLUDE = /예시|샘플|sample|초기화|지우기|삭제|취소|닫기|다시|리셋|reset|clear|delete|cancel|close|undo|되돌리기|복원|채워|채우기|테마|정렬|적용|계산|일괄|미리보기|내보내기|저장|인쇄|복사|불러오기|수정|편집|열기|전체|해제|포함|제외|정식판|잠금|알림|신청|도움|안내|사용법|검색|필터|선택|추가\s*취소/i;
  var LIST_HINT = /(list|rows|rowbody|items|itemlist|board|records|entries|table|tbody|ledger|guestrows|tasklist|memberbody|membertable|studentlist|skulist|qlist|saved-list|history|feed|cart|queue|basket)/i;

  function isHidden(el) {
    try {
      var cs = getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
      var r = el.getBoundingClientRect();
      return (r.width === 0 && r.height === 0);
    } catch (e) { return false; }
  }

  function rowCountOfContainer(c, btn) {
    if (!c || c === btn || c.contains(btn)) return 0;
    if (isHidden(c)) return 0;
    if (c.tagName === 'TABLE') {
      var trs = c.querySelectorAll('tbody > tr');
      if (!trs.length) trs = c.querySelectorAll('tr');
      var n = 0;
      for (var i = 0; i < trs.length; i++) { if (!trs[i].querySelector('th') && !isHidden(trs[i])) n++; }
      return n;
    }
    if (c.tagName === 'TBODY') {
      var k = 0;
      for (var j = 0; j < c.children.length; j++) {
        var ch = c.children[j];
        if (ch.tagName === 'TR' && !ch.querySelector('th') && !isHidden(ch)) k++;
      }
      return k;
    }
    // generic list container: count homogeneous direct children
    var kids = [];
    for (var a = 0; a < c.children.length; a++) {
      var e = c.children[a];
      if (/^(SCRIPT|STYLE|TEMPLATE|BR|HR|OPTION)$/.test(e.tagName)) continue;
      if (isHidden(e)) continue;
      kids.push(e);
    }
    if (!kids.length) return 0;
    var groups = {};
    for (var g = 0; g < kids.length; g++) {
      var kk = kids[g];
      var cn = (typeof kk.className === 'string' ? kk.className : '').trim().split(/\s+/).filter(function (x) {
        return x && !/^(on|active|hidden|show|sel|selected|first|last|odd|even|open|tight)$/i.test(x);
      }).sort().slice(0, 2).join('.');
      var key = kk.tagName + (cn ? '.' + cn : '');
      (groups[key] = groups[key] || []).push(kk);
    }
    var best = 0, bestKid = null;
    for (var key2 in groups) {
      if (groups[key2].length > best) { best = groups[key2].length; bestKid = groups[key2][0]; }
    }
    if (!best || !bestKid) return 0;
    if (/^(BUTTON|INPUT|SELECT|TEXTAREA|LABEL|A|H1|H2|H3|H4|P)$/.test(bestKid.tagName)) return 0;
    if (c.tagName === 'SELECT' || c.tagName === 'DATALIST') return 0;
    return best;
  }

  function bestListCount(scope, btn) {
    var max = null;
    if (scope.tagName === 'TABLE' || scope.tagName === 'TBODY') {
      var n0 = rowCountOfContainer(scope, btn);
      if (n0 > 0) max = n0;
    }
    var tables = scope.querySelectorAll('table,tbody');
    for (var i = 0; i < tables.length; i++) {
      var n = rowCountOfContainer(tables[i], btn);
      if (n > 0 && (max === null || n > max)) max = n;
    }
    var all = scope.querySelectorAll('[id],[class]');
    for (var j = 0; j < all.length; j++) {
      var c = all[j];
      if (c === scope) continue;
      var hint = (c.id || '') + ' ' + (typeof c.className === 'string' ? c.className : '');
      if (!LIST_HINT.test(hint)) continue;
      // skip wrapper elements that hold a table (avoid double counting table + wrapper)
      if (c.tagName === 'TABLE' || c.tagName === 'TBODY') continue;
      if (c.querySelector('table')) continue;
      var cn = rowCountOfContainer(c, btn);
      if (cn > 0 && (max === null || cn > max)) max = cn;
    }
    return max;
  }

  function countItems(btn) {
    var node = btn.parentElement;
    var steps = 0;
    while (node && node !== document.documentElement && node !== document.body && steps < 9) {
      var n = bestListCount(node, btn);
      if (n !== null) return n;
      node = node.parentElement;
      steps++;
    }
    return null;
  }

  function isAddControl(el, d) {
    if (el.tagName !== 'BUTTON' && el.getAttribute('role') !== 'button') return false;
    if (isTabLike(el, d)) return false;
    var text = d.text;
    if (!text || text.length > 40) return false;
    if (ADD_EXCLUDE.test(text)) return false;
    if (!ADD_TEXT.test(text)) return false;
    if (/인쇄|복사|내보내기|저장|다운|삭제|이동/.test(text)) return false;
    return true;
  }

  /* ---------------------------------------------------------- click capture */
  function closestClickable(node) {
    while (node && node !== document) {
      if (node.nodeType === 1) {
        var tag = node.tagName;
        if (tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' || tag === 'LABEL' || node.getAttribute('role') === 'button') return node;
      }
      node = node.parentNode;
    }
    return null;
  }

  document.addEventListener('click', function (ev) {
    if (!ev || !ev.target) return;
    var t = ev.target;
    if (t.nodeType !== 1) t = t.parentElement;
    if (!t) return;
    try { if (t.closest && t.closest('#ellooGateRoot')) return; } catch (e) {}

    // anchors: only download / blob / data links are grabbed
    var a = (t.closest ? t.closest('a[download],a[href^="blob:"],a[href^="data:application"],a[href^="data:text"]') : null);
    if (a) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      openGate('download'); return;
    }

    var el = closestClickable(t);
    if (!el) return;
    if (el.closest && el.closest('#ellooGateRoot')) return;

    if (el.tagName === 'A') return; // normal navigation stays free
    if (el.tagName === 'INPUT' && el.type === 'file') return; // handled by change guard
    if (el.tagName === 'INPUT' && (el.type === 'checkbox' || el.type === 'radio' || el.type === 'text' || el.type === 'number' || el.type === 'range')) return;
    if (el.tagName === 'LABEL') {
      var fid = el.getAttribute('for');
      var fe = fid && document.getElementById(fid);
      if (fe && fe.tagName === 'INPUT' && fe.type === 'file') return; // file picker -> guarded on change
    }
    if (el.tagName === 'SELECT' || el.tagName === 'OPTION' || el.tagName === 'TEXTAREA') return;

    var d = descOf(el);
    if (!d.text && !d.id && !d.dl) return;

    var reason = classify(el, d);
    if (reason) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      openGate(reason);
      return;
    }

    if (isAddControl(el, d)) {
      var n = countItems(el);
      if (n !== null && n >= MAX_ROWS) {
        ev.preventDefault(); ev.stopImmediatePropagation();
        openGate('rows');
      }
    }
  }, true);

  /* ------------------------------------------- file upload change/drop guard */
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (!t || t.tagName !== 'INPUT' || t.type !== 'file') return;
    var files = t.files;
    if (files && files.length > MAX_ROWS) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      try { t.value = ''; } catch (e) {}
      openGate('upload');
    }
  }, true);

  document.addEventListener('drop', function (ev) {
    var dt = ev.dataTransfer;
    if (dt && dt.files && dt.files.length > MAX_ROWS) {
      ev.preventDefault(); ev.stopImmediatePropagation();
      openGate('upload');
    }
  }, true);

  /* --------------------------------------------------------------- test API */
  window.ELLOO_GATE_API = {
    open: openGate,
    close: closeGate,
    classify: function (el) { return classify(el, descOf(el)); },
    countItems: function (el) { return countItems(el); },
    config: { slug: CFG.slug || '', lang: EN ? 'en' : 'ko', name: CFG.name || '', price: CFG.price || '', buyLinks: buyLinks }
  };
})();
