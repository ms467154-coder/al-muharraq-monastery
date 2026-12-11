(function(){
  var KEY='deir.site.language', BASE=(document.currentScript&&document.currentScript.src||'').replace(/assets\/js\/i18n\.js.*$/,'');
  function lang(){try{var v=localStorage.getItem(KEY);return v==='en'||v==='fr'?v:'ar';}catch(e){return 'ar';}}
  function norm(s){return String(s).replace(/[\s\u00a0]+/g,' ').trim();}
  function text(s,l){l=l||lang();if(l==='ar')return s;var d=(window.I18N||{})[l]||{},k=norm(s),v=Object.prototype.hasOwnProperty.call(d,k)?d[k]:null,gs=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static&&window.GAME_TRANSLATIONS.static[k];if(typeof v!=='string'&&gs)v=gs[l];return typeof v==='string'&&v.length?v:s;}
  function apply(l){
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
  function loadDict(cb){if(window.I18N)return cb();var s=document.createElement('script');s.src=BASE+'data/translations.js?v=20261211-speed';s.onload=cb;s.onerror=cb;document.head.appendChild(s);}
  function set(l){l=(l==='en'||l==='fr')?l:'ar';try{localStorage.setItem(KEY,l);}catch(e){}if(l!=='ar'&&!window.I18N){loadDict(function(){apply(l);});}else{apply(l);}}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-lang-choice]');if(b){e.preventDefault();set(b.dataset.langChoice);}});
  window.SiteI18n={get:lang,t:text,apply:apply,set:set,enable:function(){apply(lang());},isReady:function(){return true;}};
  document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=false;});
  apply(lang());
})();
