const pages = ['overview','assistant','history','settings'];
const savedIdeas = JSON.parse(localStorage.getItem('seasonwiseSaved') || '[]');

function showPage(name){
  pages.forEach(page=>{
    document.getElementById(page+'Page').classList.toggle('active-page',page===name);
    const nav=document.querySelector(`[data-page="${page}"]`);
    if(nav) nav.classList.toggle('active',page===name);
  });
  const labels={overview:'Overview',assistant:'AI assistant',history:'History',settings:'Preferences'};
  document.getElementById('pageCrumb').textContent=labels[name] || 'Overview';
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
  if(name==='history') renderHistory();
}
document.querySelectorAll('[data-page]').forEach(btn=>btn.addEventListener('click',()=>showPage(btn.dataset.page)));
document.querySelectorAll('[data-go]').forEach(btn=>btn.addEventListener('click',()=>showPage(btn.dataset.go)));
document.getElementById('menuToggle').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));

function addMessage(text,who='assistant',saveText=null){
  const messages=document.getElementById('chatMessages');
  const row=document.createElement('div'); row.className='message '+(who==='user'?'user-message':'assistant-message');
  const avatar=document.createElement('div'); avatar.className='message-avatar'; avatar.textContent=who==='user'?'G':'✳';
  const bubble=document.createElement('div'); bubble.className='message-bubble';
  const p=document.createElement('p'); p.textContent=text; bubble.appendChild(p);
  const small=document.createElement('small'); small.textContent=who==='user'?'You':'Sample response'; bubble.appendChild(small);
  if(who==='assistant' && saveText){
    const save=document.createElement('button'); save.className='save-reply'; save.textContent='♡ Save this idea';
    save.addEventListener('click',()=>saveIdea(saveText,save)); bubble.appendChild(save);
  }
  row.append(avatar,bubble); messages.appendChild(row); messages.scrollTop=messages.scrollHeight;
}
function makeReply(question){
  const q=question.toLowerCase();
  if(q.includes('morning')||q.includes('day')||q.includes('routine')) return 'Try keeping your plan simple: choose one priority, leave a little breathing room between tasks, and make time for a short break. A routine works best when it fits your real day.';
  if(q.includes('winter')||q.includes('cool')||q.includes('weather')||q.includes('season')) return 'A practical way to prepare is to check the local forecast, keep suitable layers handy, plan travel with a little extra time, and adjust outdoor activities to the conditions. Always use a trusted local forecast for current weather.';
  if(q.includes('recharge')||q.includes('busy')||q.includes('break')) return 'Step away from your screen for a few minutes, stretch, drink some water, or take a short walk if it is suitable. Pick one small reset that feels realistic today.';
  if(q.includes('travel')||q.includes('trip')) return 'Start with your destination, dates, and the kind of activities you enjoy. Check current local conditions before leaving, keep essentials together, and leave some flexibility in your schedule.';
  return 'A good starting point is to identify what matters most, break it into one or two manageable steps, and check any information that changes over time. Tell me a little more about your situation and I can help you shape a practical plan.';
}
function sendQuestion(question){
  const clean=question.trim(); if(!clean)return;
  addMessage(clean,'user'); document.getElementById('chatInput').value='';
  setTimeout(()=>{const reply=makeReply(clean);addMessage(reply,'assistant',reply);},350);
}
document.getElementById('chatForm').addEventListener('submit',e=>{e.preventDefault();sendQuestion(document.getElementById('chatInput').value);});
document.querySelectorAll('[data-prompt]').forEach(btn=>btn.addEventListener('click',()=>{
  showPage('assistant'); sendQuestion(btn.dataset.prompt);
}));
function saveIdea(text,button){
  if(savedIdeas.some(item=>item.text===text)){button.textContent='✓ Already saved';return;}
  savedIdeas.unshift({text, date:new Date().toLocaleDateString()});
  localStorage.setItem('seasonwiseSaved',JSON.stringify(savedIdeas));
  button.textContent='✓ Saved'; updateSavedCount();
}
function updateSavedCount(){document.getElementById('savedCount').textContent=savedIdeas.length+' '+(savedIdeas.length===1?'idea':'ideas');}
function renderHistory(){
  const list=document.getElementById('historyList'); list.innerHTML='';
  if(!savedIdeas.length){list.innerHTML='<div class="empty-state"><div>◷</div><h3>No saved ideas yet</h3><p>Visit the AI assistant and save a recommendation you want to revisit.</p><button class="primary-button" data-go="assistant">Open assistant</button></div>';list.querySelector('[data-go]').addEventListener('click',()=>showPage('assistant'));return;}
  savedIdeas.forEach((item,index)=>{
    const row=document.createElement('article');row.className='saved-item';
    const content=document.createElement('div');const title=document.createElement('strong');title.textContent='Saved recommendation';const p=document.createElement('p');p.textContent=item.text;const date=document.createElement('p');date.textContent='Saved '+item.date;content.append(title,p,date);
    const remove=document.createElement('button');remove.className='remove-save';remove.textContent='✕';remove.setAttribute('aria-label','Remove saved idea');remove.addEventListener('click',()=>{savedIdeas.splice(index,1);localStorage.setItem('seasonwiseSaved',JSON.stringify(savedIdeas));renderHistory();updateSavedCount();});
    row.append(content,remove);list.appendChild(row);
  });
}
function loadSettings(){
  const prefs=JSON.parse(localStorage.getItem('seasonwisePrefs')||'{}');
  if(prefs.name)document.getElementById('displayName').value=prefs.name;
  if(prefs.topic)document.getElementById('topicSelect').value=prefs.topic;
  if(prefs.units)document.getElementById('unitSelect').value=prefs.units;
}
document.getElementById('saveSettings').addEventListener('click',()=>{
  const prefs={name:document.getElementById('displayName').value.trim()||'Guest',topic:document.getElementById('topicSelect').value,units:document.getElementById('unitSelect').value};
  localStorage.setItem('seasonwisePrefs',JSON.stringify(prefs));
  document.getElementById('settingsStatus').textContent='✓ Preferences saved in this browser.';
});
updateSavedCount();loadSettings();
