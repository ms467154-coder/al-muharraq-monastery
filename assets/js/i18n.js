(function(){
  var KEY='deir.site.language', READY=false, I=window.I18N||{en:{},fr:{}};
  function lang(){try{var v=localStorage.getItem(KEY);return v==='en'||v==='fr'?v:'ar';}catch(e){return 'ar';}}
  function norm(s){return String(s).replace(/\s+/g,' ').trim();}
  function text(s,l){l=l||lang();if(l==='ar')return s;var d=I[l]||{},k=norm(s),v=Object.prototype.hasOwnProperty.call(d,k)?d[k]:null,gs=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static&&window.GAME_TRANSLATIONS.static[k];if(typeof v!=='string'&&gs)v=gs[l];return typeof v==='string'&&v.length?v:s;}
  function apply(l){
    if(!READY)return;
    l=(l==='en'||l==='fr')?l:'ar';
    document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
    document.documentElement.classList.toggle('i18n-ltr',l!=='ar');
    document.querySelectorAll('[data-i18n-ar]').forEach(function(el){var raw=el.getAttribute('data-i18n-ar');el.textContent=text(raw,l);});
    document.querySelectorAll('[data-i18n-alt-ar]').forEach(function(el){el.alt=text(el.getAttribute('data-i18n-alt-ar'),l);});
    document.querySelectorAll('[data-i18n-aria-label-ar]').forEach(function(el){el.setAttribute('aria-label',text(el.getAttribute('data-i18n-aria-label-ar'),l));});
    document.querySelectorAll('[data-i18n-content-ar]').forEach(function(el){el.content=text(el.getAttribute('data-i18n-content-ar'),l);});
    document.querySelectorAll('[data-i18n-title-ar]').forEach(function(el){el.title=text(el.getAttribute('data-i18n-title-ar'),l);});
    document.title=text(document.querySelector('title')&&document.querySelector('title').getAttribute('data-i18n-ar')||document.title,l);
    document.querySelectorAll('[data-lang-choice]').forEach(function(el){var on=el.dataset.langChoice===l;el.classList.toggle('on',on);if(on)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');});
    window.dispatchEvent(new CustomEvent('site-language-change',{detail:{lang:l}}));
  }
  function set(l){if(!READY)return;try{localStorage.setItem(KEY,l);}catch(e){}apply(l);}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-lang-choice]');if(b){e.preventDefault();if(READY)set(b.dataset.langChoice);}});
  function failSafe(){READY=false;try{document.documentElement.lang='ar';document.documentElement.dir='rtl';document.documentElement.classList.remove('i18n-ltr');document.querySelectorAll('[data-i18n-ar]').forEach(function(el){el.textContent=el.getAttribute('data-i18n-ar');});document.querySelectorAll('[data-i18n-alt-ar]').forEach(function(el){el.alt=el.getAttribute('data-i18n-alt-ar');});document.querySelectorAll('[data-i18n-aria-label-ar]').forEach(function(el){el.setAttribute('aria-label',el.getAttribute('data-i18n-aria-label-ar'));});document.querySelectorAll('[data-i18n-content-ar]').forEach(function(el){el.content=el.getAttribute('data-i18n-content-ar');});document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=true;});}catch(e){}}
  function validate(){var ok=true,isGame=!!document.getElementById('s-start'),G=window.GAME_TRANSLATIONS||{},bank=window.QUESTIONS||{};['[data-i18n-ar]','[data-i18n-alt-ar]','[data-i18n-aria-label-ar]','[data-i18n-content-ar]','[data-i18n-title-ar]'].forEach(function(sel){document.querySelectorAll(sel).forEach(function(el){var a=sel==='[data-i18n-ar]'?'data-i18n-ar':sel==='[data-i18n-alt-ar]'?'data-i18n-alt-ar':sel==='[data-i18n-aria-label-ar]'?'data-i18n-aria-label-ar':sel==='[data-i18n-content-ar]'?'data-i18n-content-ar':'data-i18n-title-ar',k=norm(el.getAttribute(a)),gt=isGame&&a==='data-i18n-ar'&&G.static&&G.static[k];if(gt){if(!gt.en||!gt.fr)ok=false;}else if(isGame&&a==='data-i18n-ar'&&G.static&&G.static[k]){}else if(!Object.prototype.hasOwnProperty.call(I.en,k)||!Object.prototype.hasOwnProperty.call(I.fr,k))ok=false;});});if(isGame){if(!G.static||!G.questions)ok=false;Object.keys(bank.levels||{}).forEach(function(l){(bank.levels[l]||[]).forEach(function(q){var x=G.questions[q.id];if(!x||!x.en||!x.fr||!x.en.q||!x.fr.q||!x.en.note||!x.fr.note)ok=false;if(q.options&&(!x.en.options||!x.fr.options||x.en.options.length!==q.options.length||x.fr.options.length!==q.options.length))ok=false;});});}
    if(document.getElementById('gal')){var T=window.CATALOGUE_TRANSLATIONS||{},items=window.CATALOGUE||[],cats=window.CATEGORIES||[];if(items.length!==73||cats.length!==4)ok=false;items.forEach(function(it){['caption','alt'].forEach(function(k){if(!T.items||!T.items[it.id]||!T.items[it.id][k]||!T.items[it.id][k].en||!T.items[it.id][k].fr)ok=false;});});cats.forEach(function(c){if(!T.categories||!T.categories[c.label]||!T.categories[c.label].en||!T.categories[c.label].fr)ok=false;});}return ok;}
  window.SiteI18n={get:lang,t:text,apply:apply,set:set,enable:function(){READY=true;apply(lang());},isReady:function(){return READY;}};
  if(document.documentElement.hasAttribute('data-i18n-ready')){try{if(!validate())throw new Error('incomplete translations');window.SiteI18n.enable();document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=false;});}catch(e){failSafe();}}
})();
