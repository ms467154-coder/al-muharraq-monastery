// الهيدر: ظل عند التمرير + قائمة الموبايل
(function(){
  var bar=document.getElementById('topbar'), burger=document.getElementById('burger');
  if(bar){ addEventListener('scroll',function(){ bar.classList.toggle('scrolled', scrollY>10); },{passive:true}); }
  if(burger&&bar){
    burger.addEventListener('click',function(){
      var open=bar.classList.toggle('open');
      burger.setAttribute('aria-expanded', open?'true':'false');
    });
    bar.addEventListener('click',function(e){
      if(e.target.closest('a')&&bar.classList.contains('open')){
        bar.classList.remove('open'); burger.setAttribute('aria-expanded','false');
      }
    });
  }
})();
