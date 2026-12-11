// لعبة الدير — ٣ مستويات × ٥ أسئلة، تايمر ١٥ ثانية
(function(){
  var PER=5, TIME=15, ORDER=['easy','medium','hard'];
  var NAMES={easy:'سهل',medium:'متوسط',hard:'صعب'};
  var GT=window.GAME_TRANSLATIONS||{static:{},questions:{}};
  function L(){return window.SiteI18n?window.SiteI18n.get():'ar';}
  function T(ar){return L()==='ar'?ar:((GT.static||{})[ar]&&GT.static[ar][L()]||ar);}
  function Q(q){var d=GT.questions&&GT.questions[q.id]&&GT.questions[q.id][L()];if(!d||L()==='ar')return q;var c={};Object.keys(q).forEach(function(k){c[k]=q[k];});c.q=formatNumber(d.q);c.note=typeof d.note==='string'?formatNumber(d.note):d.note;if(d.options)c.options=d.options.map(formatNumber);return c;}
  function listenLang(){window.addEventListener('site-language-change',function(){localizeVisibleNumbers();$('scoreMax').textContent=formatNumber(PER);$('finPointsLabel').textContent=L()==='ar'?formatNumber('من '+(PER*PV)+' نقطة'):(L()==='fr'?'sur '+formatNumber(PER*PV)+' points':'out of '+formatNumber(PER*PV)+' points');if(bank){buildLevels();buildLadder();if($('s-q').classList.contains('on')){if(locked)refreshLocked();else{var remain=left;renderQ();left=remain;paintTimer();}}if($('s-res').classList.contains('on'))finishView();if($('s-final').classList.contains('on'))showFinal();$('coinNum').textContent=formatNumber(points);}});}
  var TIERS=[[5,'خبير الدير'],[4,'زائر متمكن'],[3,'زائر مهتم'],[0,'لسه في حاجات كتير تعرفها']];
  var FIN=[[15,'خبير الدير','إنت عارف الدير حتة حتة.'],
           [13,'زائر متمكن','معرفتك بالدير قوية، ناقصك تفاصيل صغيرة.'],
           [10,'زائر مهتم','أساس حلو، خد لفة على الموقع وارجع تلعب.'],
           [6,'لسه بتتعرف عليه','بداية كويسة، شوف صفحات الدير الأول.'],
           [0,'لسه في حاجات كتير تعرفها','ابدأ من الموقع وبعدها ارجع العب.']];
  var MAX=PER*ORDER.length;
  var KEY='deir.game.v1';

  var bank=null, level='easy', qs=[], i=0, score=0, left=TIME, tick=null, locked=false;
  var PV=100, points=0, coinAnim=null, runLevels={}, timedOut=false, lastAnswerOK=false, lastChosen=null, finalRight=0;
  var store=load();

  var $=function(id){return document.getElementById(id);};
  function load(){ try{ return JSON.parse(localStorage.getItem(KEY))||{best:{},unlocked:['easy']}; }catch(e){ return {best:{},unlocked:['easy']}; } }
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(store)); }catch(e){} }
  function formatNumber(value){
    var latin='0123456789', arabic='٠١٢٣٤٥٦٧٨٩';
    return String(value).replace(/[0-9٠-٩]/g,function(d){
      var n=d>='٠'&&d<='٩'?d.charCodeAt(0)-'٠'.charCodeAt(0):d.charCodeAt(0)-48;
      return L()==='ar'?arabic[n]:latin[n];
    });
  }
  function localizeVisibleNumbers(){
    var walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT),node;
    while((node=walker.nextNode())){
      if(node.parentElement&&/^(SCRIPT|STYLE)$/.test(node.parentElement.tagName))continue;
      if(/[0-9٠-٩]/.test(node.nodeValue))node.nodeValue=formatNumber(node.nodeValue);
    }
  }
  function questionCount(current,total){
    if(L()==='ar')return 'سؤال '+formatNumber(current)+' من '+formatNumber(total);
    var template=L()==='fr'?'Question {current} sur {total}':'Question {current} of {total}';
    return template.replace('{current}',formatNumber(current)).replace('{total}',formatNumber(total));
  }
  function paintCoins(v){
    $('coinNum').textContent=formatNumber(v);
    $('coinhud').classList.add('bump');
    setTimeout(function(){ $('coinhud').classList.remove('bump'); },200);
  }
  function addCoins(n){
    var from=points; points+=n;
    clearInterval(coinAnim);
    coinAnim=setInterval(function(){
      from+=Math.max(1,Math.round(n/6));
      if(from>=points){ from=points; clearInterval(coinAnim); }
      $('coinNum').textContent=formatNumber(from);
    },45);
    $('coinhud').classList.add('bump');
    setTimeout(function(){ $('coinhud').classList.remove('bump'); },220);
  }
  function flyCoin(fromEl){
    var hud=$('coinhud'); if(!hud||!fromEl) return;
    var a=fromEl.getBoundingClientRect(), b=hud.getBoundingClientRect();
    var el=document.createElement('div');
    el.className='flycoin';
    el.textContent='+'+formatNumber(PV);
    el.style.left=(a.left+a.width/2-14)+'px';
    el.style.top=(a.top+8)+'px';
    document.body.appendChild(el);
    setTimeout(function(){ el.remove(); },1000);
  }
  function levelIntro(name,sub,after){
    var ov=$('lvloverlay');
    $('lvoName').textContent=T(name);
    $('lvoSub').textContent=L()==='ar'?formatNumber(sub):T('٥ أسئلة · ١٥ ثانية للسؤال')+' · '+T('١٠٠ نقطة للسؤال');
    var box=$('lvoCoins'); box.innerHTML='';
    for(var k=0;k<14;k++){
      var c=document.createElement('i');
      c.style.setProperty('--dx',(Math.random()*260-130)+'px');
      c.style.animationDelay=(Math.random()*.45)+'s';
      c.style.left=(35+Math.random()*30)+'%';
      box.appendChild(c);
    }
    ov.hidden=false; ov.classList.remove('out');
    setTimeout(function(){
      ov.classList.add('out');
      setTimeout(function(){ ov.hidden=true; ov.classList.remove('out'); after&&after(); },330);
    },900);
  }
  function isMCQ(q){ return q.type==='mcq' && q.options && q.options.length; }
  function correctV(q){ return isMCQ(q)? Number(q.answer) : (q.answer?1:0); }
  function answerLabel(q){ return isMCQ(q)? q.options[correctV(q)] : T(q.answer?'صح':'خطأ'); }
  function answerPrefix(timeout){if(L()==='ar')return timeout?'الوقت خلص. الإجابة الصح: ':'الإجابة الصح: ';return timeout?T('الوقت خلص. الإجابة الصح:'):T('الإجابة الصح:');}
  function renderAnswers(q){
    var box=$('answers'); box.innerHTML='';
    if(isMCQ(q)){
      q.options.forEach(function(opt,idx){
        var b=document.createElement('button');
        b.className='ans opt'; b.type='button'; b.dataset.v=idx;
        b.innerHTML='<span class="ol">'+formatNumber(idx+1)+'</span><span class="ot">'+formatNumber(opt)+'</span>';
        box.appendChild(b);
      });
    } else {
      [[T('صح'),1],[T('خطأ'),0]].forEach(function(pair){
        var b=document.createElement('button');
        b.className='ans'; b.type='button'; b.dataset.v=pair[1];
        b.textContent=pair[0];
        box.appendChild(b);
      });
    }
  }
  function setAnswersDisabled(v){
    [].forEach.call($('answers').children,function(b){ b.disabled=v; });
  }
  function markAnswer(v,ok){
    [].forEach.call($('answers').children,function(b){
      var bv=Number(b.dataset.v);
      if(bv===v) b.classList.add(ok?'right':'wrong');
      if(bv===correctV(qs[i]) && bv!==v) b.classList.add('right');
    });
  }
  function show(id){ ['s-start','s-q','s-res','s-final'].forEach(function(s){ $(s).classList.toggle('on', s===id); }); }

  function buildLevels(){
    $('levels').innerHTML = ORDER.map(function(l){
      var on = store.unlocked.indexOf(l)>-1;
      var best = store.best[l];
      return '<button class="lv'+(l===level?' on':'')+'" data-l="'+l+'"'+(on?'':' disabled')+'>'+
             formatNumber(T(NAMES[l])+(best!=null?' · '+best+'/'+PER:''))+(on?'':' <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="vertical-align:-1px;fill:none;stroke:#CFDCF5;stroke-width:2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>')+'</button>';
    }).join('');
    $('levels').onclick=function(e){
      var b=e.target.closest('.lv'); if(!b||b.disabled) return;
      level=b.dataset.l; buildLevels(); buildLadder();
    };
  }
  function buildLadder(){
    var rows='';
    for(var n=PER;n>=1;n--){
      rows+='<div class="'+(n===PER?'cp':'')+'"><span>'+formatNumber(n)+'</span><span>'+formatNumber(n*100)+'</span></div>';
    }
    $('ladder').innerHTML=rows;
  }

  function pick(){
    var arr=(bank.levels[level]||[]).slice();
    for(var k=arr.length-1;k>0;k--){ var j=Math.floor(Math.random()*(k+1)); var t=arr[k];arr[k]=arr[j];arr[j]=t; }
    return arr.slice(0,PER);
  }

  function resetRun(){
    points=0; runLevels={};
    $('coinNum').textContent=formatNumber(0);
  }

  function startGame(){
    if(!bank) return;
    qs=pick(); i=0; score=0;
    $('coinNum').textContent=formatNumber(points);
    show('s-q'); renderQ();
  }

  function renderQ(){
    locked=false; timedOut=false;lastAnswerOK=false;lastChosen=null;
    var q=Q(qs[i]);
    $('qcount').textContent=formatNumber(questionCount(i+1,PER));
    $('qlvl').textContent=T(NAMES[level]);
    $('progress').style.width=Math.round((i)/PER*100)+'%';
    $('qtext').textContent=formatNumber(q.q);
    $('qnote').textContent='';
    $('next').hidden=true;
    renderAnswers(q);
    if(q.img){ $('qimg').hidden=false; $('qimgel').src=q.img; $('qimgel').srcset=q.srcset||''; $('qimgel').sizes=q.sizes||''; $('qimgel').alt=''; }
    else { $('qimg').hidden=true; $('qimgel').removeAttribute('srcset'); $('qimgel').removeAttribute('sizes'); }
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
    $('tnum').textContent=(L()==='ar'?'٠:':'0:')+formatNumber(Math.max(0,left)).padStart(2,L()==='ar'?'٠':'0');
  }

  function refreshLocked(){var q=Q(qs[i]);renderAnswers(q);setAnswersDisabled(true);[].forEach.call($('answers').children,function(b){var v=Number(b.dataset.v);if(v===correctV(q))b.classList.add('right');if(lastChosen!==null&&v===lastChosen&&!lastAnswerOK)b.classList.add('wrong');});$('qtext').textContent=formatNumber(q.q);$('qnote').textContent=formatNumber(timedOut?answerPrefix(true)+answerLabel(q)+'. '+q.note:(lastAnswerOK?T('صح.')+' ':answerPrefix(false)+answerLabel(q)+'. ')+q.note);$('next').hidden=false;$('next').textContent=T((i===PER-1)?'شوف نتيجتك':'السؤال اللي بعده');}
  function answer(v,e_btn){
    if(locked) return;
    locked=true; timedOut=false; clearInterval(tick);
    var q=Q(qs[i]), ok=(Number(v)===correctV(q));
    lastChosen=Number(v);lastAnswerOK=ok; if(ok){ score++; addCoins(PV); flyCoin(e_btn||null); }
    setAnswersDisabled(true);
    markAnswer(Number(v),ok);
    $('qnote').textContent = formatNumber((ok?T('صح.')+' ':answerPrefix(false)+answerLabel(Q(q))+'. ')+(Q(q).note||''));
    $('next').hidden=false;
    $('next').textContent = T((i===PER-1)?'شوف نتيجتك':'السؤال اللي بعده');
  }
  function timeout(){
    if(locked) return;
    locked=true; timedOut=true;
    setAnswersDisabled(true);
    var q=Q(qs[i]);
    [].forEach.call($('answers').children,function(b){
      if(Number(b.dataset.v)===correctV(q)) b.classList.add('right');
    });
    $('qnote').textContent=formatNumber(answerPrefix(true)+answerLabel(Q(q))+'. '+(Q(q).note||''));
    $('next').hidden=false;
    $('next').textContent=T((i===PER-1)?'شوف نتيجتك':'السؤال اللي بعده');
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
    runLevels[level]=score;
    if(idx===ORDER.length-1) return showFinal();
    $('scoreNum').textContent=formatNumber(score);
    $('stars').textContent = score>=4?'★★★':(score>=3?'★★☆':'★☆☆');
    $('verdict').textContent=T('تقييمك:')+' '+T(TIERS.filter(function(t){return score>=t[0];})[0][1]);
    var total=points, shown=0, tot=$('coinTotal'), tAnim=setInterval(function(){
      shown+=Math.max(10,Math.round(total/14));
      if(shown>=total){ shown=total; clearInterval(tAnim); }
      tot.textContent=formatNumber(shown);
    },55);
    if(total===0) tot.textContent=formatNumber(0);
    var harder=$('harder'), nx=ORDER[idx+1];
    if(nx && store.unlocked.indexOf(nx)>-1){ harder.hidden=false; harder.textContent=T('المستوى')+' '+T(NAMES[nx]); harder.dataset.l=nx; }
    else harder.hidden=true;
    show('s-res');
  }

  function finishView(){
    $('scoreNum').textContent=formatNumber(score); $('coinTotal').textContent=formatNumber(points);
    $('verdict').textContent=T('تقييمك:')+' '+T(TIERS.filter(function(t){return score>=t[0];})[0][1]);
    var nx=ORDER[ORDER.indexOf(level)+1],harder=$('harder');if(nx&&store.unlocked.indexOf(nx)>-1){harder.textContent=T('المستوى')+' '+T(NAMES[nx]);}
  }
  function showFinal(){
    var right=0;
    ORDER.forEach(function(l){ if(runLevels[l]!=null) right+=runLevels[l]; });
    var tier=FIN.filter(function(t){ return right>=t[0]; })[0];
    var total=points;
    finalRight=right; $('finRank').textContent=T(tier[1]);
    $('finStars').textContent = right>=13?'★★★':(right>=9?'★★☆':'★☆☆');
    $('finSub').textContent = L()==='ar' ? formatNumber(T(tier[2])+' '+T('جاوبت')+' '+right+' '+T('من')+' '+MAX+' '+T('صح.')) : (L()==='fr' ? ('Vous avez répondu correctement à '+formatNumber(right)+' questions sur '+formatNumber(MAX)+'.') : ('You answered '+formatNumber(right)+' of '+formatNumber(MAX)+' questions correctly.'));
    $('finBreak').innerHTML = ORDER.map(function(l){
      var sc=runLevels[l];
      return '<i>'+formatNumber(T(NAMES[l])+': '+(sc==null?'—':sc+'/'+PER))+'</i>';
    }).join('');
    var shown=0, el=$('finTotal'), a=setInterval(function(){
      shown+=Math.max(15,Math.round(total/16));
      if(shown>=total){ shown=total; clearInterval(a); }
      el.textContent=formatNumber(shown);
    },55);
    if(total===0) el.textContent=formatNumber(0);
    show('s-final');
  }

  // أحداث
  $('start').addEventListener('click',function(){
    resetRun();
    levelIntro(NAMES[level],'٥ أسئلة · ١٥ ثانية للسؤال · ١٠٠ نقطة للسؤال',startGame);
  });
  $('answers').addEventListener('click',function(e){
    var b=e.target.closest('.ans'); if(!b||b.disabled) return;
    answer(Number(b.dataset.v), b);
  });
  $('next').addEventListener('click',nextQ);
  $('again').addEventListener('click',function(){ resetRun(); startGame(); });
  $('finAgain').addEventListener('click',function(){
    resetRun(); level='easy'; buildLevels(); buildLadder(); show('s-start');
  });
  $('harder').addEventListener('click',function(e){
    level=e.currentTarget.dataset.l;
    levelIntro(NAMES[level],'٥ أسئلة · ١٥ ثانية للسؤال · ١٠٠ نقطة للسؤال',startGame);
  });
  addEventListener('keydown',function(e){
    if(!$('s-q').classList.contains('on')) return;
    if(/^[1-9]$/.test(e.key)) answer(Number(e.key)-1);
    if(e.key==='Enter' && !$('next').hidden) nextQ();
  });

  bank = window.QUESTIONS;
  if(!bank){ $('qtext').textContent=T('تعذّر تحميل الأسئلة.'); return; }
  $('scoreMax').textContent=formatNumber(PER);
  $('finPointsLabel').textContent=L()==='ar'?formatNumber('من '+(PER*PV)+' نقطة'):(L()==='fr'?'sur '+formatNumber(PER*PV)+' points':'out of '+formatNumber(PER*PV)+' points');
  localizeVisibleNumbers();
  buildLevels(); buildLadder(); listenLang();
})();
