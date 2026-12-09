(function(){
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var sel = '.sechead, .heroimg, .duo, .rows, .cards, .modern, .cta, .article > *, .hours-card, .notice, .haykal-row, .fig-duo, .loc-split, .map-fig, .tl .item, .pagehead';
  var nodes = Array.prototype.slice.call(document.querySelectorAll(sel));
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(e){
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {rootMargin:'0px 0px -8% 0px', threshold:0.06});
  nodes.forEach(function(n,i){
    if (n.getBoundingClientRect().top < window.innerHeight * 0.92) return;
    n.classList.add('rv');
    if (i % 3 === 1) n.classList.add('d1');
    if (i % 3 === 2) n.classList.add('d2');
    io.observe(n);
  });
})();
