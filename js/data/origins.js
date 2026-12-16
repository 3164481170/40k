export const ORIGINS = [
  {id:'guard', title:'星界军元帅', icon:'military', trait:'铁血征募', bonus:'military',
    ties:{munitorum:12, administratum:-8, astartes:12, assassinorum:-8},
    modifiers:{logistics:-4, stability:2, military:12, faith:-2}},
  {id:'church', title:'国教枢机', icon:'faith', trait:'万众祷声', bonus:'faith',
    ties:{ecclesiarchy:12, mechanicus:-8, custodes:12, grey_knights:-8},
    modifiers:{logistics:-3, stability:4, military:-5, faith:12}},
  {id:'mars', title:'铸造将军', icon:'gear', trait:'永燃熔炉', bonus:'logistics',
    ties:{mechanicus:12, ecclesiarchy:-8, astartes:12, custodes:-8},
    modifiers:{logistics:10, stability:-4, military:8, faith:-6}},
  {id:'admin', title:'内政部大总管', icon:'scroll', trait:'精密配给', bonus:'stability',
    ties:{administratum:12, munitorum:-8, assassinorum:12, astartes:-8},
    modifiers:{logistics:8, stability:9, military:-6, faith:-3}},
  {id:'ordo', title:'审判庭代表', icon:'cross', trait:'无声告解', bonus:'faith',
    ties:{inquisition:12, administratum:-8, grey_knights:12, custodes:-8},
    modifiers:{logistics:-6, stability:10, military:-3, faith:7}},
  {id:'navy', title:'帝国海军上将', icon:'ship', trait:'护航编队', bonus:'military',
    ties:{munitorum:12, inquisition:-8, custodes:12, assassinorum:-8},
    modifiers:{logistics:6, stability:-5, military:10, faith:-3}}
];

export const originOf = id => ORIGINS.find(o=>o.id===id);
export const BASELINE = 38;
const given = ['奥勒留','塞维琳','瓦莱里安','莉维娅','卡西乌斯','阿格里帕','奥克塔维娅','伊格纳修斯','卢修斯','维罗妮卡'];
const houses = ['瓦尔肯斯','德拉维尔','卡斯提安','莫尔坦','索拉里斯','冯·克莱斯特','维斯佩拉','杜兰德'];

export function nominees(count,random) {
  const origins = [...ORIGINS], first = [...given], last = [...houses];
  const take = list => list.splice(Math.floor(random()*list.length),1)[0];
  return Array.from({length:count},()=>({
    name:take(first)+'·'+take(last), origin:take(origins).id
  }));
}
