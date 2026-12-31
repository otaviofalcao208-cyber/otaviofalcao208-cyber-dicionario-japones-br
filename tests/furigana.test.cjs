const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const words=require('../data/catalog-v258.json');
const source=fs.readFileSync('src/app.js','utf8');
const part=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)));
const context=vm.createContext({words,readingLexicon:null,M:require('../src/model.js')});
vm.runInContext([part('function makeReadingLexicon','function refresh'),part('const escapeHtml=', '\n'),part('const kotobaCommonReadings=', 'function kotobaInferExampleKana'),part('const legacyExamples=', '/* v164:'),part('function kotobaFurigana(', 'function kotobaCapitalizeRomaji')].join('\n'),context);
function check(markup,original){
 const base=markup.replace(/<rt>[^<]+<\/rt>|<\/?ruby>/g,'');
 assert.equal(base,original);
 assert.doesNotMatch(markup.replace(/<ruby>[^<]+<rt>[ぁ-ゖー]+<\/rt><\/ruby>/g,''),/[一-龯々]/u,original);
}
test('Furigana preserva as frases do catálogo e escapa texto pessoal',()=>{
 for(const w of words){
  const jp=context.exampleMarkup(w).split('class="example-jp">')[1].split('</div>')[0];
  check(jp,w.example.split('\n')[0].trim());
 }
 assert.ok(context.exampleMarkup(words[0]).includes('<ruby>私<rt>わたし</rt></ruby>は<ruby>学校<rt>がっこう</rt></ruby>へ<ruby>行<rt>い</rt></ruby>きます。'));
 assert.doesNotMatch(context.exampleMarkup({example:'<img>',translation:'<script>'}),/<img>|<script>/);
});
test('Furigana nos 60 episódios sem mudar as palavras',()=>{
 const player=fs.readFileSync('src/interativo/player.html','utf8');
 const code=player.slice(player.indexOf('const readings ='),player.indexOf('const data='));
 const render=vm.runInNewContext(code+';rubyWord');
 for(const [word,reading] of [["畳","たたみ"],["急","きゅう"],["閉じます。","と"],["閉めます。","し"]])assert.ok(render(word,"").includes("<rt>"+reading+"</rt>"));
 const lessons=JSON.parse(player.split('const data=')[1].split('\n')[0].replace(/;$/,''));
 assert.equal(lessons.length,60);
 for(const ep of lessons)for(const line of ep.rows)line.w.forEach((w,j)=>check(render(w,line.r[j]),w));
});
