(function(){
  var links=[].slice.call(document.querySelectorAll('[data-plan-gallery-open]'));
  var viewer=document.getElementById('plans-viewer');
  if(!links.length||!viewer)return;
  var image=viewer.querySelector('img'),close=viewer.querySelector('.plans-viewer-close'),previous=null;
  function open(e){
    e.preventDefault();previous=document.activeElement;
    var source=e.currentTarget.querySelector('img');
    image.src=e.currentTarget.href;
    var raw=source.getAttribute('data-i18n-alt-ar')||source.alt;image.setAttribute('data-i18n-alt-ar',raw);
    image.alt=window.SiteI18n?window.SiteI18n.t(raw):raw;
    viewer.classList.add('on');viewer.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';close.focus();
  }
  function dismiss(){viewer.classList.remove('on');viewer.setAttribute('aria-hidden','true');document.body.style.overflow='';image.removeAttribute('src');if(previous)previous.focus();}
  links.forEach(function(link){link.addEventListener('click',open);});
  close.addEventListener('click',dismiss);viewer.addEventListener('click',function(e){if(e.target===viewer)dismiss();});
  document.addEventListener('keydown',function(e){if(viewer.classList.contains('on')&&e.key==='Escape')dismiss();});
  window.addEventListener('site-language-change',function(){if(viewer.classList.contains('on')){var key=image.getAttribute('data-i18n-alt-ar')||image.alt;image.alt=window.SiteI18n?window.SiteI18n.t(key):key;}});
})();
