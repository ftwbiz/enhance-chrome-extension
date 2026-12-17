(function(){
  var stage=document.getElementById('stage');
  var cap=document.getElementById('cap');
  var capText=document.getElementById('capText');
  var capAva=document.getElementById('capAva');
  var capMark=document.getElementById('capMark');
  var capLabel=document.getElementById('capLabel');
  var sents=[].slice.call(document.querySelectorAll('.sent'));
  var tSpot=document.getElementById('tSpot'), tVoice=document.getElementById('tVoice');
  var tAva=document.getElementById('tAva'), tMark=document.getElementById('tMark'), tPause=document.getElementById('tPause');
  var voiceSel=document.getElementById('tVoiceType'), posSel=document.getElementById('tPos');
  var voiceOn=true, lastText='', voiceType='browser';

  var voiceList=[];
  function refreshVoiceList(){
    try{
      var vs=window.speechSynthesis ? speechSynthesis.getVoices() : [];
      if(vs && vs.length) voiceList=Array.prototype.slice.call(vs);
    }catch(e){}
    return voiceList;
  }
  try{ if(window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', refreshVoiceList); }catch(e){}
  refreshVoiceList();
  function normVoiceName(s){ return String(s||'').toLowerCase(); }
  function normalizeVoice(v){
    return (v==='browser' || (typeof v==='string' && v.indexOf('browser:')===0)) ? v : 'browser';
  }
  function findBrowserVoice(want){
    if(!want) return null;
    var vs=refreshVoiceList(), i, w=normVoiceName(want);
    for(i=0;i<vs.length;i++) if(vs[i].voiceURI===want) return vs[i];
    for(i=0;i<vs.length;i++) if(normVoiceName(vs[i].voiceURI)===w) return vs[i];
    for(i=0;i<vs.length;i++) if(vs[i].name===want) return vs[i];
    for(i=0;i<vs.length;i++) if(normVoiceName(vs[i].name)===w) return vs[i];
    for(i=0;i<vs.length;i++){
      var vn=normVoiceName(vs[i].name);
      if(vn && (vn.indexOf(w+' ')===0 || vn.indexOf(w+'(')===0 || vn.indexOf(w+'-')===0)) return vs[i];
    }
    return null;
  }
  function setVoiceLabel(){
    if(capLabel) capLabel.textContent='ENHANCE';
  }

  function stopAudio(){
    try{ speechSynthesis.cancel(); }catch(e){}
  }

  function browserSpeak(text){
    if(!('speechSynthesis' in window)) return;
    try{
      speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(text);
      u.lang='en-GB'; u.rate=1.06;
      var pick=null;
      if(voiceType && voiceType.indexOf('browser:')===0) pick=findBrowserVoice(voiceType.slice(8));
      if(!pick){
        var vs=refreshVoiceList();
        var prefs=['Google UK English Female','Sonia','Libby','Maisie','Martha','Kate','Serena','Hazel','Alice','Ava','Zoe'];
        for(var p=0;p<prefs.length && !pick;p++)
          for(var i=0;i<vs.length;i++)
            if(vs[i].name && vs[i].name.indexOf(prefs[p])!==-1){pick=vs[i];break;}
        if(!pick) for(var j=0;j<vs.length;j++) if(vs[j].lang && vs[j].lang.indexOf('en-GB')===0){pick=vs[j];break;}
      }
      if(pick){ u.voice=pick; if(pick.lang) u.lang=pick.lang; }
      speechSynthesis.speak(u);
    }catch(e){}
  }

  function speak(text){
    if(!voiceOn) return;
    stopAudio();
    setVoiceLabel();
    browserSpeak(text);
  }

  function show(el, silent){
    var text=el.textContent.replace(/\s+/g,' ').trim();
    capText.textContent=text;
    cap.classList.add('show');
    if(!silent && text!==lastText){ lastText=text; speak(text); }
  }

  function applyPos(){
    cap.classList.remove('pos-bottom','pos-top');
    cap.classList.add(posSel && posSel.value==='pos-top' ? 'pos-top' : 'pos-bottom');
  }

  function fillVoices(){
    if(!voiceSel) return;
    var wanted = normalizeVoice(voiceType);
    var vs=[]; try{ vs=window.speechSynthesis ? speechSynthesis.getVoices() : []; }catch(e){}
    voiceSel.textContent='';
    function add(value,label){ var o=document.createElement('option'); o.value=value; o.textContent=label; voiceSel.appendChild(o); }
    add('browser','Browser (default UK female)');
    for(var i=0;i<vs.length;i++){
      if(!vs[i] || !vs[i].name) continue;
      add('browser:'+vs[i].name, vs[i].name + (vs[i].lang ? ' ('+vs[i].lang+')' : ''));
    }
    voiceSel.value = wanted;
    if(voiceSel.value !== wanted) voiceSel.value = '';
  }

  function collect(){
    return {
      voice: normalizeVoice(voiceType),
      spotlight: !!(tSpot && tSpot.checked),
      avatar: !!(tAva && tAva.checked),
      mark: !!(tMark && tMark.checked),
      pos: posSel && posSel.value==='pos-top' ? 'top' : (posSel && posSel.value==='pos-bottom' ? 'bottom' : 'auto')
    };
  }

  function apply(st){
    if(!st) return;
    if(st.voice){ voiceType=normalizeVoice(st.voice); if(voiceSel) voiceSel.value=voiceType; }
    if(typeof st.spotlight==='boolean'){ if(tSpot) tSpot.checked=st.spotlight; stage.classList.toggle('spot', st.spotlight); }
    if(typeof st.avatar==='boolean'){ if(tAva) tAva.checked=st.avatar; capAva.style.display=st.avatar?'block':'none'; }
    if(typeof st.mark==='boolean'){ if(tMark) tMark.checked=st.mark; capMark.style.display=st.mark?'block':'none'; }
    if(st.pos && posSel){ posSel.value = st.pos==='top' ? 'pos-top' : (st.pos==='bottom' ? 'pos-bottom' : 'auto'); applyPos(); }
  }

  function syncStorage(st){
    try{
      if(window.chrome && chrome.storage && chrome.storage.local){
        chrome.storage.local.set({
          enhanceVoice: normalizeVoice(st.voice),
          enhanceSpotlight: st.spotlight, enhanceAvatar: st.avatar,
          enhanceMark: st.mark, enhancePos: st.pos
        });
        chrome.storage.local.remove('enhanceTone');
      }
    }catch(e){}
  }

  function persist(){
    syncStorage(collect());
  }

  sents.forEach(function(el){ el.addEventListener('mouseenter',function(){ show(el); }); });
  document.getElementById('text').addEventListener('mouseleave',function(){ lastText=''; });

  if(tSpot) tSpot.addEventListener('change',function(e){ stage.classList.toggle('spot', e.target.checked); persist(); });
  if(tVoice) tVoice.addEventListener('change',function(e){ voiceOn=e.target.checked; if(!voiceOn){ stopAudio(); lastText=''; } });
  if(tPause) tPause.addEventListener('click',function(){
    voiceOn=!voiceOn;
    tPause.textContent=voiceOn?'Pause audio':'Play audio';
    if(!voiceOn){ stopAudio(); } else { lastText=''; }
  });
  if(tAva) tAva.addEventListener('change',function(e){ capAva.style.display=e.target.checked?'block':'none'; persist(); });
  if(tMark) tMark.addEventListener('change',function(e){ capMark.style.display=e.target.checked?'block':'none'; persist(); });
  if(voiceSel) voiceSel.addEventListener('change',function(e){ voiceType=normalizeVoice(e.target.value); lastText=''; persist(); });
  if(posSel) posSel.addEventListener('change',function(){ lastText=''; applyPos(); persist(); });

  function load(){
    try{
      if(window.chrome && chrome.storage && chrome.storage.local){
        chrome.storage.local.get(['enhanceVoice','enhanceSpotlight','enhanceAvatar','enhanceMark','enhancePos'], function(o){
          if(!o) return;
          var v=normalizeVoice(o.enhanceVoice);
          apply({voice:v, spotlight:o.enhanceSpotlight, avatar:o.enhanceAvatar, mark:o.enhanceMark, pos:o.enhancePos});
          if(o.enhanceVoice && o.enhanceVoice!==v) chrome.storage.local.set({enhanceVoice:v});
          chrome.storage.local.remove('enhanceTone');
        });
      }
    }catch(e){}
  }

  fillVoices();
  try{ if(window.speechSynthesis) speechSynthesis.addEventListener('voiceschanged', fillVoices); }catch(e){}
  stage.classList.add('spot');
  load();
  show(sents[0], true);
})();
