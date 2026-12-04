/* 市调匹配评测平台 · 演示页交互（纯前端，无后端请求） */
(function () {
  'use strict';

  const DATA = window.DemoData;
  if (!DATA) throw new Error('demo-data.js 未加载');
  DATA.validate(DATA.datasets);
  const RUN_DS = DATA.datasets.find(function (ds) { return ds.run; });
  const V8 = DATA.metrics(RUN_DS, 'v8');
  const V9 = DATA.metrics(RUN_DS, 'v9');
  const ALL_V8 = DATA.aggregate(DATA.datasets, 'v8');
  const ALL_V9 = DATA.aggregate(DATA.datasets, 'v9');

  function esc(value) {
    return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function deltaClass(value, inverse) {
    if (!value) return 'flat';
    const good = inverse ? value < 0 : value > 0;
    return good ? 'up' : 'down';
  }

  function verdictTag(verdict, label) {
    const cls = verdict === 'ok' ? 'tag-green' : verdict === 'bad' ? 'tag-red' : verdict === 'spec' ? 'tag-blue' : 'tag-orange';
    return '<span class="tag ' + cls + '">' + esc(label) + '</span>';
  }

  /* ---------- 评测集卡片 ---------- */
  const datasetCards = document.getElementById('dataset-cards');
  if (datasetCards) {
    datasetCards.innerHTML = DATA.datasets.map(function (ds, index) {
      return '<article class="card ds-card' + (index === 0 ? ' active' : '') + '" data-ds="' + esc(ds.id) + '">' +
        '<div class="ds-head"><span class="tag tag-' + esc(ds.tone) + '">' + esc(ds.kind) + '</span><span class="ds-ver">v1</span></div>' +
        '<h3>' + esc(ds.name) + '</h3>' +
        '<div class="ds-meta">' + esc(ds.date) + ' · ' + esc(ds.sampling) + '</div>' +
        '<div class="ds-nums"><div><b>' + ds.total + '</b><span>商品</span></div><div><b>' + ds.total + '</b><span>图片</span></div><div><b>' + ds.total + '</b><span>标注对</span></div></div>' +
        '<div class="ds-foot"><span class="frozen">● 已冻结</span><span>' + esc(ds.note) + '</span></div>' +
      '</article>';
    }).join('');
  }

  /* ---------- 五集矩阵与汇总 ---------- */
  const matrixBody = document.getElementById('dataset-matrix-body');
  if (matrixBody) {
    matrixBody.innerHTML = DATA.datasets.map(function (ds) {
      const a = DATA.metrics(ds, 'v8');
      const b = DATA.metrics(ds, 'v9');
      const delta = Math.round((b.exactRate - a.exactRate) * 10) / 10;
      return '<tr>' +
        '<td><b>' + esc(ds.short) + '</b><span class="sub">' + esc(ds.kind) + '</span></td>' +
        '<td>' + DATA.rateText(a.exactRate) + '<span class="sub">' + a.exact + '/' + a.total + '</span></td>' +
        '<td><b>' + DATA.rateText(b.exactRate) + '</b><span class="sub">' + b.exact + '/' + b.total + '</span></td>' +
        '<td><span class="delta ' + deltaClass(delta) + '">' + DATA.deltaText(delta) + '</span></td>' +
        '<td><span class="ok-text">+' + ds.corrected + '</span> / <span class="bad-text">−' + ds.regressed + '</span></td>' +
        '<td>' + a.wrongSku + ' → <b>' + b.wrongSku + '</b></td>' +
      '</tr>';
    }).join('');

    const avgDelta = Math.round((ALL_V9.exactRate - ALL_V8.exactRate) * 10) / 10;
    document.getElementById('dataset-matrix-foot').innerHTML =
      '<tr><td><b>五集合计 / 加权平均</b><span class="sub">200 个共同配对</span></td>' +
      '<td>' + DATA.rateText(ALL_V8.exactRate) + '</td><td><b>' + DATA.rateText(ALL_V9.exactRate) + '</b></td>' +
      '<td><span class="delta up">' + DATA.deltaText(avgDelta) + '</span></td>' +
      '<td><span class="ok-text">+' + ALL_V9.corrected + '</span> / <span class="bad-text">−' + ALL_V9.regressed + '</span></td>' +
      '<td>' + ALL_V8.wrongSku + ' → <b>' + ALL_V9.wrongSku + '</b></td></tr>';
  }

  /* ---------- 主对照集指标 ---------- */
  const runMetrics = document.getElementById('run-metrics');
  if (runMetrics) {
    const cards = [
      { label: '档位准确率', a: V8.exactRate, b: V9.exactRate, count: V9.exact + '/' + V9.total, inverse: false },
      { label: 'SKU 准确率（含未绑定）', a: V8.skuRate, b: V9.skuRate, count: V9.skuExact + '/' + V9.total, inverse: false },
      { label: '绑定率', a: V8.boundRate, b: V9.boundRate, count: V9.bound + '/' + V9.total, inverse: false },
      { label: '错 SKU 误绑数', a: V8.wrongSku, b: V9.wrongSku, count: V9.wrongSku + ' 条', inverse: true, warn: true }
    ];
    runMetrics.innerHTML = cards.map(function (c) {
      const isCount = c.label.indexOf('数') >= 0;
      const delta = Math.round((c.b - c.a) * 10) / 10;
      const deltaText = isCount ? (delta > 0 ? '+' : '') + delta + ' 条 vs v8' : DATA.deltaText(delta) + ' vs v8';
      return '<div class="metric' + (c.warn ? ' metric-warn' : '') + '">' +
        '<div class="metric-label">' + c.label + '</div>' +
        '<div class="metric-value">' + (isCount ? c.b : DATA.rateText(c.b).replace('%', '<span>%</span>')) + (isCount ? '<span> 条</span>' : '') + '</div>' +
        '<div class="metric-sub">' + c.count + '</div>' +
        '<div class="metric-delta ' + deltaClass(delta, c.inverse) + '">' + deltaText + '</div>' +
      '</div>';
    }).join('');
  }

  const compareMetrics = document.querySelector('#compare-metrics tbody');
  if (compareMetrics) {
    const rows = [
      ['档位准确率', DATA.rateText(V8.exactRate), DATA.rateText(V9.exactRate), V9.exactRate - V8.exactRate, 'pp', false],
      ['SKU 准确率（含未绑定）', DATA.rateText(V8.skuRate), DATA.rateText(V9.skuRate), V9.skuRate - V8.skuRate, 'pp', false],
      ['绑定率', DATA.rateText(V8.boundRate), DATA.rateText(V9.boundRate), V9.boundRate - V8.boundRate, 'pp', false],
      ['同 SKU 准确率（仅已绑定）', DATA.rateText(V8.sameSkuRate), DATA.rateText(V9.sameSkuRate), V9.sameSkuRate - V8.sameSkuRate, 'pp', false],
      ['错 SKU 误绑数', V8.wrongSku + ' 条', V9.wrongSku + ' 条', V9.wrongSku - V8.wrongSku, ' 条', true],
      ['同 SKU 错包规', V8.sameSkuWrongSpec + ' 条', V9.sameSkuWrongSpec + ' 条', V9.sameSkuWrongSpec - V8.sameSkuWrongSpec, ' 条', true],
      ['应绑未绑', V8.unbound + ' 条', V9.unbound + ' 条', V9.unbound - V8.unbound, ' 条', true]
    ];
    compareMetrics.innerHTML = rows.map(function (r) {
      const delta = Math.round(r[3] * 10) / 10;
      const text = r[4] === 'pp' ? DATA.deltaText(delta) : (delta > 0 ? '+' : '') + delta + r[4];
      return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td><td><span class="delta ' + deltaClass(delta, r[5]) + '">' + text + '</span></td></tr>';
    }).join('');
  }

  const rejectBars = document.getElementById('reject-bars');
  if (rejectBars) {
    const total = DATA.rejectionReasons.reduce(function (n, r) { return n + r.count; }, 0);
    document.getElementById('reject-total').textContent = '未绑定 ' + total + ' 条';
    rejectBars.innerHTML = DATA.rejectionReasons.map(function (r) {
      const width = total ? Math.round(r.count / total * 100) : 0;
      return '<div class="bar-row"><span class="bar-label">' + esc(r.label) + '</span><div class="bar-track"><div class="bar-fill bar-' + r.tone + '" style="width:' + width + '%"></div></div><b>' + r.count + '</b></div>';
    }).join('');
  }

  const outcomeGrid = document.getElementById('outcome-grid');
  if (outcomeGrid) {
    const outcomes = [
      { label: '完全正确', count: V9.exact, cls: 'ok', hint: '商品行与包规均一致' },
      { label: '同 SKU · 错包规', count: V9.sameSkuWrongSpec, cls: 'spec', hint: '品类对，规格档错' },
      { label: '错 SKU 误绑', count: V9.wrongSku, cls: 'bad', hint: '已绑定，但串了商品' },
      { label: '应绑未绑', count: V9.unbound, cls: 'warn', hint: '阈值 / 并列 / 占用等' }
    ];
    outcomeGrid.innerHTML = outcomes.map(function (o) {
      return '<div class="outcome ' + o.cls + '"><b>' + o.count + '</b><span>' + o.label + '</span><small>' + o.hint + '</small></div>';
    }).join('');
  }

  const correctedTotal = document.getElementById('corrected-total');
  const regressedTotal = document.getElementById('regressed-total');
  if (correctedTotal) correctedTotal.textContent = ALL_V9.corrected;
  if (regressedTotal) regressedTotal.textContent = ALL_V9.regressed;
  const wrongSkuTotal = document.getElementById('wrong-sku-total');
  if (wrongSkuTotal) wrongSkuTotal.textContent = ALL_V8.wrongSku + ' → ' + ALL_V9.wrongSku;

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
  document.querySelectorAll('.ds-card').forEach(function (card) {
    card.addEventListener('click', function () {
      document.querySelectorAll('.ds-card').forEach(function (c) { c.classList.remove('active'); });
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
      predicted: '铁棍山药 · 精品 · 500g',
      verdict: 'spec',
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
      predicted: '—',
      verdict: 'warn',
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
      predicted: '老姜 · 带泥 · 500g',
      verdict: 'ok',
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
      predicted: '小油菜 · 约300g',
      verdict: 'ok',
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
    warn: { text: '未绑定', cls: 'verdict-warn' },
    spec: { text: '同 SKU · 错包规', cls: 'verdict-spec' }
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

  /* ---------- 逐条配对变化 ---------- */
  const onlyChanged = document.getElementById('only-changed');
  const diffBody = document.getElementById('diff-body');

  if (diffBody) {
    diffBody.innerHTML = DATA.changes.map(function (c) {
      const trend = c.v8.verdict === 'ok' && c.v9.verdict !== 'ok'
        ? '<span class="delta down">正确回退</span>'
        : c.v8.verdict !== 'ok' && c.v9.verdict === 'ok'
          ? '<span class="delta up">转正确</span>'
          : '<span class="delta flat">无变化</span>';
      return '<tr data-changed="' + (c.changed ? '1' : '0') + '">' +
        '<td>' + esc(c.expected) + '<span class="sub">' + esc(c.spec) + '</span></td>' +
        '<td>' + verdictTag(c.v8.verdict, c.v8.label) + '</td>' +
        '<td>' + verdictTag(c.v9.verdict, c.v9.label) + '</td>' +
        '<td>' + trend + '</td><td class="cause-cell">' + esc(c.cause) + '</td></tr>';
    }).join('');
  }

  function applyChangedFilter() {
    if (!diffBody || !onlyChanged) return;
    Array.from(diffBody.children).forEach(function (tr) {
      tr.style.display = onlyChanged.checked && tr.dataset.changed === '0' ? 'none' : '';
    });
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

  /* ---------- 逐条明细：由数据生成，并展示匹配证据 ---------- */
  const detailBody = document.getElementById('detail-body');
  if (detailBody) {
    detailBody.innerHTML = DATA.runSamples.map(function (s) {
      const rowClass = s.verdict === 'bad' ? ' row-bad' : s.verdict === 'warn' ? ' row-warn' : s.verdict === 'spec' ? ' row-spec' : '';
      const predicted = s.predicted === '—' ? '<span class="muted">—</span>' : esc(s.predicted);
      return '<tr class="clickable' + rowClass + '" data-img-key="' + esc(s.img) + '">' +
        '<td><div class="mini-shot" data-img="' + esc(s.img) + '" title="点击查看截图"><span>' + ({ cucumber: '🥒', lettuce: '🥬', cabbage: '🟣', eggplant: '🍆', mushroom: '🍄', ginger: '🫚', babycabbage: '🥬', yam: '🍠', greens: '🌿', scallion: '🧅' })[s.img] + '</span></div></td>' +
        '<td>' + esc(s.expected) + '<span class="sub">' + esc(s.spec) + '</span></td>' +
        '<td>' + predicted + '</td><td>' + verdictTag(s.verdict, s.label) + '</td>' +
        '<td>' + esc(s.title) + '</td><td><span class="src src-cache">同一 OCR</span></td><td class="mono">快照</td></tr>';
    }).join('');

    detailBody.querySelectorAll('tr.clickable').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e.target.closest('a, .mini-shot')) return;
        const next = tr.nextElementSibling;
        if (next && next.classList.contains('expand-row')) {
          next.remove();
          return;
        }
        const sample = DATA.runSamples.find(function (s) { return s.img === tr.dataset.imgKey; });
        const row = document.createElement('tr');
        row.className = 'expand-row';
        row.innerHTML = '<td colspan="7"><div class="expand-box">' +
          '<div><span class="muted">期望：</span>' + esc(sample.expected + ' · ' + sample.spec) + '</div>' +
          '<div><span class="muted">预测：</span>' + esc(sample.predicted) + '</div>' +
          '<div><span class="muted">标题 / 决策：</span><b>' + esc(sample.title) + '</b> · ' + esc(sample.reason) + '</div>' +
          '<div><span class="muted">Top1 分数 / 领先分：</span>' + sample.score + ' / ' + sample.lead + '（演示值，跨版本不可直接比较绝对分）</div>' +
          '<div><span class="muted">证据链：</span>OCR 文字块 → 标题定位 → 候选召回 → 名称/别名/规格打分 → 阈值与领先度 → 候选占用 → 判定</div>' +
        '</div></td>';
        tr.after(row);
      });
    });
  }
})();
