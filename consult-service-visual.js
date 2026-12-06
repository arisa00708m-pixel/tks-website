(()=>{
 const root=document.querySelector('.consult-process-visual');
 const nodes=[...document.querySelectorAll('.consult-formats-visual .consult-reveal,.consult-process-visual .consult-reveal')];
 const track=root?.querySelector('.consult-process-track');
 if(!nodes.length)return;
 if(!('IntersectionObserver'in window)){
  nodes.forEach(el=>el.classList.add('is-visible'));
  track?.classList.add('is-visible');return;
 }
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
   if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}
  });
 },{threshold:.13,rootMargin:'0px 0px -5% 0px'});
 nodes.forEach(el=>observer.observe(el));
 if(track){
  const o=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){track.classList.add('is-visible');o.disconnect()}
  },{threshold:.18});o.observe(track);
 }
})();
