"use strict";
const $ = (id) => document.getElementById(id);
const t = (key,params) => I18n.t(key,params);
const esc = value=>String(value).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const h = (key,params)=>esc(t(key,params));
const categories = [
 {id:"reflexion",icon:"layers",color:"linear-gradient(135deg,#4b2377,#221d50)"},
 {id:"societe",icon:"games",color:"linear-gradient(135deg,#9c4513,#6c260e)"},
 {id:"groupe",icon:"group",color:"linear-gradient(135deg,#ab3153,#7a1537)"},
 {id:"culture",icon:"stats",color:"linear-gradient(135deg,#146958,#093f3e)"},
 {id:"strategie",icon:"trophy",color:"linear-gradient(135deg,#254c86,#152c53)"},
 {id:"cartes",icon:"dice",color:"linear-gradient(135deg,#ac6808,#754700)"},
 {id:"mots",icon:"messages",color:"linear-gradient(135deg,#1d6f8f,#0f3f58)"},
 {id:"rapidite",icon:"history",color:"linear-gradient(135deg,#b3261e,#6e1010)"}
].map(category=>({...category,get name(){return t("category."+category.id);}}));
// Les jeux de la Game Factory s'ajoutent via factory/site/catalog.js (si chargé).
const games = (globalThis.KZAVO_FACTORY?.merge??(list=>list))([
 {id:"echecs",categories:["strategie","reflexion","societe"],min:1,max:2,time:[5,20],crop:[36,645,244,84],external:"https://pascal-chui.github.io/square-chess/"},
 {id:"dames",categories:["strategie","societe"],min:1,max:2,time:[5,15],crop:[295,645,236,84]},
 {id:"alignement",categories:["strategie","reflexion","societe"],min:2,max:2,time:[5,10],crop:[545,645,236,84]},
 {id:"quiz",categories:["culture","groupe"],min:1,max:6,time:[3,15],crop:[795,645,234,84],demo:"quiz"},
 {id:"devinettes",categories:["reflexion","groupe"],min:2,max:10,time:[5,20],crop:[1044,645,234,84],demo:"riddles"},
 {id:"drapeaux",categories:["culture","reflexion"],min:1,max:4,time:[5,15],crop:[1293,645,231,84],demo:"flags"},
 {id:"memoire",categories:["reflexion"],min:1,max:2,time:[5,10],icon:"layers"},
 {id:"duelmots",categories:["mots","groupe"],min:2,max:6,time:[5,10],icon:"group"},
 {id:"cartes",categories:["cartes","strategie"],min:2,max:4,time:[10,20],icon:"dice"},
 {id:"enigmes",categories:["reflexion"],min:1,max:4,time:[3,10],icon:"create",demo:"riddles"},
 {id:"capitales",categories:["culture"],min:1,max:6,time:[5,15],icon:"stats",demo:"quiz"},
 {id:"association",categories:["groupe","societe"],min:3,max:10,time:[10,20],icon:"group"}
]).map(game=>({...game,building:!game.factory||Boolean(game.building),get name(){return I18n.game(game.id).name;},get description(){return I18n.game(game.id).description;}}));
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
let category="all", query="", mode="all", duration="all", sort="name";
let currentRoute="accueil", toastTimer, currentGame=null, quizSession=null;
const categoryById=(id)=>categories.find(c=>c.id===id);
const normal=(value)=>String(value??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
const playerText=(game)=>game.min===game.max?I18n.translateCount("game.playersOne","game.playersMany",game.min):t("game.playersRange",{min:game.min,max:game.max});
const gameTime=(game)=>t("game.time",{min:game.time[0],max:game.time[1]});
function iconMarkup(id,extra=""){return `<span class="sprite ${extra}" data-icon="${id}" aria-hidden="true"></span>`;}
function gameCard(game){
 const article=document.createElement("article");article.className="game-card";article.dataset.game=game.id;
 article.addEventListener("click",(event)=>{if(event.target.closest("button"))return;openGame(game.id);});
 article.innerHTML=`<div class="game-thumb" aria-hidden="true"></div><button type="button" class="favorite" data-favorite="${game.id}" aria-label="${h(favorites.has(game.id)?"fav.remove":"fav.add")} : ${esc(game.name)}" aria-pressed="${favorites.has(game.id)}" title="${h("fav.title")}"><span class="ico ico-star" aria-hidden="true"></span></button><div class="game-info"><h3>${esc(game.name)}</h3><div class="game-meta"><div><p><span class="mini-icon" aria-hidden="true"><span class="ico ico-user"></span></span>${esc(playerText(game))}</p><p><span class="mini-icon" aria-hidden="true"><span class="ico ico-clock"></span></span>${esc(gameTime(game))}</p></div><button type="button" class="play-button" data-play="${game.id}" aria-label="${h("game.discover",{game:game.name})}"><span class="ico ico-play" aria-hidden="true"></span></button></div></div>`;
 if(game.building){article.classList.add("building");article.insertAdjacentHTML("beforeend",`<div class="building-veil"><span class="building-badge"><span class="ico ico-construction" aria-hidden="true"></span>${h("factory.building")}</span></div>`);}
 setArtwork(article.querySelector(".game-thumb"),game);hydrateIcons(article);return article;
}
function setArtwork(el,game){
 el.replaceChildren();el.classList.remove("alternate","has-banner");el.style.removeProperty("--category");
 const img=document.createElement("img");
 img.className="game-banner";img.alt="";img.loading="lazy";img.decoding="async";
 img.addEventListener("error",()=>{el.classList.remove("has-banner");legacyArtwork(el,game);},{once:true});
 img.src=`./assets/cards/${game.id}.webp`;
 el.classList.add("has-banner");el.appendChild(img);
}
function legacyArtwork(el,game){
 el.classList.toggle("alternate",!game.crop);el.replaceChildren();
 if(game.crop){sprite(el,game.crop);el.style.removeProperty("--category");}
 else{el.style.setProperty("--category",categoryById(game.categories[0]).color);el.innerHTML=iconMarkup(game.icon||"games","large");hydrateIcons(el);}
}
function renderCards(target,items){target.replaceChildren(...items.map(gameCard));}
function renderCategories(){
 const grid=$("category-grid");
 grid.replaceChildren(...categories.map(c=>{const a=document.createElement("a");a.className="category-card";a.href=`#jeux?cat=${c.id}`;a.style.setProperty("--category",c.color);a.innerHTML=iconMarkup(c.icon)+`<span>${esc(c.name)}</span>`;hydrateIcons(a);return a;}));
 const options=[{id:"all",name:t("catalog.all")},...categories];
 $("filter-chips").replaceChildren(...options.map(c=>{const button=document.createElement("button");button.className="chip";button.type="button";button.dataset.category=c.id;button.textContent=c.name;return button;}));
 const previous=$("idea-category").value; $("idea-category").replaceChildren(...categories.map(c=>{let o=document.createElement("option");o.value=c.id;o.textContent=c.name;return o;}));if(categoryById(previous))$("idea-category").value=previous;
}
function filtered(){
 const exactQuery=normal(query);
 const exactIds=exactQuery?games.filter(g=>I18n.nameAliases(g.id).some(name=>normal(name)===exactQuery)).map(g=>g.id):[];
 let result=games.filter(g=>{
  const words=normal(I18n.searchTerms(g.id,g.categories));
  const match=exactIds.length?exactIds.includes(g.id):normal(query).split(/\s+/).every(word=>words.includes(word));
  const matchMode=mode==="all"||(mode==="solo"&&g.min<=1)||(mode==="duo"&&g.min<=2&&g.max>=2)||(mode==="group"&&g.max>=3);
  const matchTime=duration==="all"||(duration==="short"&&g.time[1]<=10)||(duration==="medium"&&g.time[1]<=15)||(duration==="long"&&g.time[1]>15);
  return (category==="all"||g.categories.includes(category))&&match&&matchMode&&matchTime;
 });
 if(sort==="name")result.sort((a,b)=>I18n.compare(a.name,b.name));if(sort==="duration")result.sort((a,b)=>a.time[1]-b.time[1]||a.time[0]-b.time[0]||I18n.compare(a.name,b.name));
 return result;
}
function renderCatalog(){const result=filtered();renderCards($("catalog-grid"),result);$("catalog-empty").hidden=result.length>0;$("result-count").textContent=I18n.translateCount("catalog.resultOne","catalog.resultMany",result.length);$("filter-chips").querySelectorAll("button").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.category===category)));}
function renderFavorites(){const items=games.filter(g=>favorites.has(g.id));renderCards($("favorites-grid"),items);$("favorites-empty").hidden=items.length>0;}
function resetFilters(){category="all";query="";mode="all";duration="all";sort="name";syncControls();renderCatalog();updateFilterHash();}
function syncControls(){$("search-input").value=query;$("mode-filter").value=mode;$("duration-filter").value=duration;$("sort-filter").value=sort;}
function notify(message){const toast=$("toast");toast.textContent=message;toast.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{toast.hidden=true;},2800);}
function updateFilterHash(){const p=new URLSearchParams();if(category!=="all")p.set("cat",category);if(query)p.set("q",query);if(mode!=="all")p.set("mode",mode);if(duration!=="all")p.set("duration",duration);if(sort!=="name")p.set("sort",sort);history.replaceState(null,"",`#jeux${p.size?"?"+p:""}`);}
// Position de défilement gardée quand on quitte la page (ouvrir un jeu, recharger) :
// au retour sur la même vue, on reprend là où on s'était arrêté, avec les mêmes filtres.
const RETURN_KEY="kzavo:return";
function rememberPosition(){try{sessionStorage.setItem(RETURN_KEY,JSON.stringify({route:currentRoute,hash:location.hash,y:Math.round(window.scrollY),at:Date.now()}));}catch{}}
function takePosition(name){try{const saved=JSON.parse(sessionStorage.getItem(RETURN_KEY));sessionStorage.removeItem(RETURN_KEY);if(saved&&saved.route===name&&Date.now()-saved.at<3600000)return saved;}catch{}return null;}
function route(){
 let [name,params=""]=(location.hash.slice(1)||"accueil").split("?");
 const saved=takePosition(name);
 // Le lien « Retour au catalogue » ne porte pas les filtres : on reprend ceux du départ.
 if(saved&&!params&&saved.hash&&saved.hash!==location.hash){history.replaceState(null,"",saved.hash);params=(saved.hash.split("?")[1]||"");}
 const views={accueil:"home-view",jeux:"catalog-view",favoris:"favorites-view",creer:"create-view",classement:"ranking-view",communaute:"community-view"};
 // Bouton profil des pages de jeu : ouvre « Ton espace » sur l'accueil.
 if(name==="profil"){history.replaceState(null,"","#accueil");name="accueil";setTimeout(()=>{const d=$("profile-dialog");if(!d.open)d.showModal();});}
 if(!Object.hasOwn(views,name)){location.hash="#accueil";return;}
 currentRoute=name;Object.entries(views).forEach(([key,id])=>{$(id).hidden=key!==name;});
 document.querySelectorAll("[data-route]").forEach(el=>{if(el.dataset.route===name)el.setAttribute("aria-current","page");else el.removeAttribute("aria-current");});
 if(name==="jeux"){const p=new URLSearchParams(params);category=categoryById(p.get("cat"))?p.get("cat"):"all";query=p.get("q")||"";mode=["solo","duo","group"].includes(p.get("mode"))?p.get("mode"):"all";duration=["short","medium","long"].includes(p.get("duration"))?p.get("duration"):"all";sort=p.get("sort")==="duration"?"duration":"name";syncControls();renderCatalog();}
 if(name==="favoris")renderFavorites();if(name==="creer")renderIdeas();
 $("main-nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");$("menu-toggle").setAttribute("aria-label",t("nav.openMenu"));
 document.title=`KZAVO — ${I18n.title(name)}`;
 if(saved&&saved.y>0){window.scrollTo({top:saved.y,behavior:"instant"});requestAnimationFrame(()=>window.scrollTo({top:saved.y,behavior:"instant"}));}
 else window.scrollTo({top:0,behavior:"instant"});
}
function toggleFavorite(id){
 const game=games.find(g=>g.id===id);if(!game)return;
 if(favorites.has(id)){favorites.delete(id);notify(t("fav.removed",{game:game.name}));}else{favorites.add(id);notify(t("fav.added",{game:game.name}));}
 writeLocal("favorites",[...favorites]);
 document.querySelectorAll("[data-favorite]").forEach(btn=>{let g=games.find(g=>g.id===btn.dataset.favorite);if(g?.id===id){const on=favorites.has(id);btn.setAttribute("aria-pressed",String(on));btn.setAttribute("aria-label",`${t(on?"fav.remove":"fav.add")} : ${g.name}`);if(btn.classList.contains("dialog-fav"))btn.textContent=t(on?"fav.remove":"fav.add");}});
 if(currentRoute==="favoris"){const focused=document.activeElement;renderFavorites();if(!document.contains(focused))$("favorites-grid").querySelector("button")?.focus();}
}
function openGame(id){
 const game=games.find(g=>g.id===id);if(!game)return;
 currentGame=game;quizSession=null;setArtwork($("dialog-art"),game);
 const body=$("dialog-body");body.innerHTML=`<h2 id="dialog-title">${esc(game.name)}</h2><div class="dialog-tags"><span>${esc(playerText(game))}</span><span>${esc(gameTime(game))}</span><span>${esc((game.categories.map(c=>categoryById(c)).find(Boolean)||{name:game.categories[0]}).name)}</span></div><p>${esc(game.description)}</p>`;
 let action;
 if(game.demo)action=`<p class="muted">${h("game.demo")}</p><button class="button primary" data-start="${game.demo}">${h("game.play")}</button>`;
 else if(game.factory){const playHref=KZAVO_FACTORY.playUrl(game.factory,I18n.locale);action=`<p class="muted">${h("factory.playable")}</p><a class="button primary" href="${esc(playHref)}">${h("game.play")}</a>`;}
 else if(game.external)action=`<p>${h("game.squareChess")}</p><a class="button primary" href="${game.external}" target="_blank" rel="noopener noreferrer">${h("game.squareLink")} <span class="ico ico-arrow-up-right" aria-hidden="true"></span></a>`;
 else action=`<p class="muted">${h("game.planned")}</p>`;
 if(game.building){
  // Jeu en construction : message pour tous ; l'administrateur garde l'accès (factory/ui/role.js).
  body.insertAdjacentHTML("beforeend",`<p class="building-note"><span class="ico ico-construction" aria-hidden="true"></span><span>${h("factory.buildingText")}</span></p>`);
  globalThis.KZAVO_ROLE?.isAdmin().then(admin=>{if(admin&&currentGame===game)body.querySelector(".building-note")?.insertAdjacentHTML("afterend",`<p class="muted">${h("factory.buildingAdmin")}</p>${action}`);});
 }
 else body.insertAdjacentHTML("beforeend",action);
 body.insertAdjacentHTML("beforeend",`<button class="button dark dialog-fav" data-favorite="${id}" aria-pressed="${favorites.has(id)}">${h(favorites.has(id)?"fav.remove":"fav.add")}</button>`);
 if(!$("game-dialog").open)$("game-dialog").showModal();
}
// Answer indexes are game rules, independent of translated question text.
const QUIZ_ANSWERS={quiz:[1,2,0,3],riddles:[1,0,2],flags:[1,0,2]};
function localizedQuestionSets(){const localized=I18n.getQuizzes();return Object.fromEntries(Object.entries(QUIZ_ANSWERS).map(([id,answers])=>[id,answers.map((correct,i)=>{const [question,options,explanation]=localized[id][i];return [question,options,correct,explanation];})]));}
let questionSets=localizedQuestionSets();
function startDemo(key){if(!questionSets[key])return;quizSession={key,index:0,score:0,answered:false};renderQuestion();}
function renderQuestion(){
 const s=quizSession,questions=questionSets[s.key],body=$("dialog-body");
 if(s.index>=questions.length){body.innerHTML=`<h2 id="dialog-title">${h("quiz.result")}</h2><p><strong>${h("quiz.score",{score:s.score,total:questions.length})}</strong></p><button class="button primary" data-start="${s.key}">${h("quiz.replay")}</button><button class="button dark" data-close>${h("quiz.finish")}</button>`;body.querySelector("button").focus();return;}
 const [question,options]=questions[s.index];s.answered=false;
 body.innerHTML=`<h2 id="dialog-title">${h("quiz.question",{current:s.index+1,total:questions.length})}</h2><p>${esc(question)}</p><div class="quiz-options">${options.map((o,i)=>`<button class="quiz-option" data-answer="${i}">${esc(o)}</button>`).join("")}</div><p id="quiz-feedback" class="quiz-feedback" role="status"></p><button class="button primary" id="quiz-next" data-next hidden>${h("quiz.next")}</button>`;body.querySelector(".quiz-option")?.focus();
}
function answerQuestion(index){
 const s=quizSession;if(!s||s.answered)return;
 s.answered=true;const [, ,correct,explanation]=questionSets[s.key][s.index];if(index===correct)s.score++;
 document.querySelectorAll(".quiz-option").forEach(btn=>{let i=Number(btn.dataset.answer);btn.disabled=true;if(i===correct)btn.classList.add("correct");else if(i===index)btn.classList.add("wrong");});
 $("quiz-feedback").textContent=t(index===correct?"quiz.correct":"quiz.incorrect")+" "+explanation;$("quiz-next").hidden=false;if(s.index===questionSets[s.key].length-1)$("quiz-next").textContent=t("quiz.viewResult");$("quiz-next").focus();
}
function randomGame(items=games){if(!items.length){notify(t("game.noMatch"));return;}const open=items.filter(g=>!g.building),pool=open.length?open:items;openGame(pool[Math.floor(Math.random()*pool.length)].id);}
function renderIdeas(){
 const list=$("idea-list");list.replaceChildren();
 if(!ideas.length){const p=document.createElement("p");p.className="muted";p.textContent=t("create.empty");list.append(p);return;}
 ideas.forEach((idea)=>{const article=document.createElement("article");article.className="idea-item";const title=document.createElement("h3");title.textContent=idea.name;const cat=document.createElement("p");cat.className="muted";cat.textContent=categoryById(idea.category)?.name||t("create.other");const p=document.createElement("p");p.textContent=idea.description;article.append(title,cat,p);list.append(article);});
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
$("random-game").addEventListener("click",()=>randomGame());$("footer-random").addEventListener("click",()=>randomGame());$("catalog-random").addEventListener("click",()=>randomGame(filtered()));
$("open-search").addEventListener("click",()=>{if(currentRoute!=="jeux"){location.hash="#jeux";route();}$("search-input").focus();});
$("open-profile").addEventListener("click",()=>$("profile-dialog").showModal());
$("menu-toggle").addEventListener("click",()=>{const open=$("main-nav").classList.toggle("open");$("menu-toggle").setAttribute("aria-expanded",String(open));$("menu-toggle").setAttribute("aria-label",t(open?"nav.closeMenu":"nav.openMenu"));});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("main-nav").classList.contains("open")){$("main-nav").classList.remove("open");$("menu-toggle").setAttribute("aria-expanded","false");$("menu-toggle").setAttribute("aria-label",t("nav.openMenu"));$("menu-toggle").focus();}});
$("idea-form").addEventListener("submit",event=>{event.preventDefault();const idea={name:$("idea-name").value.trim(),category:$("idea-category").value,description:$("idea-description").value.trim()};if(!idea.name||!idea.description){notify(t("create.missing"));return;}ideas.unshift(idea);const saved=writeLocal("ideas",ideas);event.target.reset();renderIdeas();notify(t(saved?"create.saved":"create.unsaved"));});
document.querySelector(".skip-link").addEventListener("click",e=>{e.preventDefault();$("main").focus();$("main").scrollIntoView({block:"start"});});
window.addEventListener("hashchange",route);
window.addEventListener("pagehide",rememberPosition);
// Retour par le bouton du navigateur depuis le cache : la page est déjà à sa place.
window.addEventListener("pageshow",e=>{if(e.persisted)try{sessionStorage.removeItem(RETURN_KEY);}catch{}});
function renderFooterLangs(){const sel=$("footer-lang");if(!sel.options.length){sel.replaceChildren(...I18n.languages.map(({code,name})=>{const o=document.createElement("option");o.value=code;o.lang=code;o.textContent=name;return o;}));sel.addEventListener("change",e=>{if(I18n.setLocale(e.target.value))applyLocale();});}sel.value=I18n.locale;}
// Menus de l'en-tête : chaque libellé prend la largeur de sa traduction la plus longue,
// pour que les menus ne bougent pas quand on change de langue.
function stabilizeNav(){const canvas=stabilizeNav.canvas??=document.createElement("canvas"),ctx=canvas.getContext("2d"),catalogs=Object.values(globalThis.KZAVO_LOCALES??{});const mobile=matchMedia("(max-width:720px)").matches;document.querySelectorAll("#main-nav a > span[data-i18n]").forEach(span=>{if(mobile){span.style.minWidth="";return;}const cs=getComputedStyle(span);ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;const widths=catalogs.map(c=>c.strings?.[span.dataset.i18n]).filter(Boolean).map(text=>ctx.measureText(text).width);span.style.minWidth=widths.length?`${Math.ceil(Math.max(...widths))+1}px`:"";});}
function applyLocale(){
 I18n.apply();
 $("language-code").textContent=I18n.locale.toUpperCase();
 $("language-select").value=I18n.locale;renderFooterLangs();stabilizeNav();
 $("menu-toggle").setAttribute("aria-label",t($("main-nav").classList.contains("open")?"nav.closeMenu":"nav.openMenu"));
 questionSets=localizedQuestionSets();
 renderCategories();renderCards($("popular-grid"),[...games.filter(g=>!g.building),...games.filter(g=>g.building)].slice(0,6));renderCatalog();renderFavorites();renderIdeas();syncControls();
 document.title=`KZAVO — ${I18n.title(currentRoute)}`;
 $("toast").hidden=true;
}
$("language-select").replaceChildren(...I18n.languages.map(({code,name})=>{const option=document.createElement("option");option.value=code;option.lang=code;option.textContent=name;return option;}));
$("language-select").addEventListener("change",e=>{if(I18n.setLocale(e.target.value))applyLocale();});
hydrateIcons();applyLocale();route();
document.fonts?.ready.then(stabilizeNav);document.fonts?.addEventListener?.("loadingdone",stabilizeNav);{let t;addEventListener("resize",()=>{clearTimeout(t);t=setTimeout(stabilizeNav,150);});}
