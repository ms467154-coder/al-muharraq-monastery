// كتالوج الصور: فلاتر + ترقيم + lightbox
(function(){
  var PER=12, items=[], cats=[], cat='all', page=1;
  var gal=document.getElementById('gal'), chipsEl=document.getElementById('chips'),
      pager=document.getElementById('pager'), empty=document.getElementById('empty');
  if(!gal) return;

  items = window.CATALOGUE || [];
  cats  = window.CATEGORIES || [{id:'all',label:'الكل'}];
  buildChips(); render();

  function buildChips(){
    chipsEl.innerHTML=cats.map(function(c){
      return '<button type="button" data-cat="'+c.id+'"'+(c.id==='all'?' class="on"':'')+'>'+c.label+'</button>';
    }).join('');
    chipsEl.addEventListener('click',function(e){
      var b=e.target.closest('button'); if(!b) return;
      cat=b.dataset.cat; page=1;
      [].forEach.call(chipsEl.children,function(x){x.classList.toggle('on',x===b);});
      render();
    });
  }

  function label(id){ var c=cats.filter(function(x){return x.id===id;})[0]; return c?c.label:''; }

  function filtered(){ return cat==='all'?items:items.filter(function(i){return i.category===cat;}); }

  function render(){
    var list=filtered(), pages=Math.max(1,Math.ceil(list.length/PER));
    if(page>pages) page=pages;
    var slice=list.slice((page-1)*PER, page*PER);
    empty.hidden = list.length>0;
    gal.innerHTML = slice.map(function(it,i){
      return '<button class="gitem" type="button" data-i="'+items.indexOf(it)+'">'+
        '<div class="ph"><img src="'+it.thumb+'" alt="'+it.alt+'" loading="lazy"></div>'+
        '<div class="cap"><span>'+it.caption+'</span><span>'+label(it.category)+'</span></div></button>';
    }).join('');
    pager.innerHTML = pages>1 ? Array.apply(null,{length:pages}).map(function(_,i){
      var n=i+1; return '<button type="button" data-p="'+n+'"'+(n===page?' class="on"':'')+'>'+n+'</button>';
    }).join('') : '';
  }

  gal.addEventListener('click',function(e){
    var b=e.target.closest('.gitem'); if(!b) return;
    openLb(+b.dataset.i);
  });
  pager.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    page=+b.dataset.p; render(); scrollTo({top:0,behavior:'smooth'});
  });
  document.getElementById('showall').addEventListener('click',function(){
    cat='all'; page=1;
    [].forEach.call(chipsEl.children,function(x){x.classList.toggle('on',x.dataset.cat==='all');});
    render();
  });

  // ---- lightbox ----
  var lb=document.getElementById('lb'), lbImg=document.getElementById('lbImg'),
      lbCap=document.getElementById('lbCap'), lbCount=document.getElementById('lbCount'),
      idx=0, lastFocus=null;

  function openLb(i){ idx=i; lastFocus=document.activeElement; paint(); lb.classList.add('on'); document.body.style.overflow='hidden'; document.getElementById('lbX').focus(); }
  function closeLb(){ lb.classList.remove('on'); document.body.style.overflow=''; if(lastFocus) lastFocus.focus(); }
  function paint(){
    var it=items[idx]; if(!it) return;
    lbImg.src=it.src; lbImg.alt=it.alt;
    lbCap.textContent=it.caption+' — '+label(it.category);
    lbCount.textContent=(idx+1)+' / '+items.length;
  }
  function step(d){ idx=(idx+d+items.length)%items.length; paint(); }

  document.getElementById('lbX').addEventListener('click',closeLb);
  document.getElementById('lbPrev').addEventListener('click',function(){step(-1);});
  document.getElementById('lbNext').addEventListener('click',function(){step(1);});
  lb.addEventListener('click',function(e){ if(e.target===lb) closeLb(); });
  addEventListener('keydown',function(e){
    if(!lb.classList.contains('on')) return;
    if(e.key==='Escape') closeLb();
    if(e.key==='ArrowLeft') step(1);
    if(e.key==='ArrowRight') step(-1);
  });
})();
