export const rarity=['コモン','アンコモン','レア','エピック','レジェンダリー'];
export const tints=['#cbdaec','#5deda0','#63a9ff','#c28dff','#ffcc65'];
export const prices=[50,75,100,150,200];
export const relics={};
function relic(id,tier,name,icon,desc,n=1,choose=false){
  relics[id]={id,tier,name,icon,desc,n,choose};
}
const ranks=['Ⅰ','Ⅱ','Ⅲ','Ⅳ','Ⅴ'];
for(let k=0;k<5;k++){
  const m=[1.25,1.25,1.35,1.5,3][k],w=[2,3,4,6,9][k],v=[1.2,1.35,1.5,2,3][k];
  relic('amp'+k,k,['増幅回路','並列回路','高圧回路','超伝導体','永久機関'][k],'bolt','獲得スコア ×'+m+'。',m);
  relic('bias'+k,k,'色彩磁石 '+ranks[k],'magnet','選んだ色の抽選の重み ×'+w+'。',w,true);
  relic('tint'+k,k,'色彩共鳴 '+ranks[k],'prism','消去した横列に選んだ色があれば得点 ×'+v+'。',v,true);
  relic('bag'+k,k,'拡張ポーチ '+ranks[k],'bag','アイテム所持枠 ＋'+(k+1)+'。',k+1);
}
relic('hex',4,'六角変換器','hex','次に出るピースをすべて6マスのヘキソミノ全35種に変換。');
relic('blast',4,'超新星','blast','横列を消すと上下の段も同時消去。空の段と重複は除く。');
relic('patch',4,'自動修復炉','patch','設置のたびに、閉鎖マスをランダムに最大3つ埋める。');
relic('sniper',4,'精密解体','target','各手の設置前に、選んだ固定マスを1つ破壊できる。');
relic('mint',0,'小銭入れ','coin','消した横1列につき ＋1コイン。');
relic('rack',2,'予備ベイ','stock','ストック枠 ＋1。');
relic('vault',3,'亜空間ケース','gem','レリックの所持枠 ＋2。');
relic('luck',2,'虹のレンズ','spark','レア以上が候補に出る抽選の重み ×2。');
relic('sale',1,'優待パス','shop','商品価格を20%割引。リロール代は対象外。');
relic('overtime',2,'予備電池','battery','毎ミッションの設置上限 ＋1。');
relic('cascade',1,'連鎖反応','chain','2連鎖目以降の得点 ×1.5。');
relic('solo',0,'単線特化','line','1列だけ消した回の得点 ×1.4。');
relic('duo',1,'双子星','layers','2列同時消去の得点 ×1.75。');
relic('trio',2,'三重奏','stack','3列同時消去の得点 ×2。');
relic('quad',3,'大崩壊','blast','4列以上の同時消去で得点 ×3。');
relic('clean',3,'白紙還元','erase','全消しを達成した回の基礎点 ＋10,000。');
relic('rainbow',2,'光の分光器','prism','横1列に4色すべてがそろうと、その回の得点 ×1.8。');
relic('pair',1,'二色刷り','palette','使われた色が2色以内の横列があれば、その回の得点 ×1.6。');
relic('mirror',0,'反射鏡','flip','裏返した向きのまま設置した手の得点 ×1.3。');
relic('cache',0,'待機電力','stock','ストックから取り出して設置した手の得点 ×1.4。');
relic('wall',0,'側壁センサー','wall','左右どちらかの壁に接して設置した手の得点 ×1.3。');
relic('floor',0,'低重心','drop','最下段に接して設置した手の得点 ×1.5。');
relic('risk',2,'高所作業','up','設置したピースが上半分にかかると、その手の得点 ×2。');
relic('line',1,'軌道レール','line','幅か高さが5マス以上のピースを置いた手の得点 ×1.5。');
relic('early',0,'先制点','clock','ミッションの最初の3手の得点 ×1.4。');
relic('late',2,'最終決戦','flag','残り1手で設置した手の得点 ×2.5。');
relic('streak',1,'継続信号','chain','前の設置でも横列を消していれば、今回の設置得点 ×1.6。');
relic('combopay',1,'連鎖配当','coin','2連鎖目以降に消した横1列につき ＋5コイン。');
relic('bounty',0,'早期納品','flag','ミッションクリア時、残り1手につき ＋2コイン。');
relic('income',1,'安定供給','coin','次のミッション開始時から毎回 ＋10コイン。');
relic('bank',2,'複利口座','wallet','クリア時の所持コインの20%を加算。最大30枚、端数切り捨て。');
relic('refund',0,'還元チケット','shuffle','各ミッションで初回のリロール後に5コイン返金。');
relic('supply',2,'補給ドローン','bag','次のミッションから開始時にランダムなアイテムを1個入手。空き枠が必要。');
relic('extra',1,'替え刃','target','新たに入手するエクスキュートの使用回数 ＋2。');
relic('mixer',1,'生コン車','patch','セメントで一度に埋まる量が最大5マスから10マスになる。');
relic('doper',1,'徐放カプセル','bolt','ドーピングの追加持続時間が4手から7手になる。');
relic('swap',1,'二段転送','shuffle','各手のストック交換回数 ＋1。');
relic('safety',3,'緊急延長','battery','目標未達で手数を使い切ると、各ミッションで1度だけ ＋2手。');
relic('weld',2,'溶接ロボ','patch','通算3手ごとに閉鎖マスを最大2つ埋める。');
relic('reserve',1,'満載輸送','stock','全ストック枠が埋まっていると設置得点 ×1.35。');
relic('invest',2,'黄金の歯車','coin','消去直前に50コイン以上持っていると得点 ×1.75。');

export const items={
  bomb:{name:'ボム',icon:'bomb',desc:'選んだ横1列を消す。埋まっていなくても1列分の得点とコイン。',target:'row'},
  laser:{name:'レーザー',icon:'laser',desc:'選んだ縦1列の固定マスをすべて消す。',target:'col'},
  cement:{name:'セメント',icon:'patch',desc:'選んだ閉鎖空間に流し込み、下から最大5マスを今のピースの色で埋める。',target:'hole'},
  execute:{name:'エクスキュート',icon:'target',desc:'指定した固定マスを1つ消す。1個につき3回使える。',target:'cell'},
  doping:{name:'ドーピング',icon:'bolt',desc:'次の4手を置き終えるまで得点 ×1.5。重ねると残り手数を延長。'},
  buddy:{name:'相棒',icon:'line',desc:'空いているストックに7マス直線のピースを1個入れる。'},
  paint:{name:'カラーチップ',icon:'palette',desc:'操作中のピースを好きな色に変更する。',target:'color'},
  dice:{name:'再抽選チップ',icon:'shuffle',desc:'手数を使わず操作中のピースだけを引き直す。'},
  cell:{name:'延長バッテリー',icon:'battery',desc:'今のミッションの設置上限 ＋1。'}
};
export const itemIds=Object.keys(items);
export function goal(stage){
  const targets=[1000,2000,3000,4000,5000,6500,8000,10000,12500,15000,18500,23000];
  return targets[stage-1]??Math.min(1e12,Math.round(46*Math.pow(1.21,stage-12))*500);
}
