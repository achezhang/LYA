/* 李英爱的时光线 · 全站搜索（无依赖，纯手写） */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var openBtn = document.getElementById('searchOpen');
  var panel = document.getElementById('searchPanel');
  var scrim = document.getElementById('searchScrim');
  var input = document.getElementById('searchInput');
  var clearBtn = document.getElementById('searchClear');
  var closeBtn = document.getElementById('searchClose');
  var results = document.getElementById('searchResults');
  var countEl = document.getElementById('searchCount');

  if (!panel || !input || !results) return;

  var INDEX_URL = window.LYA_SEARCH_JSON || '/search.json';
  var docs = null;
  var loadPromise = null;
  var debounceTimer = null;
  var activeIndex = -1;

  function openSearch() {
    panel.hidden = false;
    scrim.hidden = false;
    document.body.classList.add('search-open');
    window.requestAnimationFrame(function () {
      panel.classList.add('is-open');
      scrim.classList.add('is-open');
    });
    input.focus();
    if (input.value) input.select();
  }

  function closeSearch() {
    panel.classList.remove('is-open');
    scrim.classList.remove('is-open');
    document.body.classList.remove('search-open');
    window.setTimeout(function () {
      panel.hidden = true;
      scrim.hidden = true;
    }, 220);
  }

  if (openBtn) openBtn.addEventListener('click', openSearch);
  if (closeBtn) closeBtn.addEventListener('click', closeSearch);
  if (scrim) scrim.addEventListener('click', closeSearch);

  document.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      openSearch();
      return;
    }
    if (e.key === 'Escape' && panel.classList.contains('is-open')) closeSearch();
  });

  function loadIndex() {
    if (docs) return Promise.resolve(docs);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(INDEX_URL, { credentials: 'same-origin' })
      .then(function (r) { if (!r.ok) throw new Error('index ' + r.status); return r.json(); })
      .then(function (d) { docs = d || []; return docs; })
      .catch(function () { docs = []; return docs; });
    return loadPromise;
  }

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlight(str, q) {
    var esc = escapeHtml(str);
    var re = new RegExp('(' + escapeRegExp(q) + ')', 'gi');
    return esc.replace(re, '<mark>$1</mark>');
  }

  function snippet(content, q) {
    var idx = content.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return '';
    var start = Math.max(0, idx - 16);
    var end = Math.min(content.length, idx + q.length + 22);
    var s = (start > 0 ? '…' : '') + content.slice(start, end) + (end < content.length ? '…' : '');
    return highlight(s, q);
  }

  function run(q) {
    var ql = q.toLowerCase();
    var out = [];
    for (var i = 0; i < docs.length; i++) {
      var d = docs[i];
      var title = d.title || '';
      var content = d.content || '';
      var inTitle = title.toLowerCase().indexOf(ql) !== -1;
      var count = 0;
      var pos = 0;
      var low = content.toLowerCase();
      while ((pos = low.indexOf(ql, pos)) !== -1) { count++; pos += ql.length; }
      if (!inTitle && count === 0) continue;
      out.push({ d: d, inTitle: inTitle, count: count });
    }
    out.sort(function (a, b) {
      if (a.inTitle !== b.inTitle) return a.inTitle ? -1 : 1;
      return b.count - a.count;
    });
    return out.slice(0, 60);
  }

  function render(list, q) {
    activeIndex = -1;
    results.innerHTML = '';
    if (countEl) countEl.textContent = String(list.length);

    if (!list.length) {
      var empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = '没有找到相关内容，换个关键词试试';
      results.appendChild(empty);
      return;
    }

    var frag = document.createDocumentFragment();
    list.forEach(function (item) {
      var a = document.createElement('a');
      a.className = 'search-item';
      a.href = item.d.url + '?q=' + encodeURIComponent(q);
      a.setAttribute('role', 'option');

      var titleText = /^\d{4}$/.test(item.d.title) ? item.d.title + ' 年' : item.d.title;

      var t = document.createElement('span');
      t.className = 'search-item-title';
      t.innerHTML = highlight(titleText, q);
      a.appendChild(t);

      var sn = snippet(item.d.content, q);
      if (sn) {
        var s = document.createElement('span');
        s.className = 'search-item-snippet';
        s.innerHTML = sn;
        a.appendChild(s);
      }

      var meta = document.createElement('span');
      meta.className = 'search-item-meta';
      meta.textContent = '匹配 ' + item.count + ' 处';
      a.appendChild(meta);

      frag.appendChild(a);
    });
    results.appendChild(frag);
  }

  function doSearch() {
    var q = input.value.replace(/^\s+|\s+$/g, '');
    if (!q) {
      results.innerHTML = '';
      if (countEl) countEl.textContent = '0';
      var hint = document.createElement('p');
      hint.className = 'search-empty';
      hint.textContent = '输入关键词，搜索全部年份的资讯';
      results.appendChild(hint);
      return;
    }
    loadIndex().then(function () { render(run(q), q); });
  }

  input.addEventListener('input', function () {
    window.clearTimeout(debounceTimer);
    debounceTimer = window.setTimeout(doSearch, 120);
    if (clearBtn) clearBtn.hidden = !input.value;
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', function () {
      input.value = '';
      input.focus();
      doSearch();
      clearBtn.hidden = true;
    });
  }

  function setActive(items) {
    Array.prototype.forEach.call(items, function (el, i) {
      el.classList.toggle('is-active', i === activeIndex);
      if (i === activeIndex) el.scrollIntoView({ block: 'nearest' });
    });
  }

  input.addEventListener('keydown', function (e) {
    var items = results.querySelectorAll('.search-item');
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!items.length) return;
      activeIndex = Math.min(activeIndex + 1, items.length - 1);
      setActive(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      activeIndex = Math.max(activeIndex - 1, 0);
      setActive(items);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && items[activeIndex]) {
        e.preventDefault();
        items[activeIndex].click();
      }
    }
  });

  results.addEventListener('mousemove', function (e) {
    var item = e.target.closest ? e.target.closest('.search-item') : null;
    if (!item) return;
    var items = results.querySelectorAll('.search-item');
    activeIndex = Array.prototype.indexOf.call(items, item);
    setActive(items);
  });

  /* 页面内高亮：从 URL ?q= 读取关键词，像 Ctrl+F 一样定位并标记 */
  function highlightInPage() {
    var params = new URLSearchParams(location.search);
    var q = (params.get('q') || '').replace(/^\s+|\s+$/g, '');
    if (!q) return;

    var root = document.querySelector('article.page');
    if (!root) return;

    var ql = q.toLowerCase();
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentElement;
        if (!p) return NodeFilter.FILTER_REJECT;
        var tag = p.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'MARK' ||
            tag === 'TEXTAREA' || tag === 'INPUT' || tag === 'SELECT') {
          return NodeFilter.FILTER_REJECT;
        }
        return node.nodeValue && node.nodeValue.toLowerCase().indexOf(ql) !== -1
          ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });

    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);

    var first = null;
    nodes.forEach(function (node) {
      var text = node.nodeValue;
      var low = text.toLowerCase();
      var frag = document.createDocumentFragment();
      var idx = 0;
      var pos;
      while ((pos = low.indexOf(ql, idx)) !== -1) {
        if (pos > idx) frag.appendChild(document.createTextNode(text.slice(idx, pos)));
        var m = document.createElement('mark');
        m.className = 'search-hl';
        m.textContent = text.slice(pos, pos + q.length);
        frag.appendChild(m);
        if (!first) first = m;
        idx = pos + q.length;
      }
      if (idx < text.length) frag.appendChild(document.createTextNode(text.slice(idx)));
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });

    if (first) {
      first.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      var u = new URL(location.href);
      u.searchParams.delete('q');
      history.replaceState(null, '', u.pathname + u.search + u.hash);
    }
  }

  highlightInPage();
})();
