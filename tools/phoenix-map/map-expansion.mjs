import {taiwanExpansion} from './taiwan-expansion.mjs';
import {japanSites} from './japan.mjs';

// Kanto's existing records keep their original IDs, photos and history.
const kanto = {
  japanese:true,
  aliases:'Kanto-PPC 關東鑫林 関東化学 關東化學 Kanto Chemical 日本 日商 日系 Japanese Japan'
};
const kppc = taiwanExpansion.updates['co:kppc'];
export const mapExpansion = {
  updates:{
    ...taiwanExpansion.updates,
    'co:kppc':{...kppc,...kanto,sources:[...kppc.sources,'https://www.kanto.co.jp/english/corp/group.html']}
  },
  additions:[
    ...taiwanExpansion.additions.map(row=>row.id==='tw:kanto-jv'
      ? {...row,...kanto,aliases:[row.aliases,kanto.aliases].join(' ')} : row),
    ...japanSites
  ]
};
