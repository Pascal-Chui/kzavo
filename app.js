"use strict";
const $ = (id) => document.getElementById(id);
const categories = [
 {id:"reflexion",name:"Réflexion",icon:"layers",color:"linear-gradient(135deg,#4b2377,#221d50)"},
 {id:"societe",name:"Jeux de société",icon:"games",color:"linear-gradient(135deg,#9c4513,#6c260e)"},
 {id:"groupe",name:"Jeux de groupe",icon:"group",color:"linear-gradient(135deg,#ab3153,#7a1537)"},
 {id:"culture",name:"Culture générale",icon:"stats",color:"linear-gradient(135deg,#146958,#093f3e)"},
 {id:"strategie",name:"Stratégie",icon:"trophy",color:"linear-gradient(135deg,#254c86,#152c53)"},
 {id:"cartes",name:"Jeux de cartes",icon:"dice",color:"linear-gradient(135deg,#ac6808,#754700)"}
];
const games = [
 {id:"echecs",name:"Échecs",categories:["strategie","reflexion","societe"],min:1,max:2,time:[5,20],crop:[36,645,244,84],description:"Anticipe les coups, protège ton roi et mets l’adversaire échec et mat. Le classique des jeux de stratégie.",external:"https://pascal-chui.github.io/square-chess/"},
 {id:"dames",name:"Dames",categories:["strategie","societe"],min:1,max:2,time:[5,15],crop:[295,645,236,84],description:"Capture les pièces adverses et transforme tes pions en dames en atteignant l’autre côté du plateau."},
 {id:"alignement",name:"Puissance 4",categories:["strategie","reflexion","societe"],min:2,max:2,time:[5,10],crop:[545,645,236,84],description:"Aligne quatre jetons avant ton adversaire en surveillant toutes les diagonales."},
 {id:"quiz",name:"Quiz de culture générale",categories:["culture","groupe"],min:1,max:6,time:[3,15],crop:[795,645,234,84],description:"Défie tes connaissances avec des questions de science, histoire et géographie.",demo:"quiz"},
 {id:"devinettes",name:"Devinettes",categories:["reflexion","groupe"],min:2,max:10,time:[5,20],crop:[1044,645,234,84],description:"Résous des énigmes, déjoue les pièges et trouve la réponse avant les autres.",demo:"riddles"},
 {id:"drapeaux",name:"Drapeaux du monde",categories:["culture","reflexion"],min:1,max:4,time:[5,15],crop:[1293,645,231,84],description:"Reconnais les drapeaux des pays et découvre le monde.",demo:"flags"},
 {id:"memoire",name:"Défi mémoire",categories:["reflexion"],min:1,max:2,time:[5,10],icon:"layers",description:"Mémorise les éléments et retrouve les bonnes associations."},
 {id:"duelmots",name:"Duel des mots",categories:["groupe","culture"],min:2,max:6,time:[5,10],icon:"group",description:"Trouve le mot juste avant tes adversaires."},
 {id:"cartes",name:"Duel de cartes",categories:["cartes","strategie"],min:2,max:4,time:[10,20],icon:"dice",description:"Construis des combinaisons et prends des décisions tactiques."},
 {id:"enigmes",name:"Énigmes express",categories:["reflexion"],min:1,max:4,time:[3,10],icon:"create",description:"Des défis de logique courts pour les esprits curieux.",demo:"riddles"},
 {id:"capitales",name:"Tour des capitales",categories:["culture"],min:1,max:6,time:[5,15],icon:"stats",description:"Explore les capitales du monde, une question à la fois.",demo:"quiz"},
 {id:"association",name:"Association d’idées",categories:["groupe","societe"],min:3,max:10,time:[10,20],icon:"group",description:"Fais deviner des mots et crée des associations surprenantes."}
];
const icons = {
 home:[54,100,168,160],games:[248,100,159,160],layers:[428,100,160,160],trophy:[611,100,156,160],group:[792,100,158,160],create:[972,100,156,160],stats:[1152,100,156,160],calendar:[1332,100,156,160],
 profile:[54,335,165,153],settings:[246,335,161,153],bookmark:[428,335,160,153],history:[611,335,156,153],multiplayer:[792,335,158,153],solo:[972,335,156,153],dice:[1152,335,156,153],crown:[1332,335,156,153],
 search:[54,559,165,158],notifications:[246,559,161,158],messages:[428,559,160,158],gift:[611,559,156,158],coins:[792,559,158,158],shop:[972,559,156,158],security:[1152,559,156,158],theme:[1332,559,156,158]
};
function sprite(el, rect) {
 if(!rect)return;
 const [x,y,w,h]=rect;
 el.style.setProperty("--size",`${153600/w}% ${86400/h}%`);
 el.style.setProperty("--pos",`${x/(1536-w)*100}% ${y/(864-h)*100}%`);
}
function hydrateIcons(root=document){root.querySelectorAll("[data-icon]").forEach(el=>sprite(el,icons[el.dataset.icon]));}
function readLocal(key,fallback){try {const value=JSON.parse(localStorage.getItem("kzavo:"+key));return Array.isArray(value)?value:fallback;} catch{return fallback;}}
function writeLocal(key,value){try{localStorage.setItem("kzavo:"+key,JSON.stringify(value));return true;}catch{return false;}}
let favorites=new Set(readLocal("favorites",[]).filter(id=>games.some(g=>g.id===id)));
let ideas=readLocal("ideas",[]).filter(item=>item && typeof item.name==="string" && typeof item.description==="string");
let category="all", query="", mode="all", duration="all", sort="popular";
let currentRoute="accueil", toastTimer, currentGame=null, quizSession=null;
const categoryById=(id)=>categories.find(c=>c.id===id);
const normal=(value)=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const playerText=(game)=>game.min===game.max?`${game.min} joueurs`:`${game.min}–${game.max} joueurs`;
const gameTime=(game)=>`${game.time[0]}–${game.time[1]} min`;
function iconMarkup(id,extra=""){return `<span class="sprite ${extra}" data-icon="${id}" aria-hidden="true"></span>`;}
function gameCard(game){
 const article=document.createElement("article");article.className="game-card";article.dataset.game=game.id;
 article.innerHTML=`<div class="game-thumb" aria-hidden="true"></div><button type="button" class="favorite" data-favorite="${game.id}" aria-label="${favorites.has(game.id)?"Retirer des favoris":"Ajouter aux favoris"} : ${game.name}" aria-pressed="${favorites.has(game.id)}" title="Favori"><span aria-hidden="true">${favorites.has(game.id)?"★":"☆"}</span></button><div class="game-info"><h3>${game.name}</h3><div class="game-meta"><div><p><span class="mini-icon" aria-hidden="true">♟</span>${playerText(game)}</p><p><span class="mini-icon" aria-hidden="true">◷</span>${gameTime(game)}</p></div><button type="button" class="play-button" data-play="${game.id}" aria-label="Découvrir ${game.name}"><span aria-hidden="true">▶</span></button></div></div>`;
 setArtwork(article.querySelector(".game-thumb"),game);hydrateIcons(article);return article;
}
function setArtwork(el,game){
 el.classList.toggle("alternate",!game.crop);el.replaceChildren();
 if(game.crop){sprite(el,game.crop);el.style.removeProperty("--category");}
 else{el.style.setProperty("--category",categoryById(game.categories[0]).color);el.innerHTML=iconMarkup(game.icon||"games","large");hydrateIcons(el);}
}
function renderCards(target,items){target.replaceChildren(...items.map(gameCard));}
function renderCategories(){
 const grid=$("category-grid");
 grid.replaceChildren(...categories.map(c=>{const a=document.createElement("a");a.className="category-card";a.href=`#jeux?cat=${c.id}`;a.style.setProperty("--category",c.color);a.innerHTML=iconMarkup(c.icon)+`<span>${c.name}</span>`;hydrateIcons(a);return a;}));
 const options=[{id:"all",name:"Tout"},...categories];
 $("filter-chips").replaceChildren(...options.map(c=>{const button=document.createElement("button");button.className="chip";button.type="button";button.dataset.category=c.id;button.textContent=c.name;return button;}));
 $("idea-category").replaceChildren(...categories.map(c=>{let o=document.createElement("option");o.value=c.id;o.textContent=c.name;return o;}));
}
function filtered(){
 let result=games.filter(g=>{
  const words=normal([g.name,g.description,...g.categories.map(id=>categoryById(id).name)].join(" "));
  const match=normal(query).split(/\s+/).every(word=>words.includes(word));
  const matchMode=mode==="all"||(mode==="solo"&&g.min<=1)||(mode==="duo"&&g.min<=2&&g.max>=2)||(mode==="group"&&g.max>=3);
  const matchTime=duration==="all"||(duration==="short"&&g.time[1]<=10)||(duration==="medium"&&g.time[1]<=15)||(duration==="long"&&g.time[1]>15);
  return (category==="all"||g.categories.includes(category))&&match&&matchMode&&matchTime;
 });
 if(sort==="name")result.sort((a,b)=>a.name.localeCompare(b.name,"fr"));if(sort==="duration")result.sort((a,b)=>a.time[1]-b.time[1]||a.time[0]-b.time[0]);
 return result;
}
function renderCatalog(){const result=filtered();renderCards($("catalog-grid"),result);$("catalog-empty").hidden=result.length>0;$("result-count").textContent=`${result.length} jeu${result.length===1?"":"x"} trouvé${result.length===1?"":"s"}`;$("filter-chips").querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.category===category)));}
function renderFavorites(){const items=games.filter(g=>favorites.has(g.id));renderCards($("favorites-grid"),items);$("favorites-empty").hidden=items.length>0;}
function resetFilters(){category="all";query="";mode="all";duration="all";sort="popular";syncControls();renderCatalog();updateFilterHash();}
function syncControls(){$("search-input").value=query;$("mode-filter").value=mode;$("duration-filter").value=duration;$("sort-filter").value=sort;}
function notify(message){const toast=$("toast");toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},2800);}
function updateFilterHash(){const p=new URLSearchParams();if(category!=="all")p.set("cat",category);if(query)p.set("q",query);if(mode!=="all")p.set("mode",mode);if(duration!=="all")p.set("duration",duration);if(sort!=="popular")p.set("sort",sort);history.replaceState(null,"",`#jeux${p.size?"?"+p:""}`);}
function route(){
 const [name,params=""]=(location.hash.slice(1)||"accueil").split("?");
 const views={accueil:"home-view",jeux:"catalog-view",favoris:"favorites-view",creer:"create-view",classement:"ranking-view",communaute:"community-view"};
 if(!Object.hasOwn(views,name)){location.hash="#accueil";return;}
 currentRoute=name;Object.entries(views).forEach(([key,id])=>{$(id).hidden=key!==name;});
 document.querySelectorAll("[data-route]").forEach(el=>{if(el.dataset.route===name)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
 if(name==="jeux"){const p=new URLSearchParams(params);category=categoryById(p.get("cat"))?p.get("cat"):"all";query=p.get("q")||"";mode=["solo","duo","group"].includes(p.get("mode"))?p.get("mode"):"all";duration=["short","medium","long"].includes(p.get("duration"))?p.get("duration"):"all";sort=["name","duration"].includes(p.get("sort"))?p.get("sort"):"popular";syncControls();renderCatalog();}
 if(name==="favoris")renderFavorites();if(name==="creer")renderIdeas();
 $("main-nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");$("menu-toggle").setAttribute("aria-label","Ouvrir le menu");
 document.title=`KZAVO — ${{accueil:"À toi de jouer.",jeux:"Catalogue",favoris:"Mes favoris",creer:"Atelier",classement:"Classement",communaute:"Communauté"}[name]}`;
 window.scrollTo({top:0,behavior:"instant"});
}
function toggleFavorite(id){
 const game=games.find(g=>g.id===id);if(!game)return;
 if(favorites.has(id)){favorites.delete(id);notify(`${game.name} retiré des favoris`);}else{favorites.add(id);notify(`${game.name} ajouté aux favoris`);}
 writeLocal("favorites",[...favorites]);
 document.querySelectorAll("[data-favorite]").forEach(btn=>{let g=games.find(g=>g.id===btn.dataset.favorite);if(g?.id===id){const on=favorites.has(id);btn.setAttribute("aria-pressed",String(on));btn.setAttribute("aria-label",`${on?"Retirer des favoris":"Ajouter aux favoris"} : ${g.name}`);const star=btn.querySelector("span");if(star)star.textContent=on?"★":"☆";if(btn.classList.contains("dialog-fav"))btn.textContent=on?"Retirer des favoris":"Ajouter aux favoris";}});
 if(currentRoute==="favoris"){const focused=document.activeElement;renderFavorites();if(!document.contains(focused))$("favorites-grid").querySelector("button")?.focus();}
}
function openGame(id){
 const game=games.find(g=>g.id===id);if(!game)return;
 currentGame=game;quizSession=null;setArtwork($("dialog-art"),game);
 const body=$("dialog-body");body.innerHTML=`<h2 id="dialog-title">${game.name}</h2><div class="dialog-tags"><span>${playerText(game)}</span><span>${gameTime(game)}</span><span>${categoryById(game.categories[0]).name}</span></div><p>${game.description}</p>`;
 if(game.demo)body.insertAdjacentHTML("beforeend",`<p class="muted">Mini-jeu de démonstration disponible.</p><button class="button primary" data-start="${game.demo}">Jouer</button>`);
 else if(game.external)body.insertAdjacentHTML("beforeend",`<p>Ouvre le jeu Square Chess, un projet de Pascal-Chui.</p><a class="button primary" href="${game.external}" target="_blank" rel="noopener noreferrer">Ouvrir Square Chess ↗</a>`);
 else body.insertAdjacentHTML("beforeend",'<p class="muted">Jeu prévu au catalogue. Le moteur de jeu sera intégré dans une prochaine version.</p>');
 body.insertAdjacentHTML("beforeend",`<button class="button dark dialog-fav" data-favorite="${id}" aria-pressed="${favorites.has(id)}">${favorites.has(id)?"Retirer des favoris":"Ajouter aux favoris"}</button>`);
 if(!$("game-dialog").open)$("game-dialog").showModal();
}
const questionSets={
 quiz:[
  ["Quelle planète possède les anneaux les plus visibles ?",["Mars","Saturne","Mercure","Vénus"],1,"Saturne possède un système d’anneaux particulièrement étendu et lumineux."],
  ["Quelle est la capitale du Canada ?",["Toronto","Montréal","Ottawa","Vancouver"],2,"Ottawa est la capitale fédérale."],
  ["Quel élément chimique est représenté par Fe ?",["Fer","Fluor","Francium","Phosphore"],0,"Fe est le symbole chimique du fer."],
  ["Quel océan est le plus vaste ?",["Atlantique","Indien","Arctique","Pacifique"],3,"Le Pacifique est le plus grand océan."]],
 riddles:[
  ["Plus j’avance, plus je laisse de traces. Que suis-je ?",["Une horloge","Un pas","Un miroir","Une ombre"],1,"Chaque pas peut laisser une trace."],
  ["Qu’est-ce qui a des dents mais ne mord pas ?",["Un peigne","Un chat","Un arbre","Une pierre"],0,"Les dents d’un peigne ne mordent pas."],
  ["Je peux être rempli de mots, mais je ne parle jamais. Que suis-je ?",["Une cloche","Une chaussure","Un livre","Un verre"],2,"Un livre est rempli de mots."]],
 flags:[
  ["Quel pays a un drapeau rouge et blanc avec une feuille d’érable ?",["Japon","Canada","Danemark","Pérou"],1,"La feuille d’érable est le symbole du Canada."],
  ["Quel pays a un drapeau blanc avec un disque rouge ?",["Japon","Chine","Corée du Sud","Vietnam"],0,"Le disque rouge représente le soleil dans le drapeau japonais."],
  ["Quel pays a un drapeau vert, jaune et bleu avec un globe ?",["Colombie","Sénégal","Brésil","Argentine"],2,"Le drapeau du Brésil comprend un losange jaune et un globe bleu."]]
};
function startDemo(key){if(!questionSets[key])return;quizSession={key,index:0,score:0,answered:false};renderQuestion();}
function renderQuestion(){
 const s=quizSession,questions=questionSets[s.key],body=$("dialog-body");
 if(s.index>=questions.length){body.innerHTML=`<h2 id="dialog-title">Résultat</h2><p><strong>${s.score} / ${questions.length}</strong> bonnes réponses.</p><button class="button primary" data-start="${s.key}">Rejouer</button><button class="button dark" data-close>Terminer</button>`;body.querySelector("button").focus();return;}
 const [question,options]=questions[s.index];s.answered=false;
 body.innerHTML=`<h2 id="dialog-title">Question ${s.index+1} / ${questions.length}</h2><p>${question}</p><div class="quiz-options">${options.map((o,i)=>`<button class="quiz-option" data-answer="${i}">${o}</button>`).join("")}</div><p id="quiz-feedback" class="quiz-feedback" role="status"></p><button class="button primary" id="quiz-next" data-next hidden>Question suivante</button>`;body.querySelector(".quiz-option")?.focus();
}
function answerQuestion(index){
 const s=quizSession;if(!s||s.answered)return;
 s.answered=true;const [, ,correct,explanation]=questionSets[s.key][s.index];if(index===correct)s.score++;
 document.querySelectorAll(".quiz-option").forEach(btn=>{let i=Number(btn.dataset.answer);btn.disabled=true;if(i===correct)btn.classList.add("correct");else if(i===index)btn.classList.add("wrong");});
 $("quiz-feedback").textContent=(index===correct?"Bonne réponse ! ":"Pas tout à fait. ")+explanation;$("quiz-next").hidden=false;if(s.index===questionSets[s.key].length-1)$("quiz-next").textContent="Voir le résultat";$("quiz-next").focus();
}
function randomGame(items=games){if(!items.length){notify("Aucun jeu ne correspond aux filtres.");return;}openGame(items[Math.floor(Math.random()*items.length)].id);}
function renderIdeas(){
 const list=$("idea-list");list.replaceChildren();
 if(!ideas.length){const p=document.createElement("p");p.className="muted";p.textContent="Tes concepts apparaîtront ici.";list.append(p);return;}
 ideas.forEach((idea)=>{const article=document.createElement("article");article.className="idea-item";const title=document.createElement("h3");title.textContent=idea.name;const cat=document.createElement("p");cat.className="muted";cat.textContent=categoryById(idea.category)?.name||"Autre";const p=document.createElement("p");p.textContent=idea.description;article.append(title,cat,p);list.append(article);});
}
document.addEventListener("click",(event)=>{
 const el=event.target.closest("button,[data-close-link]");if(!el)return;
 if(el.dataset.play)openGame(el.dataset.play);
 if(el.dataset.favorite)toggleFavorite(el.dataset.favorite);
 if(el.dataset.category){category=el.dataset.category;renderCatalog();updateFilterHash();}
 if(el.hasAttribute("data-close")||el.hasAttribute("data-close-link"))el.closest("dialog")?.close();
 if(el.dataset.start)startDemo(el.dataset.start);
 if(el.hasAttribute("data-answer"))answerQuestion(Number(el.dataset.answer));
 if(el.hasAttribute("data-next")&&quizSession?.answered){quizSession.index++;renderQuestion();}
});
$("search-input").addEventListener("input",e=>{query=e.target.value;renderCatalog();updateFilterHash();});
[["mode-filter",v=>mode=v],["duration-filter",v=>duration=v],["sort-filter",v=>sort=v]].forEach(([id,change])=>$(id).addEventListener("change",e=>{change(e.target.value);renderCatalog();updateFilterHash();}));
$("clear-filters").addEventListener("click",resetFilters);$("empty-reset").addEventListener("click",resetFilters);
$("random-game").addEventListener("click",()=>randomGame());$("catalog-random").addEventListener("click",()=>randomGame(filtered()));
$("open-search").addEventListener("click",()=>{if(currentRoute!=="jeux"){location.hash="#jeux";route();}$("search-input").focus();});
$("open-profile").addEventListener("click",()=>$("profile-dialog").showModal());
$("menu-toggle").addEventListener("click",()=>{const open=$("main-nav").classList.toggle("open");$("menu-toggle").setAttribute("aria-expanded",String(open));$("menu-toggle").setAttribute("aria-label",open?"Fermer le menu":"Ouvrir le menu");});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("main-nav").classList.contains("open")){$("main-nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");$("menu-toggle").setAttribute("aria-label","Ouvrir le menu");$("menu-toggle").focus();}});
$("idea-form").addEventListener("submit",event=>{event.preventDefault();const idea={name:$("idea-name").value.trim(),category:$("idea-category").value,description:$("idea-description").value.trim()};if(!idea.name||!idea.description){notify("Complète le nom et la description.");return;}ideas.unshift(idea);const saved=writeLocal("ideas",ideas);event.target.reset();renderIdeas();notify(saved?"Concept enregistré sur cet appareil.":"Concept ajouté, stockage local indisponible.");});
document.querySelector(".skip-link").addEventListener("click",e=>{e.preventDefault();$("main").focus();$("main").scrollIntoView({block:"start"});});
window.addEventListener("hashchange",route);
hydrateIcons();renderCategories();renderCards($("popular-grid"),games.slice(0,6));route();
