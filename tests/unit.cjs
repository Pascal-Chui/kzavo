const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","app.js"),"utf8").split('document.addEventListener("click"')[0];
const storage=new Map(),context=vm.createContext({localStorage:{getItem:key=>storage.get(key)||null,setItem:(key,value)=>storage.set(key,value)}});
vm.runInContext(source,context);
function exec(code){return vm.runInContext(code,context);}
function equal(actual,expected){assert.deepEqual(JSON.parse(JSON.stringify(actual)),expected);}
function filter(values){
 exec(`category="all";query="";mode="all";duration="all";sort="popular";${Object.entries(values).map(([key,value])=>key+"="+JSON.stringify(value)).join(";")}`);
 return JSON.parse(JSON.stringify(exec("filtered().map(g=>g.id)")));
}
equal(exec("games.length"),12);
equal(filter({query:"echecs"}),["echecs"]);
equal(filter({query:"CULTURE GENERALE"}),["quiz","drapeaux","duelmots","capitales"]);
equal(filter({query:"introuvable"}),[]);
equal(filter({category:"strategie"}),["echecs","dames","alignement","cartes"]);
equal(filter({category:"strategie",duration:"short"}),["alignement"]);
equal(filter({category:"strategie",duration:"short",mode:"solo"}),[]);
equal(filter({category:"cartes"}),["cartes"]);
equal(filter({mode:"group"}),["quiz","devinettes","drapeaux","duelmots","cartes","enigmes","capitales","association"]);
assert.equal(filter({sort:"name"})[0],"association");
assert.equal(filter({sort:"duration"})[0],"enigmes");
assert.equal(exec('normal(" ÉCHÉANÇES ")'),"echeances");
equal(exec('writeLocal("test",["a","b"]);readLocal("test",[])'),["a","b"]);
equal(exec('readLocal("unknown",["fallback"])'),["fallback"]);
assert.equal(exec("new Set(games.map(g=>g.id)).size"),12);
assert.equal(exec("games.every(g=>g.categories.every(id=>categoryById(id)))"),true);
assert.equal(exec("games.every(g=>g.min<=g.max&&g.time[0]<=g.time[1])"),true);
assert.equal(exec("Object.values(icons).every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=1536&&y+h<=864)"),true);
assert.equal(exec("games.filter(g=>g.crop).every(({crop:[x,y,w,h]})=>x>=0&&y>=0&&x+w<=1536&&y+h<=864)"),true);
assert.equal(exec("Object.values(questionSets).flat().every(q=>q[1].length===4&&q[2]>=0&&q[2]<q[1].length)"),true);
console.log("PASS — 19 assertions: catalogue, accents, filters, combined filters, sorting, local storage, data integrity, sprites and quizzes.");
