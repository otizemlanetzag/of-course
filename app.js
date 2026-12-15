(() => {
  "use strict";
  const root=document.getElementById("course-list");
  const search=document.getElementById("course-search");
  const filters=[...document.querySelectorAll("[data-filter]")];
  let courses=[],filter="all";
  function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function render(){
    const q=search.value.trim().toLocaleLowerCase();
    const shown=courses.filter(c=>(filter==="all"||c.category===filter)&&(!q||(c.title+" "+c.description).toLocaleLowerCase().includes(q)));
    if(!shown.length){
      root.innerHTML='<div class="empty-state"><span class="empty-icon" aria-hidden="true">◇</span><h3>'+(courses.length?"לא נמצאו קורסים מתאימים":"הקטלוג עדיין בהקמה")+'</h3><p>'+(courses.length?"נסו לשנות את מילות החיפוש או את הקטגוריה.":"כאן יופיעו קורסים לאחר הוספתם לקובץ הקטלוג. בינתיים אפשר להתחיל ליצור קורס.")+'</p><a class="text-link" href="creator.html">פתיחת יוצר הקורסים ←</a></div>';
      return;
    }
    root.innerHTML=shown.map(c=>'<article class="course-card"><span class="pill '+(c.category==="hobby"?"hobby":"")+'">'+(c.category==="survival"?"הישרדות":"תחביבים")+'</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.description||"")+'</p><p style="margin-top:14px"><a class="text-link" href="view.html?id='+encodeURIComponent(c.id)+'">פתיחת הקורס ←</a></p></article>').join("");
  }
  search.addEventListener("input",render);
  filters.forEach(b=>b.addEventListener("click",()=>{filter=b.dataset.filter;filters.forEach(x=>{const active=x===b;x.classList.toggle("selected",active);x.setAttribute("aria-pressed",String(active));});render();}));
  fetch("catalog.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error("catalog");return r.json();}).then(data=>{courses=Array.isArray(data)?data:[];render();}).catch(()=>{courses=[];render();});
})();