(function(){
  var KEY='deir.site.language', BASE=(document.currentScript&&document.currentScript.src||'').replace(/assets\/js\/i18n\.js.*$/,'');
  function lang(){try{var v=localStorage.getItem(KEY);return v==='en'||v==='fr'?v:'ar';}catch(e){return 'ar';}}
  function norm(s){return String(s).replace(/[\s\u00a0]+/g,' ').trim();}
  function digits(s,l){
    l=l||lang();
    var western='0123456789',arabic='٠١٢٣٤٥٦٧٨٩';
    return String(s).replace(/[0-9٠-٩]/g,function(d){
      var n=d>='٠'&&d<='٩'?d.charCodeAt(0)-1632:d.charCodeAt(0)-48;
      return l==='ar'?arabic[n]:western[n];
    });
  }
  function text(s,l){
    l=l||lang();
    var d=(window.I18N||{})[l]||{},k=norm(s),v=null;
    if(l!=='ar'){
      v=Object.prototype.hasOwnProperty.call(d,k)?d[k]:null;
      var gs=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static&&window.GAME_TRANSLATIONS.static[k];
      if(typeof v!=='string'&&gs)v=gs[l];
    }
    return digits(typeof v==='string'&&v.length?v:s,l);
  }
  function normalizeTextNode(node,l){
    if(node&&node.nodeType===Node.TEXT_NODE&&/[0-9٠-٩]/.test(node.nodeValue)){
      var next=digits(node.nodeValue,l);if(next!==node.nodeValue)node.nodeValue=next;
    }
  }
  function normalizeAttributes(el,l){
    if(!el||el.nodeType!==Node.ELEMENT_NODE)return;
    ['alt','title','aria-label','content','placeholder'].forEach(function(a){
      if(el.hasAttribute(a)){var v=el.getAttribute(a),next=digits(v,l);if(next!==v)el.setAttribute(a,next);}
    });
  }
  function normalizeTree(root,l){
    if(!root)return;
    if(root.nodeType===Node.TEXT_NODE){normalizeTextNode(root,l);return;}
    if(root.nodeType!==Node.ELEMENT_NODE&&root!==document)return;
    if(root.nodeType===Node.ELEMENT_NODE){normalizeAttributes(root,l);if(/^(SCRIPT|STYLE)$/.test(root.tagName))return;}
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),node;
    while((node=walker.nextNode())){if(node.parentElement&&!/^(SCRIPT|STYLE)$/.test(node.parentElement.tagName))normalizeTextNode(node,l);}
    if(root.querySelectorAll)root.querySelectorAll('[alt],[title],[aria-label],[content],[placeholder]').forEach(function(el){normalizeAttributes(el,l);});
  }
  function apply(l){
    l=(l==='en'||l==='fr')?l:'ar';
    document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
    document.documentElement.classList.toggle('i18n-ltr',l!=='ar');
    document.querySelectorAll('[data-i18n-ar]').forEach(function(el){el.textContent=text(el.getAttribute('data-i18n-ar'),l);});
    document.querySelectorAll('[data-i18n-alt-ar]').forEach(function(el){el.alt=text(el.getAttribute('data-i18n-alt-ar'),l);});
    document.querySelectorAll('[data-i18n-aria-label-ar]').forEach(function(el){el.setAttribute('aria-label',text(el.getAttribute('data-i18n-aria-label-ar'),l));});
    document.querySelectorAll('[data-i18n-content-ar]').forEach(function(el){el.content=text(el.getAttribute('data-i18n-content-ar'),l);});
    document.querySelectorAll('[data-i18n-title-ar]').forEach(function(el){el.title=text(el.getAttribute('data-i18n-title-ar'),l);});
    document.title=text(document.querySelector('title')&&document.querySelector('title').getAttribute('data-i18n-ar')||document.title,l);
    document.querySelectorAll('ol').forEach(function(el){el.style.listStyleType=l==='ar'?'arabic-indic':'decimal';});
    document.querySelectorAll('[data-lang-choice]').forEach(function(el){var on=el.dataset.langChoice===l;el.classList.toggle('on',on);if(on)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');});
    window.dispatchEvent(new CustomEvent('site-language-change',{detail:{lang:l}}));
    normalizeTree(document.body,l);
  }
  function loadDict(cb){if(window.I18N)return cb();var s=document.createElement('script');s.src=BASE+'data/translations.js?v=20261211-speed';s.onload=cb;s.onerror=cb;document.head.appendChild(s);}
  function set(l){l=(l==='en'||l==='fr')?'en':l==='ar'?'ar':'ar';try{localStorage.setItem(KEY,l);}catch(e){}if(l!=='ar'&&!window.I18N){loadDict(function(){apply(l);});}else{apply(l);}}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-lang-choice]');if(b){e.preventDefault();set(b.dataset.langChoice);}});
  window.SiteI18n={get:lang,t:text,formatDigits:digits,normalizeNumbers:normalizeTree,apply:apply,set:set,enable:function(){apply(lang());},isReady:function(){return true;}};
  document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=false;});
  apply(lang());
  if(window.MutationObserver){
    new MutationObserver(function(records){var l=lang();records.forEach(function(r){if(r.type==='characterData')normalizeTextNode(r.target,l);else if(r.type==='attributes')normalizeAttributes(r.target,l);else r.addedNodes.forEach(function(n){normalizeTree(n,l);});});}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','content','placeholder']});
  }
})();
