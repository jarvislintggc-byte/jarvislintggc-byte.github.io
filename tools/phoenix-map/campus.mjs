const phases = [
  ['第一廠 · 已量產', '2024 年第四季開始量產 N4。'],
  ['第二廠 · 主體建築完成', 'N3 量產目標為 2027 年下半年。'],
  ['第三廠 · 已動土', '2025 年 4 月動土，規劃導入 N2 與 A16。'],
  ['第四廠與第一座先進封裝廠 · 初期工程', '2026 年初進入初期工程，量產日期待公布。'],
  ['第五廠 · 已動土', '2026 年 12 月 4 日舉行動土典禮。台積電也在當日公布南園區規劃，第五廠的製程配置及量產日期待公布。']
];
const investment = [
  ['2020 年', '120 億美元，宣布在亞利桑那州設廠。'],
  ['2022 年', '400 億美元，計畫擴及第二座晶圓廠。'],
  ['2024 年', '650 億美元，加入第三座晶圓廠。'],
  ['2025 年', '1,650 億美元，擴大美國晶圓製造、先進封裝及研發布局。'],
  ['2026 年 7 月', '2,650 億美元，美國投資計畫再增加 1,000 億美元。'],
  ['2026 年 12 月', '第五廠動土，累計宣布金額維持 2,650 億美元。']
];
const campus = ['台積電亞利桑那園區', 'https://www.tsmc.com/static/abouttsmcaz/index.htm'];
const groundbreaking = ['台積電第五廠公告', 'https://pr.tsmc.com/chinese/news/3358'];
const nist = ['美國商務部 7 月公告', 'https://www.nist.gov/news-events/news/2026/07/trump-administration-secures-additional-100-billion-us-semiconductor'];
const report = ['TSTEA 投資歷程整理', 'https://tsteatw.org/tsmc-arizona-expansion/'];

export function renderCampus(root, node, explore) {
  function section(title, rows, sources, open) {
    const details = node('details', undefined, 'campus-section');
    details.open = open;
    details.append(node('summary', title));
    const list = node('dl');
    for (const [label, value] of rows) list.append(node('dt', label), node('dd', value));
    details.append(list);
    for (const [label, href] of sources) {
      const link = node('a', label + ' ↗');
      Object.assign(link, {href, target:'_blank', rel:'noopener noreferrer'});
      details.append(link);
    }
    root.append(details);
  }
  root.append(node('h3', '園區進度'), node('small', '更新至 2026 年 12 月 5 日 · 地圖標記代表園區'));
  const actions = node('div', undefined, 'campus-actions');
  for (const [label, layer] of [['查看周邊產業能力','supply'], ['查看周邊大學校園','institutions']]) {
    const button = node('button', label);
    button.addEventListener('click', () => explore(layer));
    actions.append(button);
  }
  root.append(actions);
  section('各廠進度與量產目標', phases, [campus, groundbreaking], true);
  section('歷年宣布投資額（累計）', investment, [report, nist, groundbreaking], false);
}
