const $=s=>document.querySelector(s);
const paper=document.body.classList.contains('paper');
$('#switch').href=paper?'?prism':'?paper';
$('#switch').textContent=paper?'B  /  Paper     →     A  Prism':'A  /  Prism     →     B  Paper';
for(let n=0;n<24;n++){
  const ray=document.createElement('i');
  ray.style.cssText='transform:rotate('+n*15+'deg);background:hsl('+(n*15-30)+' 100% 52%)';
  $('.sun').append(ray);
}
const projects=[
 ['Larder','larder','AI meal planning · Web & mobile','From a fridge photo to a grocery list. Explore recipes, adjust portions and plan dinners for the week.','React Native · Expo · ASP.NET Core · PostgreSQL','larder-showcase'],
 ['ArcanaVerse','arcana','Interactive tarot · Web','Find a card in a 78-card gallery, check a daily fortune and follow a guided reading as it unfolds.','React · ASP.NET Core · Streaming AI','arcanaverse-showcase'],
 ['Pinkbook','pinkbook','Community journal · Web','Discover essays, search by title or writer, and take part in the conversation.','SvelteKit · Node.js · SQLite','blog-showcase/tree/improve/journal-discovery']
];
projects.forEach(([name,id,type,desc,stack,repo],index)=>{
  const card=document.createElement('button');
  card.className=id;
  card.innerHTML='<div class="frame"><img src="assets/'+id+'.jpg" alt="'+name+' interface"></div><div class="meta"><small>0'+(index+1)+'</small><div><h3>'+name+'</h3><span>'+type+'</span></div><strong>↗</strong></div>';
  card.onclick=()=>{
    $('dialog img').src='assets/'+id+'.jpg';$('dialog img').alt=name;
    $('article').innerHTML='<small>TEAM PROJECT　/　SHOWCASE</small><h2>'+name+'</h2><p>'+desc+'</p><p>'+stack+'</p><a href="https://github.com/Karson421/'+repo+'">View source ↗</a>';
    $('dialog').showModal();
  };
  $('.projects').append(card);
});
$('#close').onclick=()=>$('dialog').close();
$('dialog').onclick=e=>{if(e.target===$('dialog'))$('dialog').close()};
window.still=matchMedia('(prefers-reduced-motion: reduce)').matches;
function sync(){ $('#motion').innerHTML='<b></b> Motion '+(window.still?'off':'on');document.body.classList.toggle('still',window.still); }
$('#motion').onclick=()=>{window.still=!window.still;sync()};sync();
if(matchMedia('(pointer:fine)').matches && !window.still){
  const script=document.createElement('script');script.src='fluid.js';script.type='module';document.head.append(script);
}else $('#motion').hidden=true;
