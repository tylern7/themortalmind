/* The Mortal Mind: site scripts. No external libraries, no trackers.

   FORM ENDPOINTS (set these when the email platform is chosen; see README "To connect").
   Each form sends a POST with form fields (FormData). While a value is "", the form shows
   a "preview only" message and sends nothing. Every form also carries a hidden form_name field.
     sample     free three-chapter sample   (form_name = free-chapters)
     newsletter Weekly Whispers, Wednesdays (form_name = weekly-whispers)
     debrief    Debrief + Seven-Day Promise (form_name = debrief; includes promise_id and promise_text)
     bootcamp   Boot Camp waitlist          (form_name = boot-camp-waitlist) */
var ENDPOINTS={sample:"",newsletter:"",debrief:"",bootcamp:""};

(function(){
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- nav ---------- */
  var b=document.querySelector('.burger'),m=document.getElementById('menu');
  if(b&&m){
    var close=function(){m.classList.remove('open');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Open menu');b.innerHTML='&#9776;';document.body.style.overflow=''};
    b.addEventListener('click',function(){var o=m.classList.toggle('open');b.setAttribute('aria-expanded',o);b.setAttribute('aria-label',o?'Close menu':'Open menu');b.innerHTML=o?'&#10005;':'&#9776;';document.body.style.overflow=o?'hidden':''});
    m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',close)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape')close()});
  }

  /* ---------- helper: send a form ---------- */
  function send(endpoint,fd,onOk,onFail){
    fetch(endpoint,{method:'POST',body:fd,headers:{Accept:'application/json'}}).then(function(r){if(!r.ok)throw new Error('bad');onOk()}).catch(onFail);
  }
  var NOT_CONNECTED='Preview only: this form is not connected yet, so nothing was sent.';

  /* ---------- simple forms (sample, Weekly Whispers, Boot Camp waitlist) ---------- */
  document.querySelectorAll('.js-form').forEach(function(f){
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var out=f.querySelector('.form-msg'),
          bad=[].slice.call(f.querySelectorAll('[required]')).filter(function(i){return !i.value.trim()||!i.checkValidity()});
      if(bad.length){out.textContent='Please fill in the required fields.';bad[0].focus();return}
      var hp=f.querySelector('[name=website]');if(hp&&hp.value){return}
      var ep=ENDPOINTS[f.dataset.form];
      if(!ep){out.textContent=NOT_CONNECTED;return}
      out.textContent='Sending...';
      send(ep,new FormData(f),function(){out.textContent=f.dataset.success||'Thank you!';f.reset()},function(){out.textContent='Something went wrong. Please try again.'});
    });
  });

  /* ---------- Debrief -> Seven-Day Promise ---------- */
  var form=document.getElementById('debrief-form');
  if(form&&window.DEBRIEF){
    var labels=['Never','Rarely','Sometimes','Often','Always'];
    var wrap=document.getElementById('pillars-q');
    DEBRIEF.forEach(function(p,pi){
      var d=document.createElement('details');d.className='acc';
      var h='<summary>'+(pi+1)+'. '+p.name+' <span class="meta" id="sc'+pi+'">0 / 35</span></summary><div class="acc-body"><p style="color:#4b5d63">'+p.intro+'</p><h3>'+p.sub+'</h3>';
      p.qs.forEach(function(q,qi){
        var n='p'+(pi+1)+'q'+(qi+1);
        h+='<div class="q"><p id="'+n+'l">'+(qi+1)+'. '+q+'</p><fieldset class="scale" aria-labelledby="'+n+'l">';
        for(var v=1;v<=5;v++)h+='<label><input type="radio" name="'+n+'" value="'+v+'" data-p="'+pi+'"><span>'+v+'<small>'+labels[v-1]+'</small></span></label>';
        h+='</fieldset></div>';
      });
      h+='<div class="reflect">Reflect: '+p.reflect+'</div></div>';
      d.innerHTML=h;wrap.appendChild(d);
    });
    var res=document.getElementById('results'),msg=document.getElementById('debrief-msg');
    var state={low:null,scores:null};
    function scores(){var s=DEBRIEF.map(function(){return 0}),n=0;form.querySelectorAll('input[type=radio][data-p]:checked').forEach(function(r){s[+r.dataset.p]+=+r.value;n++});return{s:s,n:n}}
    form.addEventListener('change',function(e){
      if(e.target.getAttribute('data-p')===null)return;
      var r=scores();r.s.forEach(function(v,i){document.getElementById('sc'+i).textContent=v+' / 35'});document.getElementById('progress').textContent=r.n+' of 35 answered';
    });
    function firstUnanswered(){
      for(var pi=0;pi<5;pi++)for(var qi=1;qi<=7;qi++){var n='p'+(pi+1)+'q'+qi;if(!form.querySelector('input[name='+n+']:checked'))return {n:n,pi:pi}}
      return null;
    }
    document.getElementById('see-results').addEventListener('click',function(){
      var r=scores(),first=form.querySelector('[name=first_name]'),email=form.querySelector('[name=email]');
      var miss=firstUnanswered();
      if(miss){
        var det=wrap.children[miss.pi];det.open=true;
        msg.textContent='Please answer all 35 questions to see your starting point. ('+r.n+' of 35 answered)';
        var el=document.getElementById(miss.n+'l');if(el)el.scrollIntoView({block:'center',behavior:reduce?'auto':'smooth'});
        return;
      }
      if(!first.value.trim()){msg.textContent='Please enter your first name.';first.focus();return}
      if(!email.value||!email.checkValidity()){msg.textContent='Please enter a valid email so your Seven-Day Promise can reach you.';email.focus();return}
      msg.textContent='';
      var low=0;r.s.forEach(function(v,i){if(v<r.s[low])low=i});
      state.low=low;state.scores=r.s;
      var R=RESULTS[low];
      var h='<div class="leafbar"></div><div class="pad"><p class="eyebrow">Your Debrief results</p>'+
        '<h3 style="font-size:28px">Thank you, '+esc(first.value.trim())+'. Here is where to start.</h3>';
      h+='<div class="start-here"><b>Start here</b><h3>'+DEBRIEF[low].name+'</h3><p style="margin:0">Your lowest score, '+r.s[low]+' / 35. Based on your answers, this pillar may be a useful place to begin.</p></div>';
      h+='<div role="list" aria-label="Your scores">';
      r.s.forEach(function(v,i){h+='<div class="bar'+(i===low?' low':'')+'" role="listitem"><span>'+DEBRIEF[i].name+(i===low?' (start here)':'')+'</span><i><b style="width:'+(v/35*100)+'%"></b></i><span>'+v+' / 35</span></div>'});
      h+='</div><p style="margin-top:20px"><strong>Reflection.</strong> '+R.reflection+'</p>';
      h+='<fieldset class="promise-set"><legend>Choose your Seven-Day Promise</legend><p class="promise-q">'+R.prompt+' Pick one promise to try for the next seven days.</p>';
      R.promises.forEach(function(p,i){
        h+='<label class="promise-opt"><input type="radio" name="promise" value="'+p.id+'"'+(i===0?'':'')+'><span class="po"><strong>'+p.title+'</strong><span class="t">'+p.text+'</span></span></label>';
      });
      h+='</fieldset><div class="check"><input type="checkbox" id="promise-reminders" name="promise_reminders"><label for="promise-reminders">Email me reminders during my seven days, matched to the promise I chose.</label></div>';
      h+='<div class="btns" style="margin-top:20px"><button class="btn btn-primary" type="submit">Start My Seven-Day Promise</button><a class="btn btn-ghost" href="#buy">Buy the Book</a></div><p class="form-msg" id="promise-msg" role="status"></p></div>';
      res.innerHTML=h;res.classList.add('show');
      res.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});
    });
    function esc(s){return s.replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
    form.addEventListener('submit',function(e){
      e.preventDefault();
      if(state.low===null){document.getElementById('see-results').click();return}
      var pm=document.getElementById('promise-msg'),choice=form.querySelector('input[name=promise]:checked');
      if(!choice){pm.textContent='Please pick one promise to try.';return}
      var R=RESULTS[state.low],p=R.promises.filter(function(x){return x.id===choice.value})[0];
      var fd=new FormData();
      fd.append('form_name','debrief');
      fd.append('first_name',form.querySelector('[name=first_name]').value.trim());
      fd.append('email',form.querySelector('[name=email]').value.trim());
      form.querySelectorAll('input[type=radio][data-p]:checked').forEach(function(r){fd.append(r.name,r.value)});
      state.scores.forEach(function(v,i){fd.append('score_'+(i+1),v)});
      fd.append('lowest_pillar',DEBRIEF[state.low].name);
      fd.append('lowest_pillar_number',state.low+1);
      fd.append('promise_pillar',DEBRIEF[state.low].name);
      fd.append('promise_id',p.id);
      fd.append('promise_title',p.title);
      fd.append('promise_text',p.title+'. '+p.text);
      fd.append('promise_reminders',document.getElementById('promise-reminders').checked?'yes':'no');
      var done=function(){pm.innerHTML='Your promise: <strong>'+p.title+'</strong>. '+p.text+'<br>'+(document.getElementById('promise-reminders').checked?'We will send your reminders by email.':'You can begin today.')};
      if(!ENDPOINTS.debrief){pm.textContent=NOT_CONNECTED;return}
      pm.textContent='Sending...';
      send(ENDPOINTS.debrief,fd,done,function(){pm.textContent='Something went wrong. Please try again.'});
    });
  }

  /* ---------- Tiny Experience cover rotator ---------- */
  var rot=document.getElementById('cover-rotator');
  if(rot){
    var slides=[].slice.call(rot.querySelectorAll('.rot-stage img')),i=0,timer=null,playing=!reduce;
    var cap=rot.querySelector('.rot-caption'),pbtn=rot.querySelector('[data-rot=pause]');
    function show(n){
      i=(n+slides.length)%slides.length;
      slides.forEach(function(s,k){s.classList.toggle('is-on',k===i);s.setAttribute('aria-hidden',k===i?'false':'true')});
      cap.textContent=(i+1)+' of '+slides.length+': '+slides[i].dataset.title;
    }
    function start(){stop();timer=setInterval(function(){show(i+1)},4500)}
    function stop(){if(timer){clearInterval(timer);timer=null}}
    function setPlaying(v){playing=v;pbtn.textContent=v?'Pause':'Play';pbtn.setAttribute('aria-label',v?'Pause cover rotation':'Play cover rotation');if(v)start();else stop()}
    rot.querySelector('[data-rot=prev]').addEventListener('click',function(){show(i-1)});
    rot.querySelector('[data-rot=next]').addEventListener('click',function(){show(i+1)});
    pbtn.addEventListener('click',function(){setPlaying(!playing)});
    rot.addEventListener('mouseenter',function(){if(playing)stop()});
    rot.addEventListener('mouseleave',function(){if(playing)start()});
    rot.addEventListener('focusin',function(){if(playing)stop()});
    rot.addEventListener('focusout',function(){if(playing)start()});
    show(0);setPlaying(playing);
  }
})();
