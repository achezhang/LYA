/* 李英爱的时光线 · 交互脚本（无依赖） */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var scrollBehavior = reduceMotion ? 'auto' : 'smooth';

  var bar = document.getElementById('appBar');
  var toTop = document.getElementById('toTop');
  var ticking = false;

  function syncScrollUI() {
    var y = window.pageYOffset || document.documentElement.scrollTop || 0;
    if (bar) bar.classList.toggle('is-scrolled', y > 6);
    if (toTop) toTop.classList.toggle('is-visible', y > 420);
    ticking = false;
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(syncScrollUI);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  syncScrollUI();

  if (toTop) {
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: scrollBehavior });
    });
  }

  /* 主题切换：跟随系统 → 亮色 → 暗色 循环，选择记在本地 */
  var themeToggle = document.getElementById('themeToggle');
  var themeMeta = document.getElementById('themeColorMeta');
  var themeQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var THEME_LABEL = { auto: '跟随系统', light: '亮色', dark: '暗色' };
  var themeMode = 'auto';

  try {
    var savedTheme = localStorage.getItem('lya-theme');
    if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'auto') themeMode = savedTheme;
  } catch (e) { /* 隐私模式下无法读写，保持默认 */ }

  function resolveTheme(mode) {
    if (mode === 'dark') return 'dark';
    if (mode === 'light') return 'light';
    return themeQuery && themeQuery.matches ? 'dark' : 'light';
  }

  function paintTheme(mode) {
    themeMode = mode;
    var resolved = resolveTheme(mode);
    var root = document.documentElement;
    root.setAttribute('data-theme', resolved);
    root.setAttribute('data-theme-mode', mode);
    if (themeMeta) themeMeta.setAttribute('content', resolved === 'dark' ? '#141019' : '#fffbf4');
    if (themeToggle) {
      var label = '主题：' + THEME_LABEL[mode] + '（点击切换）';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
      themeToggle.setAttribute('data-mode', mode);
    }
  }

  paintTheme(themeMode);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var order = ['auto', 'light', 'dark'];
      var next = order[(order.indexOf(themeMode) + 1) % order.length];
      paintTheme(next);
      try { localStorage.setItem('lya-theme', next); } catch (e) { /* 忽略 */ }
    });
  }

  if (themeQuery && themeQuery.addEventListener) {
    themeQuery.addEventListener('change', function () {
      if (themeMode === 'auto') paintTheme('auto');
    });
  }

  /* 当前页导航高亮 */
  function normPath(p) {
    if (!p) return '/';
    p = p.replace(/\/index\.html$/, '/');
    if (p.length > 1) p = p.replace(/\/+$/, '');
    return p || '/';
  }

  var here = normPath(location.pathname);
  Array.prototype.forEach.call(document.querySelectorAll('.site-nav a'), function (a) {
    var href = a.getAttribute('href');
    if (!href || href.indexOf('http') === 0 || href.charAt(0) === '#') return;
    if (href.indexOf('#') !== -1) return;
    try {
      var path = normPath(new URL(href, location.origin).pathname);
      if (path === here) {
        a.classList.add('is-current');
        a.setAttribute('aria-current', 'page');
      }
    } catch (e) { /* 忽略非法 URL */ }
  });

  /* 导航横向溢出提示：可滚动时右侧淡出 */
  Array.prototype.forEach.call(document.querySelectorAll('.site-nav'), function (nav) {
    function update() {
      var overflow = nav.scrollWidth - nav.clientWidth > 2;
      nav.classList.toggle('is-scrollable', overflow);
      nav.classList.toggle('at-end', overflow && nav.scrollLeft + nav.clientWidth >= nav.scrollWidth - 4);
    }
    nav.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });

  /* 年份页条目：把【日期】【类型】拆成日期与徽章，便于扫读 */
  var yearPage = document.querySelector('.year-page');
  if (yearPage) {
    Array.prototype.forEach.call(yearPage.children, function (p) {
      if (!p || p.tagName !== 'P') return;
      var a = p.querySelector('a');
      if (!a || p.querySelector('.entry-date')) return;

      var text = (a.textContent || '').trim();
      var m = text.match(/^【\s*(\d{4})\.(\d{1,2})\.(\d{1,2})\s*】\s*(?:【\s*([^】]{1,10})\s*】\s*)?([\s\S]+)$/);
      if (!m) return;

      var year = m[1];
      var month = m[2];
      var day = m[3];
      var kind = (m[4] || '').trim();
      var body = (m[5] || '').trim();
      if (!body) return;

      var dateEl = document.createElement('span');
      dateEl.className = 'entry-date';
      dateEl.textContent = month + '.' + day;
      dateEl.title = year + '.' + month + '.' + day;

      var textEl = document.createElement('span');
      textEl.className = 'entry-text';
      textEl.textContent = body;

      a.textContent = '';
      a.appendChild(dateEl);
      if (kind) {
        var badge = document.createElement('span');
        badge.className = 'entry-badge';
        badge.textContent = kind;
        a.appendChild(badge);
      }
      a.appendChild(textEl);
      a.setAttribute('aria-label', year + '年' + month + '月' + day + '日' + (kind ? ' · ' + kind : '') + '：' + body);
    });
  }

  /* 年份底部弹层 */
  var sheet = document.getElementById('yearSheet');
  var scrim = document.getElementById('sheetScrim');
  var yearFab = document.getElementById('yearFab');
  var sheetClose = document.getElementById('sheetClose');
  var lastFocus = null;
  var closing = null;

  function openSheet() {
    if (!sheet || !scrim || !yearFab) return;
    window.clearTimeout(closing);
    lastFocus = document.activeElement;
    sheet.hidden = false;
    scrim.hidden = false;
    document.body.classList.add('sheet-open');
    window.requestAnimationFrame(function () {
      sheet.classList.add('is-open');
      scrim.classList.add('is-open');
    });
    yearFab.setAttribute('aria-expanded', 'true');
    if (sheetClose) sheetClose.focus();
  }

  function closeSheet(returnFocus) {
    if (!sheet || !scrim || !yearFab) return;
    sheet.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.classList.remove('sheet-open');
    yearFab.setAttribute('aria-expanded', 'false');
    closing = window.setTimeout(function () {
      sheet.hidden = true;
      scrim.hidden = true;
    }, 320);
    if (returnFocus) {
      if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      else yearFab.focus();
    }
  }

  if (yearFab) {
    yearFab.addEventListener('click', function () {
      if (sheet && sheet.classList.contains('is-open')) closeSheet(true);
      else openSheet();
    });
  }

  if (scrim) scrim.addEventListener('click', function () { closeSheet(true); });
  if (sheetClose) sheetClose.addEventListener('click', function () { closeSheet(true); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && sheet && sheet.classList.contains('is-open')) {
      closeSheet(true);
    }
  });

  /* 弹层内点击年份后关闭，避免返回时残留遮罩 */
  if (sheet) {
    sheet.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a') : null;
      if (link) closeSheet(false);
    });
  }
})();
