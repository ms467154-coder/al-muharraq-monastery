(function(){
  var KEY='deir.site.language', READY=false, I=window.I18N||{en:{},fr:{}};
  function lang(){try{var v=localStorage.getItem(KEY);return v==='en'||v==='fr'?v:'ar';}catch(e){return 'ar';}}
  function norm(s){return String(s).replace(/\s+/g,' ').trim();}
  function text(s,l){l=l||lang();if(l==='ar')return s;var d=I[l]||{};return Object.prototype.hasOwnProperty.call(d,norm(s))?d[norm(s)]:s;}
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
  window.SiteI18n={get:lang,t:text,apply:apply,set:set,enable:function(){READY=true;apply(lang());},isReady:function(){return READY;}};
  if(document.documentElement.hasAttribute('data-i18n-ready')){try{window.SiteI18n.enable();document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=false;});}catch(e){READY=false;}}
})();
