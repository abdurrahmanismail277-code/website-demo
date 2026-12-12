const aboutPage=document.querySelector('.about-page');
if(aboutPage){
 const calendlyUrl='https://calendly.com/abdurrahmanismail277/30min';
 document.querySelectorAll('.calendly-booking').forEach(button=>button.addEventListener('click',event=>{
  event.preventDefault();
  if(window.Calendly&&typeof window.Calendly.initPopupWidget==='function')window.Calendly.initPopupWidget({url:calendlyUrl});
  else window.open(calendlyUrl,'_blank','noopener,noreferrer');
 }));
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!reducedMotion)aboutPage.classList.add('motion-enabled');
 const revealParagraphs=[...document.querySelectorAll('.about-main p.reveal-text')];
 let revealEnabled=false;
 if(!reducedMotion&&revealParagraphs.length){
  revealEnabled=true;
  const paragraphWords=new Map(),activeParagraphs=new Set();
  revealParagraphs.forEach(paragraph=>{
   const words=[],walker=document.createTreeWalker(paragraph,NodeFilter.SHOW_TEXT),textNodes=[];
   while(walker.nextNode())textNodes.push(walker.currentNode);
   textNodes.forEach(textNode=>{
    const parts=textNode.nodeValue.match(/\s+|\S+/g)||[],fragment=document.createDocumentFragment();
    parts.forEach(part=>{
     if(/^\s+$/.test(part))fragment.append(document.createTextNode(part));
     else{const word=document.createElement('span');word.className='reveal-word';word.textContent=part;if(paragraph.classList.contains('about-reading')&&words.length===0&&part==='I')word.classList.add('reveal-word--accent');words.push(word);fragment.append(word)}
    });
    textNode.parentNode.replaceChild(fragment,textNode);
   });
   paragraphWords.set(paragraph,words);
  });
  let revealFrame=0,showAllText=false;
  const clamp=value=>Math.max(0,Math.min(1,value));
  function updateParagraph(paragraph){
   const words=paragraphWords.get(paragraph);if(!words||!words.length)return;
   const bounds=paragraph.getBoundingClientRect(),height=innerHeight;
   const progress=clamp((height*.85-bounds.top)/(bounds.height+height*.4));
   words.forEach((word,index)=>{const wordProgress=clamp(progress*words.length-index);word.style.opacity=String(.3+.7*wordProgress)});
  }
  function updateReveal(){revealFrame=0;if(showAllText)revealParagraphs.forEach(paragraph=>paragraphWords.get(paragraph).forEach(word=>word.style.opacity='1'));else activeParagraphs.forEach(updateParagraph);updateProgress()}
  function queueReveal(){if(!revealFrame)revealFrame=requestAnimationFrame(updateReveal)}
  if('IntersectionObserver'in window){
   const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting)activeParagraphs.add(entry.target);
    else{activeParagraphs.delete(entry.target);updateParagraph(entry.target)}
    queueReveal();
   }),{rootMargin:'85% 0px 55% 0px'});
   revealParagraphs.forEach(paragraph=>revealObserver.observe(paragraph));
  }else revealParagraphs.forEach(paragraph=>activeParagraphs.add(paragraph));
  revealParagraphs.forEach(updateParagraph);
  addEventListener('scroll',queueReveal,{passive:true});
  addEventListener('resize',queueReveal,{passive:true});
  addEventListener('load',queueReveal,{once:true});
  if(document.fonts?.ready)document.fonts.ready.then(queueReveal,queueReveal);
  if('ResizeObserver'in window){const heightObserver=new ResizeObserver(queueReveal);heightObserver.observe(document.documentElement);heightObserver.observe(document.body);heightObserver.observe(document.querySelector('.about-main'))}
  document.addEventListener('keydown',event=>{if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='f'){showAllText=true;revealParagraphs.forEach(paragraph=>paragraphWords.get(paragraph).forEach(word=>word.style.opacity='1'))}},true);
 }
 const animated=[...document.querySelectorAll('.word-reveal,.about-subhead,.about-closing')];
 if(!reducedMotion&&'IntersectionObserver'in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  }),{threshold:.16});
  animated.forEach(element=>observer.observe(element));
 }else animated.forEach(element=>element.classList.add('is-visible'));
 const progress=document.getElementById('about-progress');
 function updateProgress(){
  const scrollable=document.documentElement.scrollHeight-innerHeight;
  if(progress)progress.style.width=(scrollable>0?Math.min(100,scrollY/scrollable*100):0)+'%';
 }
 if(!revealEnabled){addEventListener('scroll',updateProgress,{passive:true});addEventListener('resize',updateProgress,{passive:true})}
 updateProgress();
}
