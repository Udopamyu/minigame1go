import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
const read=f=>readFileSync('src/'+f,'utf8');
const code=['shapes','catalog','engine','icons','scene','music','app'].map(name=>read(name+'.mjs').replace(/^import .*;$/gm,'').replace(/^export /gm,'')).join('\n');
const script="(()=>{\n'use strict';\n"+code+"\n})();";
new Script(script);
const html=read('screen.html').replace('/*INLINE_CSS*/',()=>read('style.css')).replace('/*INLINE_JS*/',()=>script);
writeFileSync('index.html',html);
console.log('Built standalone HEPTRIS',Buffer.byteLength(html),'bytes');
