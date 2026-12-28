const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8").split('document.addEventListener("click"')[0];
const storage=new Map(),session=new Map(),context=vm.createContext({localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)},sessionStorage:{getItem:key=>session.get(key)??null,setItem:(key,value)=>session.set(key,value),removeItem:key=>session.delete(key)},location:{hash:"#jeux?cat=mots"},window:{scrollY:1800}});
for(const locale of ["fr","en","es","pt","it"])vm.runInContext(fs.readFileSync(path.join(__dirname,"..","locales",locale+".js"),"utf8"),context);
vm.runInContext(fs.readFileSync(path.join(__dirname,"..","i18n.js"),"utf8"),context);
vm.runInContext(source,context);
function exec(code){return vm.runInContext(code,context);}
function equal(actual,expected){assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected);}
function filter(values){
 exec(`category="all";query="";mode="all";duration="all";sort="name";${Object.entries(values).map(([key,value])=>key+"="+JSON.stringify(value)).join(";")}`);
 return JSON.parse(JSON.stringify(exec("filtered().map(g=>g.id)")));
}
equal(exec("games.length"),12);
equal(filter({query:"echecs"}),["echecs"]);
equal(filter({query:"CULTURE GENERALE"}),["drapeaux","quiz","capitales"]);
equal(filter({query:"introuvable"}),[]);
equal(filter({category:"strategie"}),["dames","cartes","echecs","alignement"]);
equal(filter({category:"strategie",duration:"short"}),["alignement"]);
equal(filter({category:"strategie",duration:"short",mode:"solo"}),[]);
equal(filter({category:"cartes"}),["cartes"]);
equal(filter({mode:"group"}),["association","devinettes","drapeaux","cartes","duelmots","enigmes","quiz","capitales"]);
equal(filter({category:"mots"}),["duelmots"]);
equal(filter({category:"rapidite"}),[]);
assert.equal(exec("categories.length"),8);
assert.equal(exec("sort"),"name");
assert.equal(filter({sort:"name"})[0],"association");
assert.equal(filter({sort:"duration"})[0],"enigmes");
assert.equal(exec('normal(" ÉCHÉANÇES ")'),"echeances");
equal(exec('writeLocal("test",["a","b"]);readLocal("test",[])'),["a","b"]);
equal(exec('readLocal("unknown",["fallback"])'),["fallback"]);
// Position de défilement : gardée en quittant la page, reprise une seule fois sur la même vue.
exec('currentRoute="jeux";rememberPosition()');
assert.equal(exec('takePosition("accueil")'),null);
exec('rememberPosition()');
equal(exec('(({hash,y})=>({hash,y}))(takePosition("jeux"))'),{hash:"#jeux?cat=mots",y:1800});
assert.equal(exec('takePosition("jeux")'),null);
assert.equal(exec("new Set(games.map(g=>g.id)).size"),12);
assert.equal(exec("games.every(g=>g.categories.every(id=>categoryById(id)))"),true);
assert.equal(exec("games.every(g=>g.min<=g.max&&g.time[0]<=g.time[1])"),true);
assert.equal(exec("Object.values(icons).every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=1536&&y+h<=864)"),true);
assert.equal(exec("games.filter(g=>g.crop).every(({crop:[x,y,w,h]})=>x>=0&&y>=0&&x+w<=1536&&y+h<=864)"),true);
assert.equal(exec("Object.values(questionSets).flat().every(q=>q[1].length===4&&q[2]>=0&&q[2]<q[1].length)"),true);
const locales=JSON.parse(JSON.stringify(exec("KZAVO_LOCALES")));
const reference=locales.fr;
function placeholders(text){return [...text.matchAll(/\{(\w+)\}/g)].map(x=>x[1]).sort();}
for(const [lang,catalog] of Object.entries(locales)){
 assert.deepEqual(Object.keys(catalog.strings).sort(),Object.keys(reference.strings).sort(),lang);
 assert.deepEqual(Object.keys(catalog.games).sort(),Object.keys(reference.games).sort(),lang);
 for(const [key,value] of Object.entries(catalog.strings)){
   assert.equal(typeof value,"string");assert.ok(value.trim(),lang+":"+key);
   assert.deepEqual(placeholders(value),placeholders(reference.strings[key]),lang+":"+key);
 }
 for(const [id,game] of Object.entries(catalog.games))assert.ok(game.name&&game.description,lang+":"+id);
 for(const key of Object.keys(reference.quizzes)){
  assert.equal(catalog.quizzes[key].length,reference.quizzes[key].length);
  catalog.quizzes[key].forEach((q,i)=>{assert.equal(q[1].length,4);assert.ok(q[0]&&q[2]);});
 }
}
const html=fs.readFileSync(path.join(__dirname,"..","index.html"),"utf8");
for(const match of html.matchAll(/data-i18n(?:-aria-label|-title|-placeholder|-content)?="([^"]+)"/g))assert.ok(reference.strings[match[1]],match[1]);
for(const [lang,name] of Object.entries({fr:"Échecs",en:"Chess",es:"Ajedrez",pt:"Xadrez",it:"Scacchi"})){
 assert.equal(exec(`I18n.setLocale("${lang}",{updateUrl:false});I18n.locale`),lang);
 assert.equal(exec('games[0].name'),name);
 equal(filter({query:name}),["echecs"]);
 equal(filter({query:"echecs"}),["echecs"]);
 assert.ok(exec('I18n.t("game.discover",{game:games[0].name})').includes(name));
 assert.equal(exec('localizedQuestionSets().quiz[0][2]'),1);
}
assert.equal(exec('I18n.normalizeLocale("en-CA")'),"en");
assert.equal(exec('I18n.normalizeLocale("pt_BR")'),"pt");
assert.equal(exec('I18n.setLocale("xx")'),false);
assert.equal(exec('I18n.locale'),"it");
assert.equal(storage.get("kzavo:locale"),"it");
console.log("PASS — existing game tests plus 5 complete locale catalogs, shared IDs, placeholders, translated search, plural-form keys, quiz answer parity and locale persistence.");
