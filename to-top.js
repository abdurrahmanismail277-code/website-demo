(()=>{
 if(document.querySelector('.to-top'))return;
 const stack=document.createElement('div');stack.className='to-top-stack';
 const button=document.createElement('button');
 button.className='to-top';button.type='button';button.setAttribute('aria-label','Back to top');button.setAttribute('aria-hidden','true');button.tabIndex=-1;
 button.innerHTML='<svg class="to-top__ring" viewBox="0 0 56 56" aria-hidden="true"><circle class="to-top__ring-track" cx="28" cy="28" r="26" transform="rotate(-90 28 28)"/><circle class="to-top__ring-progress" cx="28" cy="28" r="26" transform="rotate(-90 28 28)"/></svg><svg class="to-top__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V3m-8 8 8-8 8 8"/></svg>';
 stack.append(button);
 const chatWidget=document.querySelector('#chat-widget');if(chatWidget)stack.append(chatWidget);
 document.body.append(stack);
 const progress=button.querySelector('.to-top__ring-progress'),circumference=2*Math.PI*26;
 progress.style.strokeDasharray=String(circumference);progress.style.strokeDashoffset=String(circumference);
 let frame=0;
 function update(){
  frame=0;
  const height=document.documentElement.scrollHeight,viewport=window.innerHeight,maxScroll=Math.max(0,height-viewport),position=window.scrollY;
  const amount=maxScroll?Math.max(0,Math.min(1,position/maxScroll)):0;
  progress.style.strokeDashoffset=String(circumference*(1-amount));
  const shortPage=height<viewport*1.5,threshold=Math.min(400,viewport/2),visible=!shortPage&&position>threshold;
  button.classList.toggle('is-visible',visible);button.tabIndex=visible?0:-1;button.setAttribute('aria-hidden',String(!visible));
  let lift=0;
  if(visible){
   const rect=button.getBoundingClientRect(),existingLift=parseFloat(getComputedStyle(button).getPropertyValue('--to-top-lift'))||0,baseTop=rect.top-existingLift,footer=document.querySelector('footer');
   if(footer)footer.querySelectorAll('a,p').forEach(node=>{const target=node.getBoundingClientRect();if(target.width&&target.height&&target.right>rect.left&&target.left<rect.right&&target.bottom>baseTop-16&&target.top<baseTop+button.offsetHeight+16)lift=Math.max(lift,baseTop+button.offsetHeight-target.top+16)});
  }
  button.style.setProperty('--to-top-lift',lift?`${-lift}px`:'0px');
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(update)}
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('load',schedule,{once:true});
 document.addEventListener('load',schedule,true);document.fonts?.ready.then(schedule);
 if('ResizeObserver'in window){const observer=new ResizeObserver(schedule);observer.observe(document.documentElement);observer.observe(document.body)}
 const chatPanel=document.querySelector('.chat-panel');if(chatPanel)new MutationObserver(schedule).observe(chatPanel,{attributes:true,attributeFilter:['class']});
 button.addEventListener('click',()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
  const focusTop=()=>{if(window.scrollY<=1){const target=document.querySelector('[data-skip-link],header .logo,header .ai-brand,header .brand,.logo[href],.ai-brand[href],.brand[href]')||document.body;if(target===document.body&&!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');target.focus({preventScroll:true});return}requestAnimationFrame(focusTop)};
  requestAnimationFrame(focusTop);
 });
 schedule();
})();
