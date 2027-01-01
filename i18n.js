/* Locale registry, language choice, message formatter and DOM translation. */
const I18n = (() => {
 const catalogs = globalThis.KZAVO_LOCALES || {};
 const fallback = "fr";
 const localeCodes = Object.keys(catalogs);
 function normalizeLocale(value) {
  const code=String(value||"").toLowerCase().replace(/_/g,"-");
  return Object.hasOwn(catalogs,code)?code:Object.hasOwn(catalogs,code.split("-")[0])?code.split("-")[0]:null;
 }
 function savedLocale(){try{return normalizeLocale(localStorage.getItem("kzavo:locale"));}catch{return null;}}
 function urlLocale(){try{return normalizeLocale(new URLSearchParams(location.search).get("lang"));}catch{return null;}}
 function browserLocale(){try{return (navigator.languages||[navigator.language]).map(normalizeLocale).find(Boolean)||null;}catch{return null;}}
 let locale=urlLocale()||savedLocale()||browserLocale()||fallback;
 function catalog(){return catalogs[locale]||catalogs[fallback];}
 function setLocale(value,options={}) {
  const next=normalizeLocale(value);if(!next)return false;
  locale=next;
  if(options.persist!==false){try{localStorage.setItem("kzavo:locale",locale);}catch{}}
  if(options.updateUrl!==false){try{const url=new URL(location.href);url.searchParams.set("lang",locale);history.replaceState(null,"",url.pathname+url.search+url.hash);}catch{}}
  return true;
 }
 /* Typographie française : espace insécable devant ? ! : ; et dans les guillemets (le signe ne part jamais seul à la ligne). */
 function typo(text){return locale==="fr"?text.replace(/ ([?!:;»])/g,"\u00a0$1").replace(/« /g,"«\u00a0"):text;}
 function t(key,params={}) {
  const value=catalog()?.strings?.[key]??catalogs[fallback]?.strings?.[key]??key;
  return typo(String(value)).replace(/\{([a-zA-Z0-9_]+)\}/g,(match,name)=>Object.hasOwn(params,name)?String(params[name]):match);
 }
 function game(id) {const g=catalog()?.games?.[id]??catalogs[fallback]?.games?.[id]??{name:id,description:""};return {...g,name:typo(String(g.name??id)),description:typo(String(g.description??""))};}
 function nameAliases(id){return Object.values(catalogs).map(c=>c.games?.[id]?.name).filter(Boolean);}
 function searchTerms(id,categoryIds){return Object.values(catalogs).flatMap(c=>[c.games?.[id]?.name,c.games?.[id]?.description,...categoryIds.map(key=>c.strings?.["category."+key])]).filter(Boolean).join(" ");}
 function getQuizzes(){return catalog()?.quizzes??catalogs[fallback]?.quizzes??{};}
 function apply(root=document) {
  document.documentElement.lang=locale;
  document.documentElement.dir=catalog()?.dir||"ltr";
  root.querySelectorAll("[data-i18n]").forEach(el=>{el.textContent=t(el.dataset.i18n);});
  for(const attr of ["aria-label","title","placeholder","content"]) {
   root.querySelectorAll("[data-i18n-"+attr+"]").forEach(el=>{el.setAttribute(attr,t(el.getAttribute("data-i18n-"+attr)));});
  }
  root.querySelectorAll("[data-number]").forEach(el=>{el.textContent=new Intl.NumberFormat(locale).format(Number(el.dataset.number));});
 }
 function translateCount(one,many,count,params={}){return t(count===1?one:many,{count:new Intl.NumberFormat(locale).format(count),...params});}
 return {
  get locale(){return locale;},get languages(){return localeCodes.map(code=>({code,name:catalogs[code].language,dir:catalogs[code].dir}));},
  normalizeLocale,setLocale,t,game,nameAliases,searchTerms,getQuizzes,apply,translateCount,
  compare:(a,b)=>new Intl.Collator(locale,{sensitivity:"base"}).compare(a,b),
  title:(route)=>t(({accueil:"title.home",jeux:"title.catalog",favoris:"nav.favorites",creer:"title.workshop",classement:"nav.ranking",communaute:"nav.community"})[route]||"title.home")
 };
})();
