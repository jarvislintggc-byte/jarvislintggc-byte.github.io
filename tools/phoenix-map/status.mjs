// A record stores only the detailed code. Its group, translations and counts follow it.
const text=(zh,en,ja)=>({zh,en,ja});
export const allStatuses=text('所有狀態','All statuses','すべての状況');
export const groups={
  operating:text('營運中','Operating','稼働中'),
  construction:text('建設中','Under construction','建設中'),
  planning:text('規劃中','Planning','計画中'),
  delayed:text('暫緩中','On hold','保留中'),
  closed:text('已結束','Closed','終了')
};
export const statuses={
  operating:{group:'operating'},
  open:{group:'operating',detail:text('營業中','Open for business','営業中')},
  opened:{group:'operating',detail:text('已開設','Opened','開設済み')},
  construction:{group:'construction'},
  groundbreaking:{group:'construction',detail:text('已動土','Ground broken','着工済み')},
  announced:{group:'planning',detail:text('已宣布','Announced','発表済み')},
  evaluating:{group:'planning',detail:text('評估中','Under evaluation','検討中')},
  delayed:{group:'delayed',detail:text('延後／調整','Postponed or under review','延期・調整中')},
  land_acquired_delayed:{group:'delayed',detail:text('已購地／進度延後','Land acquired, project delayed','用地取得済み・計画に遅れ')},
  temporarily_closed:{group:'delayed',detail:text('暫停營業','Temporarily closed','臨時休業')},
  closed:{group:'closed',detail:text('已歇業','Out of business','廃業')},
  former_site:{group:'closed',detail:text('歷史據點','Former location','旧所在地')},
  // These describe the type of record, not the operating stage.
  background:{detail:text('企業背景','Company background','企業情報')},
  facility:{detail:text('設施據點','Facility','施設')},
  registered_only:{detail:text('法人已成立','Registered','法人設立')}
};

export function statusCounts(rows){
  const counts={all:rows.length};
  for(const row of rows){
    const group=statuses[row.status]?.group;
    if(group)counts[group]=(counts[group]||0)+1;
  }
  return counts;
}
