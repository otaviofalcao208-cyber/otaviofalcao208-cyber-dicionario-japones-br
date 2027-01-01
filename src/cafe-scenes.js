/* Six original illustrated lessons; all words point to existing Kotoba dictionary IDs. */
(()=>{
const scenes=[{"id":"kitchen","title":"Cozinha","description":"Uma cozinha com geladeira, prato, faca, arroz, ovos e água","words":[["冷蔵庫","れいぞうこ · reizouko","Geladeira","<ruby>冷蔵庫<rt>れいぞうこ</rt></ruby>を<ruby>開<rt>あ</rt></ruby>けます。","Abro a geladeira.",17.5,32.22,"kotoba_100_v160_alt_30"],["お皿","おさら · osara","Prato","お<ruby>皿<rt>さら</rt></ruby>を<ruby>洗<rt>あら</rt></ruby>います。","Lavo o prato.",45.0,77.5,"kotoba_100_v201_58"],["包丁","ほうちょう · houchou","Faca de cozinha","<ruby>包丁<rt>ほうちょう</rt></ruby>で<ruby>野菜<rt>やさい</rt></ruby>を<ruby>切<rt>き</rt></ruby>ります。","Corto os legumes com uma faca de cozinha.",75.83,79.72,"kotoba_100_v160_alt_24"],["ご飯","ごはん · gohan","Arroz","ご<ruby>飯<rt>はん</rt></ruby>を<ruby>食<rt>た</rt></ruby>べます。","Como arroz.",59.33,59.17,"kotoba_100_v124_6"],["卵","たまご · tamago","Ovo","<ruby>卵<rt>たまご</rt></ruby>を<ruby>二<rt>ふた</rt></ruby>つ<ruby>買<rt>か</rt></ruby>います。","Compro dois ovos.",85.33,62.78,"kotoba_100_v124_13"],["水","みず · mizu","Água","<ruby>水<rt>みず</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。","Bebo água.",35.67,59.72,"kotoba_100_v124_4"]]},{"id":"station","title":"Estação de trem","description":"Uma estação japonesa com trem, bilhete, relógio, estação, guarda-chuva e bolsa","words":[["電車","でんしゃ · densha","Trem","<ruby>電車<rt>でんしゃ</rt></ruby>に<ruby>乗<rt>の</rt></ruby>ります。","Entro no trem.",27.83,42.22,"kotoba_100_v124_22"],["切符","きっぷ · kippu","Bilhete","<ruby>切符<rt>きっぷ</rt></ruby>を<ruby>買<rt>か</rt></ruby>います。","Compro um bilhete.",44.67,84.17,"kotoba_100_v150_30"],["時計","とけい · tokei","Relógio","<ruby>時計<rt>とけい</rt></ruby>を<ruby>見<rt>み</rt></ruby>ます。","Olho o relógio.",88.67,15.0,"kotoba_100_v124_62"],["駅","えき · eki","Estação","<ruby>駅<rt>えき</rt></ruby>で<ruby>待<rt>ま</rt></ruby>ちます。","Espero na estação.",51.17,11.94,"kotoba_100_v124_23"],["傘","かさ · kasa","Guarda-chuva","<ruby>傘<rt>かさ</rt></ruby>を<ruby>持<rt>も</rt></ruby>っています。","Estou com um guarda-chuva.",79.33,68.06,"kotoba_100_v150_20"],["鞄","かばん · kaban","Bolsa","<ruby>鞄<rt>かばん</rt></ruby>を<ruby>持<rt>も</rt></ruby>ちます。","Carrego a bolsa.",90.67,79.44,"kotoba_100_v150_23"]]},{"id":"school","title":"Sala de aula","description":"Uma sala de aula com lousa, mesa, cadeira, lápis, caderno e borracha","words":[["黒板","こくばん · kokuban","Lousa","<ruby>黒板<rt>こくばん</rt></ruby>に<ruby>字<rt>じ</rt></ruby>を<ruby>書<rt>か</rt></ruby>きます。","Escrevo caracteres na lousa.",43.83,25.83,"kotoba_v199_33"],["机","つくえ · tsukue","Mesa","<ruby>机<rt>つくえ</rt></ruby>の<ruby>上<rt>うえ</rt></ruby>に<ruby>本<rt>ほん</rt></ruby>があります。","Há um livro sobre a mesa.",53.17,81.67,"kotoba_100_v124_17"],["椅子","いす · isu","Cadeira","<ruby>椅子<rt>いす</rt></ruby>に<ruby>座<rt>すわ</rt></ruby>ります。","Sento na cadeira.",15.67,67.5,"kotoba_100_v124_18"],["鉛筆","えんぴつ · enpitsu","Lápis","<ruby>鉛筆<rt>えんぴつ</rt></ruby>で<ruby>名前<rt>なまえ</rt></ruby>を<ruby>書<rt>か</rt></ruby>きます。","Escrevo meu nome com um lápis.",66.67,66.11,"kotoba_v199_29"],["ノート","nooto","Caderno","ノートを<ruby>開<rt>あ</rt></ruby>けます。","Abro o caderno.",46.33,66.67,"kotoba_v197_43"],["消しゴム","けしごむ · keshigomu","Borracha","<ruby>消<rt>け</rt></ruby>しゴムを<ruby>使<rt>つか</rt></ruby>います。","Uso uma borracha.",79.0,69.72,"kotoba_100_v211_23"]]},{"id":"market","title":"Mercado","description":"Um mercado de alimentos com pão, leite, banana, tomate, peixe e carne","words":[["パン","ぱん · pan","Pão","パンを<ruby>買<rt>か</rt></ruby>います。","Compro pão.",16.5,28.61,"kotoba_100_v124_7"],["牛乳","ぎゅうにゅう · gyuunyuu","Leite","<ruby>牛乳<rt>ぎゅうにゅう</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。","Bebo leite.",51.0,29.17,"kotoba_100_v124_14"],["バナナ","banana","Banana","バナナを<ruby>食<rt>た</rt></ruby>べます。","Como banana.",83.5,31.39,"kotoba_v201_4"],["トマト","tomato","Tomate","トマトを<ruby>切<rt>き</rt></ruby>ります。","Corto o tomate.",16.5,70.0,"kotoba_v201_10"],["魚","さかな · sakana","Peixe","<ruby>魚<rt>さかな</rt></ruby>を<ruby>焼<rt>や</rt></ruby>きます。","Grelho o peixe.",51.33,70.0,"kotoba_100_v124_9"],["肉","にく · niku","Carne","<ruby>肉<rt>にく</rt></ruby>を<ruby>買<rt>か</rt></ruby>います。","Compro carne.",83.0,69.72,"kotoba_100_v124_8"]]},{"id":"park","title":"Parque japonês","description":"Um parque com árvore, flores, cachorro, pássaro, lago e bicicleta","words":[["木","き · ki","Árvore","<ruby>木<rt>き</rt></ruby>の<ruby>下<rt>した</rt></ruby>で<ruby>休<rt>やす</rt></ruby>みます。","Descanso debaixo da árvore.",16.67,26.67,"kotoba_v189_95"],["花","はな · hana","Flor","きれいな<ruby>花<rt>はな</rt></ruby>が<ruby>咲<rt>さ</rt></ruby>いています。","Há flores bonitas desabrochando.",10.17,81.11,"kotoba_100_v150_54"],["犬","いぬ · inu","Cachorro","<ruby>犬<rt>いぬ</rt></ruby>と<ruby>散歩<rt>さんぽ</rt></ruby>します。","Passeio com o cachorro.",36.5,66.11,"kotoba_100_v124_45"],["鳥","とり · tori","Pássaro","<ruby>鳥<rt>とり</rt></ruby>が<ruby>飛<rt>と</rt></ruby>んでいます。","Um pássaro está voando.",68.0,21.94,"kotoba_100_v124_47"],["池","いけ · ike","Lago","<ruby>池<rt>いけ</rt></ruby>に<ruby>魚<rt>さかな</rt></ruby>がいます。","Há peixes no lago.",73.67,46.11,"kotoba_100_v158_85"],["自転車","じてんしゃ · jitensha","Bicicleta","<ruby>自転車<rt>じてんしゃ</rt></ruby>に<ruby>乗<rt>の</rt></ruby>ります。","Ando de bicicleta.",80.0,81.94,"kotoba_100_v124_25"]]},{"id":"restaurant","title":"Restaurante japonês","description":"Uma mesa de restaurante com lámen, hashi, cardápio, chá, sushi e colher","words":[["ラーメン","raamen","Lámen","ラーメンを<ruby>食<rt>た</rt></ruby>べます。","Como lámen.",30.17,55.56,"kotoba_v189_90"],["箸","はし · hashi","Hashi","<ruby>箸<rt>はし</rt></ruby>を<ruby>使<rt>つか</rt></ruby>います。","Uso hashis.",51.5,85.28,"kotoba_100_v201_47"],["メニュー","めにゅー · menyuu","Cardápio","メニューを<ruby>見<rt>み</rt></ruby>ます。","Olho o cardápio.",16.33,20.28,"kotoba_v226_22"],["お茶","おちゃ · ocha","Chá","お<ruby>茶<rt>ちゃ</rt></ruby>を<ruby>飲<rt>の</rt></ruby>みます。","Bebo chá.",80.5,20.56,"kotoba_100_v124_5"],["寿司","すし · sushi","Sushi","<ruby>寿司<rt>すし</rt></ruby>を<ruby>注文<rt>ちゅうもん</rt></ruby>します。","Peço sushi.",76.83,59.44,"kotoba_v207_15"],["スプーン","すぷーん · supuun","Colher","スプーンを<ruby>使<rt>つか</rt></ruby>います。","Uso uma colher.",13.83,84.44,"kotoba_100_v201_48"]]}];
function draw(ctx,id){
const R=(x,y,w,h,c,r=0)=>{ctx.fillStyle=c;ctx.beginPath();if(r&&ctx.roundRect)ctx.roundRect(x,y,w,h,r);else ctx.rect(x,y,w,h);ctx.fill()};
const E=(x,y,rx,ry,c,a=0)=>{ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,rx,ry,a,0,Math.PI*2);ctx.fill()};
const P=(ps,c)=>{ctx.fillStyle=c;ctx.beginPath();for(const [x,y] of ps)ctx.lineTo(x,y);ctx.closePath();ctx.fill()};
const L=(ps,c,w=2)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();for(const [x,y] of ps)ctx.lineTo(x,y);ctx.stroke()};
const G=(y,h,a,b)=>{let g=ctx.createLinearGradient(0,y,0,h);g.addColorStop(0,a);g.addColorStop(1,b);return g};
const T=(s,x,y,size,c='#deefff',align='center')=>{ctx.font='600 '+size+'px system-ui,sans-serif';ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(s,x,y)};
const shadow=(x,y,rx,ry=7)=>E(x,y,rx,ry,'#0c23385e');
function floor(y=245){R(0,y,600,360-y,G(y,360,'#557ba4','#2d4a75'));for(let j=y+20;j<360;j+=27)L([[0,j],[600,j-7]],'#233e6577',2)}
function windowAt(x,y,w,h){R(x-7,y-7,w+14,h+14,'#172c4e',8);R(x,y,w,h,G(y,y+h,'#4680c4','#a3d7ef'));E(x+w*.77,y+h*.25,20,20,'#d9f5ff');P([[x,y+h],[x+w*.38,y+h*.45],[x+w*.57,y+h*.72],[x+w*.81,y+h*.35],[x+w,y+h*.75],[x+w,y+h]],'#6c9ec2');R(x+w*.5-3,y,6,h,'#284c73');R(x,y+h*.5-3,w,6,'#284c73')}
function leaf(x,y,scale=1){for(let i=0;i<7;i++){let a=(i-3)*.35;E(x+Math.sin(a)*25*scale,y-Math.cos(a)*26*scale,9*scale,23*scale,i%2?'#67a9a6':'#39828c',a)}}
function pot(x,y,s=1){leaf(x,y,s);P([[x-22*s,y],[x+22*s,y],[x+15*s,y+36*s],[x-15*s,y+36*s]],'#a6d4ec');R(x-25*s,y-3*s,50*s,8*s,'#d2e9ff',3)}
function wall(){R(0,0,600,360,G(0,360,'#1d3862','#527ba9'))}
function bowl(x,y,s=1,food='#faf2db'){shadow(x,y+31*s,48*s,6*s);E(x,y,46*s,14*s,'#e8f3ff');P([[x-45*s,y],[x+45*s,y],[x+31*s,y+29*s],[x-31*s,y+29*s]],'#86b3df');E(x,y+2*s,40*s,11*s,food);E(x,y+27*s,30*s,5*s,'#b7d6ee')}
function clock(x,y,r){E(x,y,r+5,r+5,'#18304e');E(x,y,r,r,'#dfedf6');for(let k=0;k<12;k++){let a=k*Math.PI/6;L([[x+Math.sin(a)*(r-4),y-Math.cos(a)*(r-4)],[x+Math.sin(a)*(r-8),y-Math.cos(a)*(r-8)]],'#496286',1.3)}L([[x,y-r*.57],[x,y],[x+r*.44,y+r*.18]],'#273d59',3);E(x,y,2.5,2.5,'#273d59')}
function wheel(x,y,r){E(x,y,r,r,'#132f47');E(x,y,r-5,r-5,'#7695ad');E(x,y,r-7,r-7,'#2d596d');for(let a=0;a<Math.PI*2;a+=Math.PI/4)L([[x,y],[x+Math.cos(a)*(r-7),y+Math.sin(a)*(r-7)]],'#aacbe0',1);E(x,y,3,3,'#d8e7f4')}
if(id==='kitchen'){
 wall();windowAt(205,18,181,117);R(423,18,151,105,'#294c74',8);R(432,27,65,87,'#6890b5',4);R(503,27,62,87,'#6088ae',4);R(490,69,3,21,'#c3d9e8');R(510,69,3,21,'#c3d9e8');
 for(let x=178;x<600;x+=39)L([[x,145],[x,247]],'#7193b5',1);for(let y=145;y<247;y+=29)L([[178,y],[600,y]],'#7193b5',1);
 floor(264);shadow(106,278,75,9);R(30,36,149,238,'#142c50',13);R(36,37,137,231,G(37,268,'#d1e8f4','#759ac2'),11);R(36,105,137,4,'#56789d');R(151,58,8,31,'#355778',4);R(151,122,8,47,'#355778',4);R(49,48,81,10,'#e4f4fb',4);R(52,120,23,15,'#badbbe',2);
 R(183,258,417,102,G(258,362,'#2f527a','#203d64'));for(let x=190;x<590;x+=137){R(x,268,126,89,'#456f9a',4);R(x+48,282,35,4,'#aac6df',2)}P([[182,175],[599,175],[599,267],[210,267]],'#87a8c7');R(182,259,418,9,'#bcdae9');
 // Plate on front counter
 E(270,286,54,15,'#18365566');E(270,277,52,15,'#d9edf9');E(270,276,42,10,'#7dadd6');E(270,276,34,7,'#b8d8ee');
 // Rice bowl, grains, water glass and egg carton
 bowl(356,207,.94,'#f3efd9');for(let n=0;n<22;n++)E(330+n*13%51,202+n*17%9,3.2,1.8,'#fff9e8',.2);
 shadow(214,243,24,4);P([[196,190],[232,190],[226,241],[202,241]],'#c2e6f455');P([[200,211],[228,211],[225,239],[203,239]],'#7ac2e8');E(214,190,18,5,'#b1dcec');E(214,191,14,3,'#315c8266');L([[202,197],[206,232]],'#effaffaa',3);
 R(474,230,76,22,'#78918c',4);for(let j=0;j<3;j++){E(486+j*25,224,11,15,'#f1d6b5',-.12);E(483+j*25,220,3,6,'#fff0d2')}
 R(407,269,144,34,'#b39272',7);P([[414,282],[472,273],[492,280],[474,293],[414,290]],'#cde1f1');P([[481,279],[535,271],[537,284],[485,294]],'#2e4561');for(let i=0;i<2;i++)E(500+i*20,282-i*2,2,2,'#9fb6c8');
}else if(id==='station'){
 R(0,0,600,360,G(0,360,'#294b77','#7194be'));R(0,0,600,73,'#1d355b');for(let x=0;x<620;x+=112)L([[x,0],[x-35,73]],'#4b759d',5);R(28,72,10,198,'#29466a');R(551,69,12,207,'#274565');
 R(218,17,178,49,'#101f3d',7);R(225,24,164,31,'#527cb1',4);T('駅  STATION',307,46,17);clock(532,54,24);
 // Train with doors and windows, rail and platform
 shadow(207,251,207,13);R(-24,89,438,155,G(89,244,'#d7e9f0','#8aafcb'),26);R(-10,110,424,68,'#527a9d',7);R(-10,179,422,8,'#466fba');R(-15,215,426,18,'#436b95');
 for(let x=6;x<375;x+=76){R(x,118,63,49,'#254767',7);R(x+5,122,53,18,'#7ea4c7',4);L([[x+7,123],[x+31,166]],'#bedff145',4)}
 R(164,107,61,124,'#658eaf',5);R(172,116,21,60,'#2d5379',3);R(197,116,20,60,'#2d5379',3);R(193,110,3,122,'#bbd6e8');E(390,199,9,7,'#f6eca6');E(41,242,19,8,'#203c57');E(305,242,19,8,'#203c57');
 R(0,249,600,111,G(249,360,'#7ea6c3','#36557a'));R(0,252,600,9,'#e3cd83');for(let j=0;j<33;j++)R(j*19,254,9,4,'#b9a367',1);for(let j=0;j<7;j++)L([[j*95,267],[j*100-20,360]],'#56799f',1.5);
 // Platform bench and bag
 R(387,218,182,14,'#365b87',5);R(389,241,180,12,'#496f9b',5);for(let x of [401,551])R(x,252,8,39,'#263e5e',2);
 shadow(531,309,45,6);R(505,270,70,39,'#b48b72',8);R(510,266,60,14,'#c7a184',6);L([[523,270],[523,256],[548,256],[548,270]],'#5f4e55',4);R(535,278,8,10,'#f2d696',1);
 // Umbrella leaning against the seat and a ticket on the foreground
 L([[474,219],[474,289],[481,296],[489,290]],'#dcebf5',4);P([[456,226],[475,209],[494,226],[480,223],[475,227],[469,223]],'#688fd0');P([[463,226],[475,272],[484,226]],'#325b98');
 P([[217,288],[306,276],[321,311],[230,326]],'#eff0d4');L([[232,296],[280,289]],'#4d6d87',2);for(let x=285;x<307;x+=4)L([[x,290],[x+4,309]],'#5c7683',1.5);T('きっぷ',254,309,12,'#294c6e');
}else if(id==='school'){
 wall();floor(241);windowAt(438,30,132,130);R(95,26,308,134,'#456b90',6);R(102,33,294,119,'#183d50',4);R(110,41,278,103,'#234e5b');T('日本語',253,83,27,'#cae7e7');T('あ　い　う　え　お',248,119,16,'#a8d8d9');R(98,157,306,7,'#b4d2e6',2);R(322,153,24,5,'#dddcc9',1);clock(48,51,20);pot(524,189,.6);
 // Chair behind the working desk
 shadow(95,315,42,7);R(61,185,68,60,'#81a7ce',9);R(68,193,54,39,'#a9c5dd',6);L([[65,240],[58,315]],'#294b70',7);L([[127,240],[136,314]],'#294b70',7);P([[58,244],[128,244],[139,268],[53,268]],'#b0c8df');
 // Broad desk with visible legs and stationery
 shadow(315,338,218,11);for(let x of [192,515]){R(x,279,10,66,'#28486d',2)}P([[166,221],[501,221],[557,281],[154,281]],'#ba9a77');P([[154,281],[557,281],[553,294],[160,294]],'#7d665a');L([[176,278],[545,278]],'#efcb9a',2);
 P([[216,226],[320,223],[350,257],[244,261]],'#dbeef3');P([[221,222],[318,219],[346,253],[243,257]],'#3f72b1');L([[229,225],[252,254]],'#b9d6f4',3);for(let j=0;j<3;j++)L([[260,234+j*4],[316,233+j*4]],'#a0c6ee',1.3);
 L([[362,249],[438,228]],'#e9c174',8);L([[366,247],[435,228]],'#f6d395',2);P([[359,248],[369,244],[371,252]],'#263d55');L([[425,231],[435,228]],'#da7b87',8);
 P([[450,239],[487,233],[503,250],[467,256]],'#f7e2df');P([[456,240],[480,235],[493,248],[469,252]],'#d66c89');
}else if(id==='market'){
 wall();R(0,0,600,38,'#193355');T('マーケット',300,25,19);floor(310);
 // Two tiers of grocery bins
 for(let row=0;row<2;row++)for(let k=0;k<3;k++){let x=12+196*k,y=49+row*135;R(x,y,184,123,'#172e47',8);R(x+6,y+6,172,106,G(y,y+112,'#577fa4','#375677'),6);R(x,y+108,184,15,'#829ab1',4)}
 // Bread loaves
 for(let k=0;k<3;k++){E(62+k*42,105+(k%2)*9,31,20,'#dba66e',-.4);E(62+k*42,101+(k%2)*9,29,15,'#edc48c',-.4);for(let j=0;j<3;j++)L([[46+k*42+j*9,92+(k%2)*9],[53+k*42+j*9,99+(k%2)*9]],'#ad774e',3)}
 // Milk cartons
 for(let k=0;k<3;k++){let x=251+39*k;P([[x,83],[x+10,68],[x+34,68],[x+38,83],[x+38,143],[x,143]],'#dfeffb');P([[x,105],[x+38,105],[x+38,132],[x,132]],'#729ed0');P([[x+10,68],[x+34,68],[x+38,83],[x,83]],'#b2d0ec');T('牛乳',x+19,123,10,'#29476d')}
 // Bananas
 for(let k=0;k<4;k++){ctx.beginPath();ctx.moveTo(461+k*17,75+k*5);ctx.quadraticCurveTo(439+k*21,129+k*2,497+k*15,127+k*3);ctx.strokeStyle=k%2?'#f0d284':'#dcb564';ctx.lineWidth=14;ctx.lineCap='round';ctx.stroke();E(461+k*17,75+k*5,4,6,'#728265',-.3)}
 // Tomatoes
 for(let k=0;k<6;k++){let x=53+(k%3)*44,y=225+Math.floor(k/3)*37;E(x,y,21,20,k%2?'#d96e80':'#bc4a66');E(x-7,y-6,5,4,'#f6b9aa');P([[x,y-15],[x-8,y-9],[x-3,y-15],[x,y-21],[x+5,y-14],[x+10,y-9]],'#5ba497')}
 // Fish in a chilled tray
 R(233,211,147,81,'#a6c6db',8);for(let k=0;k<2;k++){let x=300,y=236+k*31;E(x,y,48,14,'#9ecddc',-.05);P([[x+44,y],[x+69,y-17],[x+69,y+13]],'#6489b0');E(x-32,y-3,3,3,'#193b55');L([[x-17,y-11],[x+17,y-9]],'#ddeff5',2)}
 // Meat packages with marbling
 for(let k=0;k<2;k++){let x=444+70*k;R(x,212,61,81,'#d8e5f1',6);E(x+31,248,25,27,'#bc6a7c',-.2);for(let j=0;j<3;j++)L([[x+12,237+j*10],[x+26,241+j*10],[x+45,236+j*10]],'#efd2d1',2);R(x+7,276,47,9,'#fff2db',2)}
}else if(id==='park'){
 R(0,0,600,360,G(0,360,'#5493cf','#b9e0e7'));E(526,48,33,33,'#e4f5ef');P([[0,121],[120,63],[217,111],[329,58],[465,126],[600,58],[600,237],[0,237]],'#75a9bc');P([[0,164],[106,130],[182,161],[302,115],[419,158],[600,110],[600,251],[0,251]],'#598f9f');R(0,188,600,172,G(188,360,'#72a6a0','#426f7f'));
 E(435,178,143,53,'#93c4d4');E(435,178,133,44,'#5a9cbf');for(let k=0;k<9;k++)L([[354+k*19,160+k%3*13],[367+k*19,161+k%3*13]],'#b5deee88',2);
 P([[0,340],[207,279],[324,230],[361,231],[281,284],[600,325],[600,360],[0,360]],'#a7b9b7');L([[0,341],[207,280],[324,231]],'#cfdbcf',2);
 // Tree, layered foliage and trunk
 shadow(106,231,65,8);P([[91,234],[111,234],[108,122],[95,122]],'#786c68');L([[102,165],[63,128]],'#786c68',10);L([[104,152],[143,107]],'#786c68',9);for(let k=0;k<11;k++){let a=k*2.4;E(101+Math.cos(a)*51,104+Math.sin(a)*46,41,37,k%3===0?'#3f7884':k%2?'#568e92':'#7aafae')}E(91,70,47,34,'#8bc0b7');
 // Dog
 shadow(216,269,54,8);E(222,237,37,24,'#d9b38c');E(190,223,23,24,'#e5bd93');E(180,214,10,19,'#a47760',-.4);E(204,211,9,18,'#ad7c60',.4);E(178,226,15,11,'#edcfac');E(171,222,5,4,'#24394a');E(186,217,3.8,4,'#24394a');L([[248,233],[262,220],[265,211]],'#c79b7b',9);for(let x of [202,235])L([[x,253],[x,267]],'#b1876f',8);
 // Flying bird and flowers
 E(409,80,17,9,'#324f6d',.2);P([[402,77],[377,54],[401,63],[412,76]],'#507da2');P([[415,78],[441,59],[432,83]],'#507da2');P([[424,77],[435,83],[424,86]],'#dcb575');E(419,76,2,2,'#e5f3fa');
 for(let k=0;k<9;k++){let x=22+k*11,y=287+(k*17)%27;L([[x,y+14],[x,y]],'#205e71',2);for(let j=0;j<5;j++){let a=j*Math.PI*2/5;E(x+Math.cos(a)*5,y+Math.sin(a)*5,4,4,k%2?'#f0ced2':'#e6e4c2')}E(x,y,3,3,'#d5a870')}
 // Bicycle with carefully outlined wheels
 wheel(433,308,32);wheel(539,308,32);L([[433,308],[466,264],[504,308],[433,308],[479,308],[504,265],[466,264]],'#365e9a',5);L([[504,308],[539,308],[514,254],[503,248]],'#365e9a',5);L([[505,251],[529,249]],'#173e62',5);L([[459,259],[480,259]],'#233c54',7);E(482,308,8,8,'#8cb5d1');
}else if(id==='restaurant'){
 wall();windowAt(238,15,189,99);R(0,126,600,234,G(126,360,'#577ba1','#2e4b71'));for(let y=149;y<360;y+=38)L([[0,y],[600,y-7]],'#365980',2);
 // Folded menu and tea
 shadow(100,109,62,7);P([[41,39],[134,28],[161,101],[65,118]],'#244e83');P([[45,38],[133,30],[154,97],[65,108]],'#406ea5');T('お品書き',96,65,15,'#e2effb');L([[76,82],[130,74]],'#a9c7e4',2);
 shadow(483,124,43,8);P([[449,60],[516,60],[509,118],[457,118]],'#93b2ce');E(482,60,34,11,'#dbeaf0');E(482,60,28,8,'#91b3a1');for(let i=0;i<3;i++)L([[471+i*10,44],[467+i*10,33],[472+i*10,22]],'#d8eef488',2);
 // Ramen bowl
 shadow(177,254,99,13);E(177,202,96,47,'#152e52');P([[83,202],[271,202],[247,247],[110,247]],'#295784');E(178,201,88,40,'#e5c5a0');E(178,202,79,33,'#b78c65');for(let n=0;n<20;n++){let x=130+n*13%95,y=182+n*17%38;L([[x-5,y],[x+5,y-4],[x+17,y+3]],'#ead1a0',3)}E(138,200,24,17,'#f7f0d7',-.3);E(138,200,10,9,'#dcaf67');E(205,218,26,12,'#c17f76',.1);P([[212,174],[248,170],[252,194],[220,197]],'#3e786c');for(let k=0;k<9;k++)E(168+k*11%26,174+k*9%32,3.5,2.5,'#76b59c');
 // Sushi plate
 shadow(459,250,100,11);R(366,174,185,76,'#d5e5ed',12);R(373,180,171,62,'#7f9eb9',7);for(let k=0;k<3;k++){let x=399+k*59;R(x-18,197,36,34,'#f2e8d5',9);P([[x-21,195],[x+16,189],[x+23,209],[x-15,215]],k===1?'#b45a6f':'#e4a382');L([[x-12,200],[x+11,196]],'#f4c6ad',2)}
 // Hashi and spoon in the foreground
 L([[248,322],[388,289]],'#af8c70',6);L([[248,333],[388,301]],'#d0a982',6);for(let n=0;n<4;n++)L([[261+n*8,318-n*2],[262+n*8,324-n*2]],'#e4c39e',1);
 shadow(84,326,43,6);L([[65,314],[129,293]],'#b3d0e4',11);E(65,315,23,15,'#c9e2f1',-.3);E(65,315,16,8,'#7e9ebc',-.3);L([[85,311],[130,295]],'#e2edf9',3);
}
}
window.KotobaCafeScenes={scenes,draw};
})();
