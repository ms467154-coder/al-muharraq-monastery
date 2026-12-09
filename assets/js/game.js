// لعبة الدير — ٣ مستويات × ٥ أسئلة، تايمر ١٥ ثانية
(function(){
  var PER=5, TIME=15, ORDER=['easy','medium','hard'];
  var NAMES={easy:'سهل',medium:'متوسط',hard:'صعب'};
  var TIERS=[[5,'خبير الدير'],[4,'زائر متمكن'],[3,'زائر مهتم'],[0,'لسه في حاجات كتير تعرفها']];
  var KEY='deir.game.v1';

  var bank=null, level='easy', qs=[], i=0, score=0, left=TIME, tick=null, locked=false;
  var store=load();

  var $=function(id){return document.getElementById(id);};
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY))||{best:{},unlocked:['easy']}; }catch(e){ return {best:{},unlocked:['easy']}; } }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(store)); }catch(e){} }
  function ar(n){ return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d];}); }
  function show(id){ ['s-start','s-q','s-res'].forEach(function(s){ $(s).classList.toggle('on', s===id); }); }

  function buildLevels(){
    $('levels').innerHTML = ORDER.map(function(l){
      var on = store.unlocked.indexOf(l)>-1;
      var best = store.best[l];
      return '<button class="lv'+(l===level?' on':'')+'" data-l="'+l+'"'+(on?'':' disabled')+'>'+
             NAMES[l]+(best!=null?' · '+ar(best)+'/٥':'')+(on?'':' <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;fill:none;stroke:#CFDCF5;stroke-width:2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>')+'</button>';
    }).join('');
    $('levels').addEventListener('click',function(e){
      var b=e.target.closest('.lv'); if(!b||b.disabled) return;
      level=b.dataset.l; buildLevels(); buildLadder();
    });
  }
  function buildLadder(){
    var rows='';
    for(var n=PER;n>=1;n--){
      rows+='<div class="'+(n===PER?'cp':'')+'"><span>'+ar(n)+'</span><span>'+ar(n*100)+'</span></div>';
    }
    $('ladder').innerHTML=rows;
  }

  function pick(){
    var arr=(bank.levels[level]||[]).slice();
    for(var k=arr.length-1;k>0;k--){ var j=Math.floor(Math.random()*(k+1)); var t=arr[k];arr[k]=arr[j];arr[j]=t; }
    return arr.slice(0,PER);
  }

  function startGame(){
    if(!bank) return;
    qs=pick(); i=0; score=0; show('s-q'); renderQ();
  }

  function renderQ(){
    locked=false;
    var q=qs[i];
    $('qcount').textContent='سؤال '+ar(i+1)+' من '+ar(PER);
    $('qlvl').textContent=NAMES[level];
    $('progress').style.width=Math.round((i)/PER*100)+'%';
    $('qtext').textContent=q.q;
    $('qnote').textContent='';
    $('next').hidden=true;
    $('ansTrue').disabled=false; $('ansFalse').disabled=false;
    $('ansTrue').className='ans'; $('ansFalse').className='ans';
    if(q.img){ $('qimg').hidden=false; $('qimgel').src=q.img; $('qimgel').alt=''; }
    else { $('qimg').hidden=true; }
    startTimer();
  }

  function startTimer(){
    clearInterval(tick); left=TIME; paintTimer();
    tick=setInterval(function(){
      left--; paintTimer();
      if(left<=0){ clearInterval(tick); timeout(); }
    },1000);
  }
  function paintTimer(){
    var pct=Math.max(0,left/TIME*100), t=$('timer');
    t.style.background='conic-gradient(from 0deg,#FFE9A8 0 '+pct+'%,rgba(255,255,255,.07) '+pct+'% 100%)';
    t.classList.toggle('low', left<=5);
    $('tnum').textContent='٠:'+ar(Math.max(0,left)).padStart(2,'٠');
  }

  function answer(v){
    if(locked) return;
    locked=true; clearInterval(tick);
    var q=qs[i], ok=(v===q.answer);
    if(ok) score++;
    $('ansTrue').disabled=true; $('ansFalse').disabled=true;
    $(ok?(v?'ansTrue':'ansFalse'):(v?'ansFalse':'ansTrue')).classList.add(ok?'right':'wrong');
    if(!ok) $(v?'ansTrue':'ansFalse').classList.add('wrong');
    else $(v?'ansFalse':'ansTrue').classList.add('right');
    $('qnote').textContent = (ok?'صح. ':'الإجابة الصح: '+(q.answer?'صح':'خطأ')+'. ')+(q.note||'');
    $('next').hidden=false;
    $('next').textContent = (i===PER-1)?'شوف نتيجتك':'السؤال اللي بعده';
  }
  function timeout(){
    if(locked) return;
    locked=true;
    $('ansTrue').disabled=true; $('ansFalse').disabled=true;
    var q=qs[i];
    $(q.answer?'ansTrue':'ansFalse').classList.add('right');
    $('qnote').textContent='الوقت خلص. الإجابة الصح: '+(q.answer?'صح':'خطأ')+'. '+(q.note||'');
    $('next').hidden=false;
    $('next').textContent=(i===PER-1)?'شوف نتيجتك':'السؤال اللي بعده';
  }

  function nextQ(){
    i++;
    if(i>=PER) return finish();
    renderQ();
  }

  function finish(){
    var best=store.best[level];
    if(best==null||score>best) store.best[level]=score;
    var idx=ORDER.indexOf(level);
    if(score>=4 && idx<ORDER.length-1 && store.unlocked.indexOf(ORDER[idx+1])<0) store.unlocked.push(ORDER[idx+1]);
    save();
    $('scoreNum').textContent=ar(score);
    $('stars').textContent = score>=4?'★★★':(score>=3?'★★☆':'★☆☆');
    $('verdict').textContent='تقييمك: '+TIERS.filter(function(t){return score>=t[0];})[0][1];
    var harder=$('harder'), nx=ORDER[idx+1];
    if(nx && store.unlocked.indexOf(nx)>-1){ harder.hidden=false; harder.textContent='المستوى '+NAMES[nx]; harder.dataset.l=nx; }
    else harder.hidden=true;
    show('s-res');
  }

  // أحداث
  $('start').addEventListener('click',startGame);
  $('ansTrue').addEventListener('click',function(){answer(true);});
  $('ansFalse').addEventListener('click',function(){answer(false);});
  $('next').addEventListener('click',nextQ);
  $('again').addEventListener('click',startGame);
  $('harder').addEventListener('click',function(e){ level=e.currentTarget.dataset.l; startGame(); });
  addEventListener('keydown',function(e){
    if(!$('s-q').classList.contains('on')) return;
    if(e.key==='1') answer(true);
    if(e.key==='2') answer(false);
    if(e.key==='Enter' && !$('next').hidden) nextQ();
  });

  bank = window.QUESTIONS;
  if(!bank){ $('qtext').textContent='تعذّر تحميل الأسئلة.'; return; }
  buildLevels(); buildLadder();
})();
