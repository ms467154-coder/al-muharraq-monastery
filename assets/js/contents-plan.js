(function(){
  var link=document.querySelector('[data-plan-lightbox]'), overlay=document.getElementById('plan-lightbox');
  if(!link||!overlay)return;
  var source=link.querySelector('img'), enlarged=overlay.querySelector('img'), close=overlay.querySelector('.plan-lightbox-close'), previous=null;
  function translatedAlt(){
    var raw=source.getAttribute('data-i18n-alt-ar')||source.alt;
    return window.SiteI18n?window.SiteI18n.t(raw):raw;
  }
  function open(e){
    e.preventDefault();previous=document.activeElement;
    enlarged.src=link.href;enlarged.alt=translatedAlt();
    overlay.classList.add('on');overlay.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';close.focus();
  }
  function dismiss(){
    overlay.classList.remove('on');overlay.setAttribute('aria-hidden','true');document.body.style.overflow='';enlarged.removeAttribute('src');
    if(previous)previous.focus();
  }
  link.addEventListener('click',open);
  close.addEventListener('click',dismiss);
  overlay.addEventListener('click',function(e){if(e.target===overlay)dismiss();});
  document.addEventListener('keydown',function(e){if(overlay.classList.contains('on')&&e.key==='Escape')dismiss();});
  window.addEventListener('site-language-change',function(){if(overlay.classList.contains('on'))enlarged.alt=translatedAlt();});
})();
