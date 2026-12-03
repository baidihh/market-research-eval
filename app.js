/* 市调匹配评测平台 · 演示页交互（纯前端，无后端请求） */
(function () {
  'use strict';

  /* ---------- 页签切换 ---------- */
  const navItems = Array.from(document.querySelectorAll('.nav-item'));
  const panels = Array.from(document.querySelectorAll('.panel'));

  function activate(tab) {
    navItems.forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });
    panels.forEach(function (p) {
      p.classList.toggle('active', p.id === 'tab-' + tab);
    });
    try {
      if (location.hash !== '#' + tab) {
        history.replaceState(null, '', '#' + tab);
      }
    } catch (e) { /* file:// 下个别浏览器不允许改 hash，忽略即可 */ }
    document.getElementById('content').scrollTop = 0;
  }

  /* 支持 #run 这类锚点直达，便于对外演示时直接分享某一页 */
  const initialTab = (location.hash || '').replace('#', '');
  if (initialTab && document.getElementById('tab-' + initialTab)) {
    activate(initialTab);
  }

  navItems.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activate(btn.dataset.tab);
    });
  });

  /* 概览页按钮直达 */
  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activate(btn.dataset.goto);
    });
  });

  /* ---------- 评测集卡片选中 ---------- */
  const dsCards = Array.from(document.querySelectorAll('.ds-card'));
  dsCards.forEach(function (card) {
    card.addEventListener('click', function () {
      dsCards.forEach(function (c) { c.classList.remove('active'); });
      card.classList.add('active');
    });
  });

  /* ---------- 代码弹层 ---------- */
  const modal = document.getElementById('code-modal');
  const btnCode = document.getElementById('btn-code');

  function openModal() { if (modal) modal.hidden = false; }
  function closeModal() { if (modal) modal.hidden = true; }

  if (btnCode) btnCode.addEventListener('click', openModal);
  if (modal) {
    modal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeModal);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeModal();
  });

  /* ---------- 只看有变化 ---------- */
  const onlyChanged = document.getElementById('only-changed');
  const diffBody = document.getElementById('diff-body');
  const diffCount = document.getElementById('diff-count');

  function applyChangedFilter() {
    if (!diffBody || !onlyChanged) return;
    const checked = onlyChanged.checked;
    let shown = 0;
    Array.from(diffBody.children).forEach(function (tr) {
      const isFlat = !!tr.querySelector('.delta.flat');
      const hide = checked && isFlat;
      tr.style.display = hide ? 'none' : '';
      if (!hide) shown += 1;
    });
    if (diffCount) diffCount.textContent = shown + ' 条';
  }

  if (onlyChanged) {
    onlyChanged.addEventListener('change', applyChangedFilter);
    applyChangedFilter();
  }

  /* ---------- 重新跑一遍（演示动画） ---------- */
  const btnRerun = document.getElementById('btn-rerun');
  const bar = document.getElementById('progress-bar');
  const state = document.getElementById('run-state');
  let running = false;

  function setState(html) { if (state) state.innerHTML = html; }

  if (btnRerun && bar) {
    btnRerun.addEventListener('click', function () {
      if (running) return;
      running = true;
      btnRerun.disabled = true;

      const total = 40;
      let done = 0;
      bar.style.width = '0%';
      setState('<span class="dot" style="background:#1677ff"></span>运行中 · 0 / ' + total);

      const timer = setInterval(function () {
        done += Math.max(1, Math.round(total / 26));
        if (done >= total) done = total;
        bar.style.width = (done / total * 100) + '%';
        setState('<span class="dot" style="background:#1677ff"></span>运行中 · ' + done + ' / ' + total);

        if (done >= total) {
          clearInterval(timer);
          setTimeout(function () {
            setState('<span class="dot dot-ok"></span>已完成 · ' + total + ' / ' + total);
            running = false;
            btnRerun.disabled = false;
          }, 320);
        }
      }, 90);
    });
  }

  /* ---------- 导出归档（演示） ---------- */
  const btnExport = document.getElementById('btn-export');
  if (btnExport) {
    btnExport.addEventListener('click', function () {
      const old = btnExport.textContent;
      btnExport.textContent = '已生成演示归档';
      btnExport.disabled = true;
      setTimeout(function () {
        btnExport.textContent = old;
        btnExport.disabled = false;
      }, 1600);
    });
  }

  /* ---------- 明细行展开（演示） ---------- */
  document.querySelectorAll('.detail-tbl tbody tr.clickable').forEach(function (tr) {
    tr.addEventListener('click', function (e) {
      if (e.target.closest('a')) return;
      const next = tr.nextElementSibling;
      if (next && next.classList.contains('expand-row')) {
        next.remove();
        return;
      }
      const expect = tr.children[1] ? tr.children[1].textContent.trim() : '';
      const got = tr.children[2] ? tr.children[2].textContent.trim() : '';
      const title = tr.children[4] ? tr.children[4].textContent.trim() : '';

      const row = document.createElement('tr');
      row.className = 'expand-row';
      row.innerHTML =
        '<td colspan="7">' +
          '<div class="expand-box">' +
            '<div><span class="muted">期望：</span>' + expect + '</div>' +
            '<div><span class="muted">预测：</span>' + got + '</div>' +
            '<div><span class="muted">识别标题：</span><b>' + title + '</b></div>' +
            '<div><span class="muted">OCR 文字块：</span>已脱敏（演示不展示原始块）</div>' +
          '</div>' +
        '</td>';
      tr.after(row);
    });
  });
})();
