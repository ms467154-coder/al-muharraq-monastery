(function(){
  var KEY='deir.site.language', BASE=(document.currentScript&&document.currentScript.src||'').replace(/assets\/js\/i18n\.js.*$/,'');
  function lang(){try{var v=localStorage.getItem(KEY);return v==='en'||v==='fr'?v:'ar';}catch(e){return 'ar';}}
  function norm(s){return String(s).replace(/[\s\u00a0]+/g,' ').trim();}
  function normGame(s){return norm(s).replace(/\s*<br\s*\/?>\s*/gi,'<br>').replace(/<br\s*\/?>/gi,'<br>');}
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
      var gt=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static||{},gs=gt[k]||gt[normGame(s)];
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
    document.querySelectorAll('[data-i18n-ar]').forEach(function(el){
      var raw=el.getAttribute('data-i18n-ar'), translated=text(raw,l);
      if(el.classList&&el.classList.contains('gwrap')&&l!=='ar'&&window.GAME_TRANSLATIONS){
        var gm=window.GAME_TRANSLATIONS.static||{};
        if(gm[raw]&&gm[raw][l])translated=gm[raw][l].replace(/<br\s*\/?>/gi,' ');
        else if(gm[normGame(raw)]&&gm[normGame(raw)][l])translated=gm[normGame(raw)][l].replace(/<br\s*\/?>/gi,' ');
      }
      if(!translated||translated===raw){
        var alt=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static&&window.GAME_TRANSLATIONS.static[normGame(raw)];
        if(alt&&alt[l])translated=digits(alt[l].replace(/<br\s*\/?>/gi,' ').replace(/<[^>]*>/g,''),l);
      }
      // The authored translation may represent the full subtree; replacing
      // only direct text preserves nested markup while child keys override
      // their own labels in the later pass.
      var children=Array.prototype.filter.call(el.childNodes,function(n){return n.nodeType===Node.ELEMENT_NODE;});
      if(!children.length){var gs=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static&&window.GAME_TRANSLATIONS.static[normGame(el.getAttribute('data-i18n-ar'))];if(gs&&gs[l])el.innerHTML=gs[l];else el.textContent=translated;return;}
      var textNodes=Array.prototype.filter.call(el.childNodes,function(n){return n.nodeType===Node.TEXT_NODE;}),target=null;
      for(var i=0;i<textNodes.length;i++){if(textNodes[i].nodeValue.trim()){target=textNodes[i];break;}}
      if(!target){target=document.createTextNode('');el.insertBefore(target,el.firstChild);}
      var pieces=translated.split(/(\s+)/), words=pieces.filter(function(x){return x&&!/^\s+$/.test(x);});
      var childText=children.map(function(c){return c.textContent.trim();}).filter(Boolean);
      var childWords=childText.reduce(function(n,x){return n+x.split(/\s+/).length;},0), wordIndex=0;
      var parentIsFull=childWords>0&&words.length>childWords;
      if(parentIsFull){
        var cutoff=Math.max(1,words.length-childWords),count=0,cut=translated.length;
        for(var j=0;j<pieces.length;j++){if(!/^\s+$/.test(pieces[j]))count++;if(count===cutoff){cut=pieces.slice(0,j+1).join('').length;break;}}
        target.nodeValue=translated.slice(0,cut);
      }else target.nodeValue=translated;
      textNodes.forEach(function(n){if(n!==target&&n.nodeValue.trim())n.nodeValue='';});
    });
    if(l!=='ar'&&document.body.classList.contains('gamebody')){
      var gt=window.GAME_TRANSLATIONS&&window.GAME_TRANSLATIONS.static||{};
      document.querySelectorAll('.game-i18n-label').forEach(function(el){
        var name=el.getAttribute('data-game-label'),vals={البداية:{en:'START',fr:'DÉBUT'},السؤال:{en:'QUESTION',fr:'QUESTION'},النتيجة:{en:'RESULT',fr:'RÉSULTAT'},'التقييم النهائي':{en:'FINAL SCORE',fr:'SCORE FINAL'}},v=vals[name]&&vals[name][l];
        if(!v)return;
        var w=el.parentElement,comments=[];for(var n=w.firstChild;n;n=n.nextSibling)if(n.nodeType===Node.COMMENT_NODE&&n.nodeValue.trim()==name)comments.push(n);
        comments.forEach(function(c){var t=c.nextSibling;while(t&&t.nodeType===Node.TEXT_NODE&&!t.nodeValue.trim())t=t.nextSibling;if(t&&t.nodeType===Node.TEXT_NODE)t.nodeValue=' '+v+' ';else c.parentNode.insertBefore(document.createTextNode(' '+v+' '),c.nextSibling);});
      });
      var level=document.getElementById('lvoName');if(level&&gt['سهل'])level.textContent=gt['سهل'][l];
    }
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
  function loadDict(cb){if(window.I18N)return cb();var s=document.createElement('script');s.src=BASE+'data/translations.js?v=20261211-fortress-i18n';s.onload=cb;s.onerror=cb;document.head.appendChild(s);}
  function set(l){l=(l==='en'||l==='fr'||l==='ar')?l:'ar';try{localStorage.setItem(KEY,l);}catch(e){}if(l!=='ar'&&!window.I18N){loadDict(function(){apply(l);});}else{apply(l);}}
  document.addEventListener('click',function(e){var b=e.target.closest('[data-lang-choice]');if(b){e.preventDefault();set(b.dataset.langChoice);}});
  window.SiteI18n={get:lang,t:text,formatDigits:digits,normalizeNumbers:normalizeTree,apply:apply,set:set,enable:function(){apply(lang());},isReady:function(){return true;}};
  document.querySelectorAll('[data-lang-choice]').forEach(function(el){el.disabled=false;});
  apply(lang());
  if(window.MutationObserver){
    new MutationObserver(function(records){var l=lang();records.forEach(function(r){if(r.type==='characterData')normalizeTextNode(r.target,l);else if(r.type==='attributes')normalizeAttributes(r.target,l);else r.addedNodes.forEach(function(n){normalizeTree(n,l);});});}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['alt','title','aria-label','content','placeholder']});
  }
})();
