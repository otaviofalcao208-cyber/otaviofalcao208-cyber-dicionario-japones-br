const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const M=require('../src/model.js');
const catalog=JSON.parse(fs.readFileSync('data/catalog-v258.json','utf8'));
const lists=JSON.parse(fs.readFileSync('jlpt-niveis-v111.json','utf8'));
const idx=M.jlptIndex(lists);
const rec=(v,t='0000000000000001:a')=>({v,t});
test('Preserva as 8814 fichas e IDs do catálogo v257',()=>{
 assert.equal(catalog.length,8814);assert.equal(new Set(catalog.map(w=>w.id)).size,8814);
 for(const w of catalog){assert.ok(M.cleanWord(w));assert.ok(['N5','N4','N3','N2','N1','Sem nível'].includes(w.level))}
 assert.ok(catalog.some(w=>w.jp==='変身ポーズ'));assert.ok(catalog.some(w=>w.jp==='学校'));
});
test('Leituras kana normalizadas, conflito JLPT não adivinhado e nível manual preservado',()=>{
 const index=M.jlptIndex({N5:[['猫','ねこ'],['同','どう']],N1:[['同','どう']]});
 assert.equal(M.classify({jp:'猫',kana:'ネコ',pt:'gato'},index).level,'N5');
 const conflict=M.classify({jp:'同',kana:'どう',pt:'igual',level:'N3',jlptEstimated:true},index);
 assert.equal(conflict.level,'Sem nível');assert.equal(conflict.levelSource,'ambiguo');
 assert.equal(M.classify({jp:'猫',kana:'ねこ',pt:'gato',level:'N2',levelSource:'manual'},index).level,'N2');
 assert.equal(M.searchText('AÇÃO ガッコウ'),'acao がっこう');
 assert.notEqual(M.searchText('か'),M.searchText('が'));
});
test('Migração preserva favorito, correções locais e palavras manuais sem guardar catálogo inteiro',()=>{
 const base=catalog.find(w=>w.jp==='学校');
 const old=[{...base,pt:'escola alterada',fav:true},{id:'custom-1',jp:'試験用',kana:'しけんよう',pt:'para um teste',level:'N1',fav:true}];
 const changes=M.legacyChanges(old,catalog,idx);
 assert.equal(changes['w:'+base.id].pt,'escola alterada');assert.equal(changes['f:'+base.id],true);
 assert.equal(changes['w:custom-1'].levelSource,'manual');
 assert.equal(Object.keys(changes).length,4);
 const records=Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,rec(v)]));
 const result=M.materialize(catalog,records);
 assert.equal(result.length,catalog.length+1);assert.equal(result.find(w=>w.id===base.id).fav,true);assert.equal(result.find(w=>w.id==='custom-1').fav,true);
});
test('Mesclagem independente, versões mais recentes e tombstones',()=>{
 const w=catalog[0];const a={'f:a':rec(true,'0000000000000002:a'),['w:'+w.id]:rec(null,'0000000000000003:a')};
 const b={'f:a':rec(false,'0000000000000001:b'),'s:a':rec(M.schedule(null,'good',100),'0000000000000004:b'),['w:'+w.id]:rec(w,'0000000000000002:b')};
 const merged=M.mergeRecords(a,b);
 assert.equal(merged['f:a'].v,true);assert.equal(merged['w:'+w.id].v,null);assert.ok(merged['s:a']);
 assert.deepEqual(M.mergeRecords(b,a),merged);assert.deepEqual(M.mergeRecords(merged,b),merged);
 assert.equal(M.materialize(catalog,merged).length,8813);
});
test('SRS: quatro avaliações, repetição, vencimento e limite da fila',()=>{
 const now=1234567;const a=M.schedule(null,'again',now),h=M.schedule(null,'hard',now),g=M.schedule(null,'good',now),e=M.schedule(null,'easy',now);
 assert.equal(a.due,now+10*M.MIN);assert.equal(h.interval,M.DAY);assert.equal(g.interval,3*M.DAY);assert.equal(e.interval,7*M.DAY);
 assert.equal(M.schedule(g,'good',now).interval,6*M.DAY);assert.equal(M.schedule(g,'again',now).lapses,1);
 const q=M.dueQueue([{id:'a'},{id:'b'},{id:'c'}],{'s:a':rec({...a,due:now-1}),'s:b':rec(e)},now,2);
 assert.deepEqual(q.ids,['a','c']);assert.equal(q.due,1);assert.equal(q.fresh,1);
});
test('Progresso de escrita: ações positivas e negativas sincronizam por caractere',()=>{
 const a=M.progressChanges({}, {hiragana:['あ','い']});const b=M.progressChanges({hiragana:['あ','い']},{hiragana:['あ']});
 const encoded=changes=>Object.fromEntries(Object.entries(changes).map(([k,v])=>[k,rec(v,'0000000000000001:a')]));
 const out=M.mergeRecords(encoded(a),Object.fromEntries(Object.entries(b).map(([k,v])=>[k,rec(v,'0000000000000002:b')])));
 assert.deepEqual([...M.progressFromRecords(out).hiragana],['あ']);
});
test('Rejeita registros malformados do servidor',()=>{
 assert.equal(M.validRecord('w:bad',{t:'bad',v:{}}),false);
 assert.equal(M.validRecord('f:x',rec('true')),false);
 assert.equal(M.validRecord('__proto__',rec(true)),false);
});
