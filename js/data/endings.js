export const ENDINGS = {
  logistics:{
    title:'最后一粒圣粮',
    cause:'军粮耗尽，御前膳房也熄了火。七日后，书记员在空粮仓里发现了你的遗体。税吏照例称重，抵扣了本季的肉食欠额。',
    epitaph:'其一生所欠帝国者，已按净重偿清。'
  },
  stability:{
    title:'叛旗下的断头台',
    cause:'下巢暴民攻破总督尖塔，护卫将你交给人群以换取一刻钟的停火。你的头颅随最后一批什一税运抵泰拉。',
    epitaph:'以一人之首，换得十五分钟的太平。'
  },
  military:{
    title:'最后一道防线',
    cause:'最后一个团的番号被划去。禁卫将一纸征召令钉在你的袍服上。天亮时，收尸人从宫门废墟下拾回了高领主的印玺。',
    epitaph:'应征一人，实到一人，无人生还。'
  },
  faith:{
    title:'灰烬中的圣言',
    cause:'星炬晦暗，圣堂传出异教的赞歌。审判庭判定你的沉默便是供词。火刑柱下，国教以你的骨灰写成了新的祷文。',
    epitaph:'生前信仰存疑，死后燃烧充分。'
  }
};
export function assessment(stats) {
  const floor = Math.min(...Object.values(stats));
  if (floor < 20) return '危亡之年 · 王座下已有裂痕。你的继任者正在接受祷告。';
  if (floor < 45) return '苦役之年 · 帝国又活过一年。死者的名字准予省略。';
  return '坚守之年 · 四境尚存，星炬未灭。神皇庇佑。';
}
