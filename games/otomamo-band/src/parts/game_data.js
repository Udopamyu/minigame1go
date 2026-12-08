/* ---------- band, characters, synergies ---------- */
const ROLES={atk:{n:'アタッカー',col:'#ff7a6e'},ctl:{n:'足止め・弱体',col:'#7fb2ff'},sup:{n:'サポート',col:'#7dff9b'}};
const INS={dr:'ドラム',gt:'ギター',ba:'ベース',vo:'ボーカル',kb:'キーボード',tp:'トランペット',sx:'サックス',vn:'ヴァイオリン',hp:'ハープ',fl:'フルート'};
const CH=[
 {id:'kohaku',name:'コハク',ins:'dr',role:'atk',skill:'スターロール',desc:'星をすばやく連打。Lv3で2体同時',cost:50,dps:14,range:2.4,hp:70,def:0,lvm:[1,1.4,1.55],col:'#ffd23f',nat:-1,say:['ピース！','にゃっ！','いっくよ〜']},
 {id:'yuki',name:'ユキ',ins:'vn',role:'ctl',skill:'こおりのアリア',desc:'当てた敵をおそく。Lv3でときどき凍結',cost:70,dps:13.75,range:2.2,hp:60,def:0,slow:.45,slowT:2.4,frz:.2,col:'#8fd3ff',nat:-1,say:['こおらせるね','……いくよ','つめたいよ']},
 {id:'shizuku',name:'シズク',ins:'tp',role:'ctl',skill:'しぶきファンファーレ',desc:'当てた敵を道の後ろへ押しもどす',cost:80,dps:13.6,range:2.3,hp:70,def:.1,kbL:[.58,.6,.63],lvm:[1,1.45,1.95],col:'#7fc8ff',nat:-1,say:['ぱしゃっ','ながれて〜','もどって']},
 {id:'momo',name:'モモ',ins:'vo',role:'sup',skill:'エールソング',desc:'まわりの仲間の攻撃力・防御力アップ',cost:85,dps:6,range:2.2,hp:60,def:0,auraR:2.4,atkL:[.3,.45,.65],defL:[.15,.22,.3],col:'#ff7aa8',nat:1,say:['えへへ♪','がんばろ！','まかせて！']},
 {id:'akane',name:'アカネ',ins:'gt',role:'atk',skill:'クリムゾンリフ',desc:'近くの敵をまとめて斬る。HP・防御が高い',cost:95,dps:13.5,range:2.1,hp:140,def:.25,splash:.85,col:'#ff4f6d',nat:-1,say:['かかってきな','ぶった斬る','……ふん']},
 {id:'hikari',name:'ヒカリ',ins:'hp',role:'sup',skill:'いやしのハープ',desc:'仲間のHPと状態異常を回復。復活も早める',cost:100,dps:0,range:2.8,hp:60,def:0,hpsL:[6,10,15],cureP:.35,col:'#c9a8ff',nat:1,heal:1,say:['なおすね','ひかりあれ♪','だいじょうぶ']},
 {id:'tsuki',name:'ツキ',ins:'sx',role:'ctl',skill:'ムーンライトブルース',desc:'当てた敵を「よわよわ」に（被ダメ増）',cost:105,dps:16,range:2.5,hp:70,def:.05,wkL:[.25,.3,.35],wkT:3,col:'#b9a6ff',nat:1,say:['ふふん♪','にゃあ','よわよわ〜']},
 {id:'yoru',name:'ヨル',ins:'ba',role:'atk',skill:'ディープベース',desc:'遠くまで届く重い一撃。Lv3で会心',cost:110,dps:26,range:3.6,hp:80,def:.1,lvm:[1,1.5,2.4],critP:.15,critM:2.2,target:'strong',col:'#a77bff',nat:-1,say:['……しずかに','ねらった','おやすみ']},
 {id:'chloe',name:'クロエ',ins:'kb',role:'ctl',skill:'グリッチシンセ',desc:'当てた敵を「こんらん」させて逆走',cost:120,dps:25,range:2.6,hp:70,def:0,lvm:[1,1.45,1.7],confL:[.35,.39,.42],col:'#3fe0e8',nat:-1,say:['……ノイズ','バグらせる','ひれふせ']},
 {id:'wakaba',name:'ワカバ',ins:'fl',role:'atk',skill:'クローバーフルート',desc:'3体に連鎖。ワカバが倒すとコイン1.5倍',cost:125,dps:15,range:2.7,hp:70,def:0,chain:3,col:'#7dff9b',nat:-1,say:['ラッキー！','まもります','えいっ']},
];
const CB={};CH.forEach(c=>CB[c.id]=c);
if(window.__BAL)for(const k in window.__BAL)Object.assign(CB[k],window.__BAL[k]);
const LVM=[1,1.55,2.73],HPL=[1,1.35,1.75],DOWN_T=9;
const MODES={first:'先頭',strong:'HP大',near:'近い'},MODE_ORDER=['first','strong','near'];
const SYN=[
 {id:'rhythm',n:'リズム隊',m:['dr','ba'],eff:{den:1},txt:'メンバーの音数+1（攻撃速度アップ）',col:'#ff9a5a'},
 {id:'horns',n:'ホーンズ',m:['tp','sx'],eff:{range:.5},txt:'メンバーの射程+0.5マス',col:'#ffd23f'},
 {id:'strings',n:'ストリングス',m:['vn','hp'],eff:{def:.2,range:.3},txt:'メンバーの防御力+20%・射程+0.3マス',col:'#8fd3ff'},
 {id:'idol',n:'アイドルユニット',m:['vo','kb'],eff:{hp:.4,atk:.1},txt:'メンバーの最大HP+40%・攻撃力+10%',col:'#ff7aa8'},
 {id:'wood',n:'木管アンサンブル',m:['fl','sx'],eff:{atk:.15,status:.3},txt:'メンバーの攻撃力+15%・足止め・弱体+30%',col:'#7dff9b'},
 {id:'rock',n:'ロックバンド',m:['dr','gt','ba','vo'],eff:{atk:.3},txt:'メンバーの攻撃力+30%',col:'#ff6a7e'},
 {id:'jazz',n:'ジャズカルテット',m:['sx','kb','ba','dr'],eff:{crit:.2},txt:'メンバーの攻撃が20%で会心（2倍）',col:'#b9a6ff'},
 {id:'orch',n:'オーケストラ',m:['vn','hp','fl','tp'],eff:{regen:.02,revive:.4,def:.1},txt:'メンバーのHPがじわじわ回復・防御+10%・復活が40%早い',col:'#d9c4ff'},
 {id:'full',n:'フルバンド',m:['dr','gt','ba','vo','kb','tp','sx','vn','hp','fl'],eff:{atk:.3,def:.15,den:1},txt:'10種類がひとつながりになると、全員の攻撃力+30%・防御+15%・音数+1',col:'#fff4dc'},
];
const BYINS={};CH.forEach(c=>BYINS[c.ins]=c);

const EN={
 slime:{name:'スライム',hp:22,spd:.95,armor:0,gold:3,size:.62,col:'#8de3b5',atk:{kind:'bump',range:1.1,cd:2.6,dmg:4},desc:'ぽよんと跳ねながら進む、いちばん数が多い敵。近くの子に体当たりする。'},
 bat:{name:'コウモリ',hp:15,spd:1.7,armor:0,gold:3,size:.7,col:'#9d6fc9',fly:1,atk:{kind:'sonic',range:1.6,cd:5,st:'para',dur:2,dmg:3},desc:'とても速い。超音波を当てた子を「しびれ」にして、攻撃をとぎれとぎれにする。'},
 ghost:{name:'オバケ',hp:38,spd:1.1,armor:0,gold:5,size:.58,col:'#f2f0ff',slowRes:.5,ghost:1,atk:{kind:'mist',range:1.5,cd:7,st:'sleep',dur:2.8,dmg:3},desc:'おそくする効果が半分しか効かない。ねむりの霧をはく（タップで起こせる）。'},
 golem:{name:'ゴーレム',hp:110,spd:.55,armor:4,gold:10,size:.8,col:'#a89f91',atk:{kind:'rock',range:2.1,cd:5,st:'stun',dur:1.2,dmg:14},desc:'かたくて小さいダメージが通りにくい。岩を投げて「きぜつ」させる。'},
 bigslime:{name:'でかスライム',hp:75,spd:.68,armor:1,gold:6,size:.92,col:'#ff9ab8',split:3,atk:{kind:'bump',range:1.15,cd:3,dmg:8},tip:'たおすと3匹に分かれるよ',desc:'たおすと小さなスライム3匹に分かれる。まとめて攻撃できるアカネやワカバが得意。'},
 jelly:{name:'バリアクラゲ',hp:32,spd:1.0,armor:0,gold:6,size:.66,col:'#7fd8ff',float:1,shield:3,shT:5,atk:{kind:'bubble',range:1.6,cd:4.5,dmg:5},tip:'バリアが3回まで攻撃をふせぐよ',desc:'バリアで3回まで攻撃をふせぐ（足止めも効かない）。われても5秒で元にもどる。手数の多いコハクでこわそう。'},
 muton:{name:'ミュートン',hp:42,spd:.8,armor:0,gold:7,size:.66,col:'#8a83a3',muteR:1.5,atk:null,tip:'近くの子の音を消して攻撃を止めるよ',desc:'まわり1.5マスの子の音を消して、攻撃・回復・応援を止めてしまう。射程の長いヨルで遠くからねらおう。'},
 boss:{name:'やみのキング',hp:900,spd:.36,armor:3,gold:80,size:1.3,col:'#7b4bb3',lives:5,boss:1,atk:{kind:'shock',range:2.4,cd:6,st:'stun',dur:1,dmg:22},desc:'ボス。衝撃波でまわりの子をきぜつさせる。たおすとスライム4匹に分かれる。おうちに着くとライフ-5。'},
};

const STAGES=[
 {ext:{bigslime:7},name:'はじまりの草原',sub:'四つ打ちダンスポップで、まずはここから',theme:'meadow',waves:12,d:.8,b:.033,ed:.8,gold:200,seed:11,
  path:[[1,-1],[1,2],[7,2],[7,5],[1,5],[1,8],[7,8],[7,11],[4,11],[4,12]],
  obs:[[0,0,'rock'],[8,0,'bush'],[0,12,'tree'],[8,12,'tree'],[4,6,'pond'],[0,3,'flowers'],[8,9,'bush']]},
 {ext:{bigslime:6,jelly:4},name:'こおりの小道',sub:'ヴァイオリンが歌う、冬のエレクトロポップ',theme:'snow',waves:16,d:1.2,b:.043,ed:.85,gold:230,seed:23,mid:8,
  path:[[-1,1],[7,1],[7,4],[1,4],[1,10],[4,10],[4,7],[7,7],[7,12]],
  obs:[[0,0,'pine'],[8,0,'pine'],[8,8,'snowman'],[3,12,'pine'],[0,12,'pine'],[5,2,'pond'],[8,3,'pine']]},
 {ext:{bigslime:5,jelly:4,muton:7},name:'よぞらの森',sub:'サックスが歌う、夜のダンスナンバー',theme:'night',waves:20,d:1.5,b:.043,ed:1.2,gold:300,seed:37,mid:10,
  path:[[4,-1],[4,3],[1,3],[1,6],[7,6],[7,9],[2,9],[2,12]],
  obs:[[0,0,'tree'],[8,0,'tree'],[7,1,'tree'],[0,9,'lamp'],[8,12,'tree'],[5,11,'mush'],[6,4,'mush'],[4,12,'lamp']]},
 {ext:{bigslime:4,jelly:3,muton:6},name:'ふたまたの花畑',sub:'フルートのシティポップ。二手に分かれる道',theme:'flower',waves:16,d:.72,b:.043,ed:.9,gold:260,seed:41,mid:8,dif:3,
  paths:[[[4,-1],[4,2],[1,2],[1,9],[4,9],[4,12]],[[4,-1],[4,2],[7,2],[7,9],[4,9],[4,12]]],
  obs:[[0,0,'tree'],[8,0,'tree'],[4,5,'pond'],[3,7,'flowers'],[5,4,'flowers'],[0,11,'bush'],[8,11,'bush'],[2,11,'flowers'],[6,11,'flowers']]},
 {ext:{bigslime:4,jelly:3,muton:5},name:'ゆうやけの港',sub:'ホーンが鳴るスカダンス。敵は二方向から',theme:'harbor',waves:18,d:.9,b:.043,ed:1,gold:300,seed:53,mid:9,dif:4,
  paths:[[[-1,1],[3,1],[3,5],[1,5],[1,9],[4,9],[4,12]],[[9,2],[6,2],[6,7],[4,7],[4,12]]],
  obs:[[0,3,'palm'],[8,0,'palm'],[2,3,'crate'],[5,4,'pond'],[8,9,'palm'],[0,12,'rock'],[7,11,'crate'],[2,11,'pond']]},
 {ext:{bigslime:3,jelly:3,muton:4},name:'ほしぞらのお城',sub:'シンフォニックロックの最終決戦。二方向から',theme:'castle',waves:22,d:1.0,b:.043,ed:1.25,gold:360,seed:67,mid:11,dif:5,
  paths:[[[0,-1],[0,3],[3,3],[3,6],[1,6],[1,10],[4,10],[4,12]],[[8,-1],[8,3],[5,3],[5,6],[7,6],[7,10],[4,10],[4,12]]],
  obs:[[4,0,'pillar'],[2,1,'pillar'],[6,1,'pillar'],[4,7,'lamp'],[0,12,'pillar'],[8,12,'pillar'],[2,12,'lamp'],[6,12,'lamp']]},
];
[1,2,4].forEach((d,i)=>STAGES[i].dif=d);
STAGES.forEach((s,i)=>s.bpm=SONGS[i].bpm);
