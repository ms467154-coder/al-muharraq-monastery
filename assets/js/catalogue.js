(function(){
 var items=window.CATALOGUE||[], cats=window.CATEGORIES||[], T=window.CATALOGUE_TRANSLATIONS||{};
 var lang=window.SiteI18n?window.SiteI18n.get():'ar';
 function i18nReady(){return !!(window.SiteI18n&&window.SiteI18n.isReady());}
 function label(ar){var c=T.categories&&T.categories[ar];return lang==='ar'||!i18nReady()?ar:(c&&c[lang]||ar);}
 function itemText(it,key){var v=T.items&&T.items[it.id]&&T.items[it.id][key];return lang==='ar'||!i18nReady()?it[key]:(v&&v[lang]||it[key]);}
 function attr(s){return String(s).replace(/&/g,'&amp;').replace(/\"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
 var gal=document.getElementById('gal'), chipsEl=document.getElementById('chips');
 if(!gal) return;
 function render(){
  lang=window.SiteI18n?window.SiteI18n.get():'ar';
  var direction=lang==='ar'?'rtl':'ltr';document.documentElement.lang=lang;document.documentElement.dir=direction;document.documentElement.classList.toggle('i18n-ltr',lang!=='ar');document.querySelectorAll('.gallery-section').forEach(function(section){section.dir=direction;});
  chipsEl.innerHTML=cats.map(function(c,i){return '<button type="button" data-cat="'+c.id+'" data-i18n-ar="'+attr(c.label)+'"'+(i===0?' class="on"':'')+'>'+label(c.label)+'</button>';}).join('');
  gal.innerHTML=cats.map(function(c){
    var list=items.filter(function(it){return it.category===c.id;});
    return '<section class="gallery-section" id="section-'+c.id+'" aria-labelledby="heading-'+c.id+'"><h2 id="heading-'+c.id+'"><span data-i18n-ar="'+attr(c.label)+'">'+label(c.label)+'</span> <span class="section-count">('+list.length+')</span></h2><div class="gal-grid">'+list.map(function(it){
      return '<button class="gitem" type="button" data-i="'+items.indexOf(it)+'"><div class="ph"><img src="'+it.src+'"'+(it.srcset?' srcset="'+it.srcset+'"':'')+(it.sizes?' sizes="'+it.sizes+'"':'')+' alt="'+attr(itemText(it,'alt'))+'" data-i18n-alt-ar="'+attr(it.alt)+'" loading="lazy" decoding="async" width="'+it.w+'" height="'+it.h+'"></div><span class="cap" data-i18n-ar="'+attr(it.caption)+'">'+itemText(it,'caption')+'</span></button>';
    }).join('')+'</div></section>';}).join('');
 }
 render();
 window.addEventListener('site-language-change',function(e){lang=e.detail.lang;render();});
 chipsEl.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;[].forEach.call(chipsEl.children,function(x){x.classList.toggle('on',x===b);});document.getElementById('section-'+b.dataset.cat).scrollIntoView({behavior:'smooth',block:'start'});});
 gal.addEventListener('click',function(e){var b=e.target.closest('.gitem');if(!b)return;openLb(+b.dataset.i);});
 var lb=document.getElementById('lb'),lbImg=document.getElementById('lbImg'),lbCap=document.getElementById('lbCap'),lbCount=document.getElementById('lbCount'),idx=0,lastFocus=null;
 function openLb(i){idx=i;lastFocus=document.activeElement;paint();lb.classList.add('on');document.body.style.overflow='hidden';document.getElementById('lbX').focus();}
 function closeLb(){lb.classList.remove('on');document.body.style.overflow='';if(lastFocus)lastFocus.focus();}
 function paint(){var it=items[idx];if(!it)return;lbImg.src=it.src;lbImg.alt=itemText(it,'alt');lbImg.setAttribute('data-i18n-alt-ar',it.alt);lbCap.textContent=itemText(it,'caption')+' — '+label((cats.filter(function(c){return c.id===it.category;})[0]||{}).label||'');lbCount.textContent=(idx+1)+' / '+items.length;}
 function step(d){idx=(idx+d+items.length)%items.length;paint();}
 document.getElementById('lbX').addEventListener('click',closeLb);document.getElementById('lbPrev').addEventListener('click',function(){step(-1);});document.getElementById('lbNext').addEventListener('click',function(){step(1);});
 lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')step(1);if(e.key==='ArrowRight')step(-1);});
})();
