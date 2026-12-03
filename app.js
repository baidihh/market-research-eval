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

  /* ---------- 弹层（代码 / 截图共用） ---------- */
  const codeModal = document.getElementById('code-modal');
  const imgModal = document.getElementById('img-modal');
  const btnCode = document.getElementById('btn-code');

  function closeAllModals() {
    document.querySelectorAll('.modal').forEach(function (m) { m.hidden = true; });
  }

  if (btnCode && codeModal) {
    btnCode.addEventListener('click', function () { codeModal.hidden = false; });
  }

  document.querySelectorAll('.modal').forEach(function (m) {
    m.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeAllModals);
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeAllModals();
  });

  /* ---------- 市调截图 mock 与预览 ---------- */
  const IMAGES = {
    cucumber: {
      name: '黄瓜', emoji: '🥒', spec: '约500g', price: '3.99', orig: '5.20',
      tags: ['当日达', '爆款'], sales: '2.3万+',
      ocr: '黄瓜 约500g',
      label: '黄瓜 · 普通灰条 · 500g',
      predicted: '黄瓜 · 普通灰条 · 500g',
      verdict: 'ok',
      others: [['西红柿', '4.80', '🍅'], ['水果黄瓜', '6.90', '🥒']]
    },
    lettuce: {
      name: '圆生菜', emoji: '🥬', spec: '约400g', price: '3.90', orig: '5.10',
      tags: ['当日达', '新鲜直达'], sales: '8600+',
      ocr: '优质圆生菜 400g±',
      label: '圆生菜 · 约400g',
      predicted: '圆生菜 · 约400g',
      verdict: 'ok',
      others: [['球生菜', '3.60', '🥬'], ['奶油生菜', '4.20', '🥬']]
    },
    yam: {
      platform: '平台 B',
      name: '铁棍山药', emoji: '🍠', spec: '1kg', price: '12.90', orig: '16.80',
      tags: ['精品', '产地直发'], sales: '3200+',
      ocr: '铁棍山药 1kg 精品',
      label: '铁棍山药 · 精品 · 1kg',
      predicted: '铁棍山药 · 精品 · 1kg',
      verdict: 'ok',
      others: [['山药', '9.90', '🍠'], ['淮山', '11.50', '🍠']]
    },
    cabbage: {
      name: '紫甘蓝', emoji: '🟣', spec: '约1kg', price: '4.50', orig: '5.90',
      tags: ['当日达'], sales: '5100+',
      ocr: '紫甘蓝 1kg/个',
      label: '紫甘蓝 · 约1kg',
      predicted: '紫甘蓝 · 约1kg',
      verdict: 'ok',
      others: [['绿甘蓝', '3.30', '🥬'], ['紫甘蓝丝', '5.20', '🟣']]
    },
    mushroom: {
      platform: '平台 C',
      name: '鲜香菇', emoji: '🍄', spec: '250g', price: '5.80', orig: '7.50',
      tags: ['当日达', '盒装'], sales: '1.1万+',
      ocr: '鲜香菇 250g 盒装',
      label: '鲜香菇 · 250g',
      predicted: '鲜香菇 · 250g',
      verdict: 'ok',
      others: [['干香菇', '9.80', '🍄'], ['金针菇', '3.50', '🍄']]
    },
    eggplant: {
      name: '长茄子', emoji: '🍆', spec: '约500g', price: '4.20', orig: '5.60',
      tags: ['产地直发'], sales: '7800+',
      ocr: '长茄子 500g起',
      label: '长茄子 · 约500g',
      predicted: '长茄子 · 约500g',
      verdict: 'ok',
      others: [['圆茄子', '4.50', '🍆'], ['紫长茄', '5.10', '🍆']]
    },
    ginger: {
      platform: '平台 B',
      name: '老姜', emoji: '🥔', spec: '500g', price: '6.90', orig: '8.80',
      tags: ['带泥', '香辛'], sales: '4300+',
      ocr: '生姜 500g',
      label: '老姜 · 带泥 · 500g',
      predicted: '生姜 · 500g',
      verdict: 'bad',
      others: [['大蒜', '5.50', '🧄'], ['小米辣', '7.20', '🌶️']]
    },
    babycabbage: {
      name: '娃娃菜', emoji: '🥬', spec: '3颗装', price: '5.50', orig: '6.90',
      tags: ['当日达', '净菜'], sales: '9200+',
      ocr: '娃娃菜 3颗/袋',
      label: '娃娃菜 · 3颗装',
      predicted: '娃娃菜 · 3颗装',
      verdict: 'ok',
      others: [['大白菜', '2.80', '🥬'], ['小白菜', '3.20', '🥬']]
    },
    greens: {
      name: '小油菜', emoji: '🌿', spec: '约300g', price: '2.99', orig: '3.80',
      tags: ['当日达'], sales: '1.5万+',
      ocr: '上海青 300g',
      label: '小油菜 · 约300g',
      predicted: '—',
      verdict: 'warn',
      others: [['菠菜', '4.50', '🌿'], ['茼蒿', '3.80', '🌿']]
    },
    scallion: {
      name: '大葱', emoji: '🌱', spec: '约500g', price: '3.50', orig: '4.50',
      tags: ['产地直发'], sales: '6800+',
      ocr: '山东大葱 500g',
      label: '大葱 · 约500g',
      predicted: '大葱 · 约500g',
      verdict: 'ok',
      others: [['小葱', '2.20', '🌿'], ['洋葱', '3.90', '🧅']]
    }
  };

  const VERDICT_TEXT = {
    ok:   { text: '正确', cls: 'verdict-ok' },
    bad:  { text: '误绑', cls: 'verdict-bad' },
    warn: { text: '未绑定', cls: 'verdict-warn' }
  };

  function phoneRow(item, isMain, d) {
    const name = isMain
      ? '<div class="ocr-wrap"><div class="phone-name">' + d.ocr + '</div><span class="ocr-tag">OCR 识别标题</span></div>'
      : '<div class="phone-name">' + item[0] + ' ' + d.spec + '</div>';
    const tags = isMain
      ? d.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('')
      : '<span>当日达</span>';
    return '' +
      '<div class="phone-row' + (isMain ? '' : ' disabled') + '">' +
        '<div class="phone-img">' + (isMain ? d.emoji : item[2]) + '</div>' +
        '<div class="phone-main">' +
          name +
          '<div class="phone-tags">' + tags + '</div>' +
          '<div class="phone-price"><b>¥' + (isMain ? d.price : item[1]) + '</b>' +
            (isMain ? '<s>¥' + d.orig + '</s><em>/份</em>' : '') +
          '</div>' +
          '<div class="phone-sales">已售 ' + (isMain ? d.sales : '1000+') + '</div>' +
        '</div>' +
      '</div>';
  }

  function buildPhone(d) {
    return '' +
      '<div class="phone">' +
        '<div class="phone-status"><span>9:41</span><span class="sig">5G ▮▮▮</span></div>' +
        '<div class="phone-search">🔍 搜索「' + d.name + '」</div>' +
        '<div class="phone-banner">今日特价 · 满 39 减 6 · 次日达</div>' +
        '<div class="phone-list">' +
          phoneRow(null, true, d) +
          d.others.map(function (o) { return phoneRow(o, false, d); }).join('') +
        '</div>' +
        '<div class="phone-stamp">示意截图 · 商品与价格均为演示数据</div>' +
        '<div class="phone-tabbar"><span class="on">首页</span><span>分类</span><span>购物车</span><span>我的</span></div>' +
      '</div>';
  }

  function buildInfo(d) {
    const v = VERDICT_TEXT[d.verdict] || VERDICT_TEXT.ok;
    return '' +
      '<div class="info-block">' +
        '<div class="info-title">图片信息</div>' +
        '<div class="info-row"><span>竞对平台</span><b>' + (d.platform || '平台 A') + '</b></div>' +
        '<div class="info-row"><span>采集城市</span><b>华东 A 城</b></div>' +
        '<div class="info-row"><span>采集时间</span><b>2026-11-10 14:32</b></div>' +
        '<div class="info-row"><span>图片尺寸</span><b>1080 × 1920</b></div>' +
        '<div class="info-row"><span>来源</span><b>市调记录回放</b></div>' +
      '</div>' +
      '<div class="info-block">' +
        '<div class="info-title">识别与判定</div>' +
        '<div class="info-row"><span>OCR 标题</span><b>' + d.ocr + '</b></div>' +
        '<div class="info-row"><span>标注商品</span><b>' + d.label + '</b></div>' +
        '<div class="info-row"><span>预测商品</span><b>' + d.predicted + '</b></div>' +
        '<div class="info-row"><span>本次判定</span><b class="' + v.cls + '">' + v.text + '</b></div>' +
      '</div>';
  }

  function openImage(key) {
    const d = IMAGES[key];
    if (!d || !imgModal) return;
    document.getElementById('img-modal-title').textContent = '竞对截图 · ' + d.name;
    document.getElementById('img-stage').innerHTML = buildPhone(d);
    document.getElementById('img-info').innerHTML = buildInfo(d);
    imgModal.hidden = false;
  }

  document.addEventListener('click', function (e) {
    const shot = e.target.closest('.mini-shot');
    if (shot && shot.dataset.img) openImage(shot.dataset.img);
  });

  /* 支持 ?img=cucumber 直接打开某张截图，便于演示与联调 */
  try {
    const imgKey = new URLSearchParams(location.search).get('img');
    if (imgKey) setTimeout(function () { openImage(imgKey); }, 0);
  } catch (e) { /* ignore */ }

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
      if (e.target.closest('a, .mini-shot')) return;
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
