// كتالوج الصور: أربعة أقسام + عرض مكبر
(function(){
  var items=window.CATALOGUE||[], cats=window.CATEGORIES||[];
  var gal=document.getElementById('gal'), chipsEl=document.getElementById('chips');
  if(!gal) return;
  chipsEl.innerHTML=cats.map(function(c,i){
    return '<button type="button" data-cat="'+c.id+'"'+(i===0?' class="on"':'')+'>'+c.label+'</button>';
  }).join('');
  gal.innerHTML=cats.map(function(c){
    var list=items.filter(function(it){return it.category===c.id;});
    return '<section class="gallery-section" id="section-'+c.id+'" aria-labelledby="heading-'+c.id+'">'+
      '<h2 id="heading-'+c.id+'">'+c.label+' <span class="section-count">('+list.length+')</span></h2>'+
      '<div class="gal-grid">'+list.map(function(it){
        return '<button class="gitem" type="button" data-i="'+items.indexOf(it)+'">'+
          '<div class="ph"><img src="'+it.src+'"'+(it.srcset?' srcset="'+it.srcset+'"':'')+(it.sizes?' sizes="'+it.sizes+'"':'')+' alt="'+it.alt+'" loading="lazy" decoding="async" width="'+it.w+'" height="'+it.h+'"></div>'+
          '<span class="cap">'+it.caption+'</span></button>';
      }).join('')+'</div></section>';
  }).join('');
  chipsEl.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    [].forEach.call(chipsEl.children,function(x){x.classList.toggle('on',x===b);});
    document.getElementById('section-'+b.dataset.cat).scrollIntoView({behavior:'smooth',block:'start'});
  });
  gal.addEventListener('click',function(e){
    var b=e.target.closest('.gitem'); if(!b) return;
    openLb(+b.dataset.i);
  });
  var lb=document.getElementById('lb'), lbImg=document.getElementById('lbImg'),
      lbCap=document.getElementById('lbCap'), lbCount=document.getElementById('lbCount'),
      idx=0,lastFocus=null;
  function openLb(i){idx=i;lastFocus=document.activeElement;paint();lb.classList.add('on');document.body.style.overflow='hidden';document.getElementById('lbX').focus();}
  function closeLb(){lb.classList.remove('on');document.body.style.overflow='';if(lastFocus)lastFocus.focus();}
  function paint(){var it=items[idx];if(!it)return;lbImg.src=it.src;lbImg.alt=it.alt;lbCap.textContent=it.caption+' — '+(cats.filter(function(c){return c.id===it.category;})[0]||{}).label;lbCount.textContent=(idx+1)+' / '+items.length;}
  function step(d){idx=(idx+d+items.length)%items.length;paint();}
  document.getElementById('lbX').addEventListener('click',closeLb);
  document.getElementById('lbPrev').addEventListener('click',function(){step(-1);});
  document.getElementById('lbNext').addEventListener('click',function(){step(1);});
  lb.addEventListener('click',function(e){if(e.target===lb)closeLb();});
  addEventListener('keydown',function(e){if(!lb.classList.contains('on'))return;if(e.key==='Escape')closeLb();if(e.key==='ArrowLeft')step(1);if(e.key==='ArrowRight')step(-1);});
})();
