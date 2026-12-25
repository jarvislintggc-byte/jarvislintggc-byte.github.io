const phases = [
  ['第一廠 · 已量產', '2024 年第四季開始量產 N4。'],
  ['第二廠 · 設備搬入與安裝', '2025 年完成廠房主體，2026 年 10 月法說會將 N3 量產目標提前至 2027 年第三季。'],
  ['第三廠 · 已動土', '2025 年 4 月動土，規劃導入 N2 和 A16，目標在 2020 年代結束前量產。'],
  ['第四廠與第一座先進封裝廠 · 初期工程', '2026 年初啟動初期工程，首座先進封裝廠將讓更多晶圓在當地完成後段加工。'],
  ['第五廠與南園區 · 動土典禮', '2026 年 12 月 4 日舉行象徵性動土典禮。台積電公布的 A14 製程屬南北園區整體規劃，未指定由第五廠生產。']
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
const earnings = ['台積電第三季法說會', 'https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-10/eba4fac72873bf546b669bd2b5d973df5c93215d/TSMC%203Q26%20Transcript.pdf'];
const announcements = [['台積電第二廠公告','https://pr.tsmc.com/english/news/2977'],['台積電第三廠公告','https://pr.tsmc.com/english/news/3122'],['台積電美國擴建計畫','https://pr.tsmc.com/english/news/3210']];

export function renderCampus(root, node) {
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
  root.append(node('h3', '園區進度'), node('small', '2026 年 12 月 · 鳳凰城北部'));
  section('各廠進度與量產目標', phases, [campus, earnings, groundbreaking], true);
  section('美國投資計畫（歷次公布總額）', investment.slice().reverse(), [...announcements, nist], false);
}
