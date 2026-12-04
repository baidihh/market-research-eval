/*
 * 公开演示的唯一数据源。
 * 所有城市、商品、样本编号、批次计数与成绩均为虚构；不包含公司原始记录。
 * total = exact + sameSkuWrongSpec + wrongSku + unbound
 * skuExact = exact + sameSkuWrongSpec
 * bound = skuExact + wrongSku
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.DemoData = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const datasets = [
    {
      id: 'param-veg',
      name: '华东 A 城 · 蔬菜分层',
      short: '蔬菜调参集',
      kind: '调参集',
      tone: 'blue',
      date: '2026-11-10',
      sampling: '单城市 · 蔬菜品类分层',
      note: '用于规则调试，不作为泛化结论',
      total: 40,
      corrected: 0,
      regressed: 0,
      v8: { exact: 34, skuExact: 35, bound: 36 },
      v9: { exact: 34, skuExact: 36, bound: 37 }
    },
    {
      id: 'param-full',
      name: '华东 A 城 · 全品类随机',
      short: '全品类调参集',
      kind: '调参集',
      tone: 'blue',
      date: '2026-11-10',
      sampling: '同城市 · class1 配额分层',
      note: '保留全品类回归，防止只优化蔬菜',
      total: 40,
      corrected: 0,
      regressed: 1,
      v8: { exact: 36, skuExact: 37, bound: 37 },
      v9: { exact: 35, skuExact: 36, bound: 36 }
    },
    {
      id: 'hold-city',
      name: '华南 B 城 · 全品类随机',
      short: '换城市留出集',
      kind: '留出集',
      tone: 'purple',
      date: '2026-11-10',
      sampling: '换城市 · 多平台混存 · 零样本重叠',
      note: '验证跨城市泛化；本页主对照批次',
      total: 40,
      corrected: 3,
      regressed: 1,
      run: true,
      v8: { exact: 29, skuExact: 30, bound: 31 },
      v9: { exact: 31, skuExact: 32, bound: 33 }
    },
    {
      id: 'hold-date',
      name: '华北 C 城 · 换日期留出',
      short: '换日期留出集',
      kind: '留出集',
      tone: 'purple',
      date: '2026-11-09',
      sampling: '换日期 · 全品类分层 · 零样本重叠',
      note: '验证时间漂移，不参与规则调试',
      total: 40,
      corrected: 1,
      regressed: 1,
      v8: { exact: 30, skuExact: 31, bound: 32 },
      v9: { exact: 30, skuExact: 31, bound: 31 }
    },
    {
      id: 'new-city',
      name: '华中 D 城 · 新城市抽检',
      short: '新城市抽检',
      kind: '新增城市',
      tone: 'orange',
      date: '2026-11-11',
      sampling: '新城市 · 20 个一级品类分层',
      note: '用于观察陌生城市与新版式下的失败类型',
      total: 40,
      corrected: 4,
      regressed: 1,
      v8: { exact: 31, skuExact: 31, bound: 31 },
      v9: { exact: 34, skuExact: 34, bound: 34 }
    }
  ];

  const changes = [
    {
      expected: '老姜',
      spec: '带泥 · 500g',
      v8: { verdict: 'bad', label: '误绑 · 普通生姜' },
      v9: { verdict: 'ok', label: '正确 · 老姜' },
      changed: true,
      cause: '别名 + 标题定位修正'
    },
    {
      expected: '小油菜',
      spec: '约 300g',
      v8: { verdict: 'warn', label: '未绑定 · 低于阈值' },
      v9: { verdict: 'ok', label: '正确 · 小油菜' },
      changed: true,
      cause: '上海青 → 小油菜别名命中'
    },
    {
      expected: '大葱',
      spec: '约 500g',
      v8: { verdict: 'warn', label: '未绑定 · 候选被占用' },
      v9: { verdict: 'ok', label: '正确 · 大葱' },
      changed: true,
      cause: '候选冲突与领先分改善'
    },
    {
      expected: '鲜香菇',
      spec: '250g',
      v8: { verdict: 'ok', label: '正确 · 鲜香菇' },
      v9: { verdict: 'warn', label: '未绑定 · 低于阈值' },
      changed: true,
      cause: '回退：整行标题引入噪声'
    },
    {
      expected: '铁棍山药',
      spec: '精品 · 1kg',
      v8: { verdict: 'spec', label: '错档 · 500g' },
      v9: { verdict: 'spec', label: '错档 · 500g' },
      changed: false,
      cause: '两版均未读出包规'
    },
    {
      expected: '黄瓜',
      spec: '普通灰条 · 500g',
      v8: { verdict: 'ok', label: '正确 · 黄瓜' },
      v9: { verdict: 'ok', label: '正确 · 黄瓜' },
      changed: false,
      cause: '稳定正确'
    }
  ];

  const runSamples = [
    { img: 'cucumber', expected: '黄瓜', spec: '普通灰条 · 500g', predicted: '黄瓜 · 普通灰条 · 500g', verdict: 'ok', label: '完全正确', title: '黄瓜 约500g', score: 4.2, lead: 1.4, reason: '高置信领先，绑定正确' },
    { img: 'lettuce', expected: '圆生菜', spec: '约 400g', predicted: '圆生菜 · 约400g', verdict: 'ok', label: '完全正确', title: '优质圆生菜 400g±', score: 4.0, lead: 1.2, reason: '标题与别名均命中' },
    { img: 'cabbage', expected: '紫甘蓝', spec: '约 1kg', predicted: '紫甘蓝 · 约1kg', verdict: 'ok', label: '完全正确', title: '紫甘蓝 1kg/个', score: 4.4, lead: 1.6, reason: '品类与规格一致' },
    { img: 'eggplant', expected: '长茄子', spec: '约 500g', predicted: '长茄子 · 约500g', verdict: 'ok', label: '完全正确', title: '长茄子 500g起', score: 3.9, lead: 1.1, reason: '规格“起”按约量归一' },
    { img: 'mushroom', expected: '鲜香菇', spec: '250g', predicted: '—', verdict: 'warn', label: '未绑定', title: '鲜香菇 250g 盒装', score: 2.7, lead: 0.4, reason: 'v9 回退：整行噪声导致低于阈值' },
    { img: 'ginger', expected: '老姜', spec: '带泥 · 500g', predicted: '老姜 · 带泥 · 500g', verdict: 'ok', label: '完全正确', title: '生姜 500g', score: 3.8, lead: 1.3, reason: '生姜 → 老姜别名命中；v8 曾误绑普通生姜' },
    { img: 'babycabbage', expected: '娃娃菜', spec: '3 颗装', predicted: '娃娃菜 · 3颗装', verdict: 'ok', label: '完全正确', title: '娃娃菜 3颗/袋', score: 4.1, lead: 1.5, reason: '包装单位归一' },
    { img: 'yam', expected: '铁棍山药', spec: '精品 · 1kg', predicted: '铁棍山药 · 精品 · 500g', verdict: 'spec', label: '同 SKU 错包规', title: '铁棍山药 1kg 精品', score: 3.6, lead: 0.8, reason: '标题有 1kg，但候选规格证据未被正确采用' },
    { img: 'greens', expected: '小油菜', spec: '约 300g', predicted: '小油菜 · 约300g', verdict: 'ok', label: '完全正确', title: '上海青 300g', score: 3.5, lead: 1.0, reason: '上海青 → 小油菜；v8 因别名缺失拒绑' },
    { img: 'scallion', expected: '大葱', spec: '约 500g', predicted: '大葱 · 约500g', verdict: 'ok', label: '完全正确', title: '山东大葱 500g', score: 4.0, lead: 1.2, reason: '候选冲突解除；v8 曾 all-used' }
  ];

  const rejectionReasons = [
    { key: 'below-threshold', label: '低于阈值', count: 4, tone: 'blue' },
    { key: 'tie', label: '并列 / 领先不足', count: 1, tone: 'orange' },
    { key: 'all-used', label: '候选被占用', count: 1, tone: 'purple' },
    { key: 'no-candidate', label: '无候选', count: 1, tone: 'gray' }
  ];

  function pct(n, d) {
    return d ? Math.round((n / d) * 10000) / 100 : null;
  }

  function rateText(value) {
    return value === null || value === undefined ? '—' : value.toFixed(1) + '%';
  }

  function deltaText(value, suffix) {
    if (!value) return '持平';
    const rounded = Math.round(value * 10) / 10;
    return (rounded > 0 ? '+' : '') + rounded + (suffix || 'pp');
  }

  function metrics(dataset, version) {
    const raw = dataset[version];
    const total = dataset.total;
    const exact = raw.exact;
    const skuExact = raw.skuExact;
    const bound = raw.bound;
    return {
      total,
      exact,
      skuExact,
      bound,
      sameSkuWrongSpec: skuExact - exact,
      wrongSku: bound - skuExact,
      unbound: total - bound,
      exactRate: pct(exact, total),
      skuRate: pct(skuExact, total),
      boundRate: pct(bound, total),
      sameSkuRate: pct(skuExact, bound)
    };
  }

  function aggregate(list, version) {
    const totals = list.reduce(function (sum, ds) {
      const m = metrics(ds, version);
      sum.total += m.total;
      sum.exact += m.exact;
      sum.skuExact += m.skuExact;
      sum.bound += m.bound;
      sum.wrongSku += m.wrongSku;
      sum.corrected += ds.corrected;
      sum.regressed += ds.regressed;
      return sum;
    }, { total: 0, exact: 0, skuExact: 0, bound: 0, wrongSku: 0, corrected: 0, regressed: 0 });
    totals.exactRate = pct(totals.exact, totals.total);
    totals.skuRate = pct(totals.skuExact, totals.total);
    totals.boundRate = pct(totals.bound, totals.total);
    return totals;
  }

  function validate(list) {
    if (!Array.isArray(list) || !list.length) throw new Error('demo datasets missing');
    list.forEach(function (ds) {
      ['v8', 'v9'].forEach(function (v) {
        const m = metrics(ds, v);
        if (m.exact < 0 || m.sameSkuWrongSpec < 0 || m.wrongSku < 0 || m.unbound < 0) {
          throw new Error(ds.id + ' ' + v + ' has negative outcome count');
        }
        if (m.exact + m.sameSkuWrongSpec + m.wrongSku + m.unbound !== ds.total) {
          throw new Error(ds.id + ' ' + v + ' outcomes do not sum to total');
        }
      });
      const gain = ds.v9.exact - ds.v8.exact;
      if (gain !== ds.corrected - ds.regressed) {
        throw new Error(ds.id + ' corrected/regressed counts do not match exact delta');
      }
    });
    const run = list.filter(function (ds) { return ds.run; });
    if (run.length !== 1) throw new Error('exactly one run dataset is required');
    const unbound = metrics(run[0], 'v9').unbound;
    const rejected = rejectionReasons.reduce(function (sum, reason) { return sum + reason.count; }, 0);
    if (unbound !== rejected) {
      throw new Error('rejection reasons do not sum to unbound count');
    }
    return true;
  }

  return {
    datasets,
    changes,
    runSamples,
    rejectionReasons,
    metrics,
    aggregate,
    validate,
    rateText,
    deltaText,
    pct
  };
});
