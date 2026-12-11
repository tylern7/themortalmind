// Form endpoints: preview has none. Set these at handover (see README).
var ENDPOINTS={debrief:"",ebook:"",newsletter:""};
(function(){
  var b=document.querySelector('.burger'),m=document.getElementById('menu');
  b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o);b.innerHTML=o?'&#10005;':'&#9776;';document.body.style.overflow=o?'hidden':''});
  m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){m.classList.remove('open');b.setAttribute('aria-expanded','false');b.innerHTML='&#9776;';document.body.style.overflow=''})});
  var labels=['Never','Rarely','Sometimes','Often','Always'];
  var wrap=document.getElementById('pillars-q');
  DEBRIEF.forEach(function(p,pi){
    var d=document.createElement('details');d.className='acc';
    var h='<summary>'+(pi+1)+'. '+p.name+' <span class="meta" id="sc'+pi+'">0 / 35</span></summary><div class="acc-body"><p style="color:#5c5c61">'+p.intro+'</p><h3>'+p.sub+'</h3>';
    p.qs.forEach(function(q,qi){
      var n='p'+(pi+1)+'q'+(qi+1);
      h+='<div class="q"><p id="'+n+'l">'+(qi+1)+'. '+q+'</p><fieldset class="scale" aria-labelledby="'+n+'l">';
      for(var v=1;v<=5;v++)h+='<label><input type="radio" name="'+n+'" value="'+v+'" data-p="'+pi+'"><span>'+v+'<small>'+labels[v-1]+'</small></span></label>';
      h+='</fieldset></div>';
    });
    h+='<div class="reflect">Reflect: '+p.reflect+'</div></div>';
    d.innerHTML=h;wrap.appendChild(d);
  });
  var form=document.getElementById('debrief-form');
  function scores(){var s=DEBRIEF.map(function(){return 0}),n=0;form.querySelectorAll('input[type=radio]:checked').forEach(function(r){s[+r.dataset.p]+=+r.value;n++});return{s:s,n:n}}
  form.addEventListener('change',function(){var r=scores();r.s.forEach(function(v,i){document.getElementById('sc'+i).textContent=v+' / 35'});document.getElementById('progress').textContent=r.n+' of 35 answered'});
  form.addEventListener('submit',function(e){
    e.preventDefault();var r=scores(),msg=document.getElementById('debrief-msg'),email=form.querySelector('[name=email]');
    if(r.n<35){msg.textContent='Complete all 35 questions to see your lowest pillar and reflection. ('+r.n+' of 35 answered)';return}
    if(!email.checkValidity()||!email.value){msg.textContent='Please enter your email so we can send your results.';email.focus();return}
    msg.textContent='';var low=0;r.s.forEach(function(v,i){if(v<r.s[low])low=i});
    var h='<p class="eyebrow">Your Debrief Results</p><h3>Your starting point: '+DEBRIEF[low].name+'</h3><p style="color:#a1a1a6">Based on your answers, this pillar may be a useful place to begin. Choose one small action you can practise over the next seven days.</p>';
    r.s.forEach(function(v,i){h+='<div class="bar"><span>'+DEBRIEF[i].name+'</span><i><b style="width:'+(v/35*100)+'%"></b></i><span>'+v+' / 35</span></div>'});
    h+='<p style="margin-top:18px"><em>'+DEBRIEF[low].reflect+'</em></p><div class="btns"><a class="btn btn-primary" href="#tiny">Start My Seven-Day Promise</a><a class="btn btn-ghost" href="#buy">Buy the Book</a></div>';
    var res=document.getElementById('results');res.innerHTML=h;res.classList.add('show');
    if(ENDPOINTS.debrief){var fd=new FormData(form);fd.append('lowest_pillar',DEBRIEF[low].name);r.s.forEach(function(v,i){fd.append('score_'+(i+1),v)});fetch(ENDPOINTS.debrief,{method:'POST',body:fd,headers:{Accept:'application/json'}}).catch(function(){})}
  });
  document.querySelectorAll('.js-form').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var out=f.querySelector('.form-msg'),bad=[].slice.call(f.querySelectorAll('[required]')).filter(function(i){return !i.value||!i.checkValidity()});
    if(bad.length){out.textContent='Please fill in the required fields.';bad[0].focus();return}
    var ep=ENDPOINTS[f.dataset.form];
    if(!ep){out.textContent='Preview only: this form will be connected at launch.';return}
    fetch(ep,{method:'POST',body:new FormData(f),headers:{Accept:'application/json'}}).then(function(){out.textContent='Thank you! Check your inbox.';f.reset()}).catch(function(){out.textContent='Something went wrong. Please try again.'})})});
})();
