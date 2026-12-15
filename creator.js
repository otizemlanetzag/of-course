(() => {
"use strict";
const $=id=>document.getElementById(id), root=$("lessons"), state={lessons:[]};
let nextLesson=1,nextUnit=1;
function esc(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function unit(){return{id:"unit-"+nextUnit++,title:"",html:"<h1>כותרת היחידה</h1>\n<p>כתבו כאן את תוכן היחידה.</p>",css:"",js:"",embeds:[]};}
function lesson(){return{id:"lesson-"+nextLesson++,title:"שיעור חדש",units:[unit()]};}
function findUnit(lid,uid){const l=state.lessons.find(x=>x.id===lid);return l&&l.units.find(x=>x.id===uid);}
function read(){
 root.querySelectorAll("[data-lesson-title]").forEach(e=>{const l=state.lessons.find(x=>x.id===e.dataset.lessonTitle);if(l)l.title=e.value;});
 ["title","html","css","js","embeds"].forEach(k=>root.querySelectorAll("[data-unit-"+k+"]").forEach(e=>{const ids=e.getAttribute("data-unit-"+k).split("|"),u=findUnit(ids[0],ids[1]);if(u)u[k]=k==="embeds"?e.value.split(/\r?\n/).map(s=>s.trim()).filter(Boolean):e.value;}));
}
function collect(){read();return{schemaVersion:1,title:$("course-title").value.trim(),description:$("course-description").value.trim(),category:$("course-category").value,language:$("course-language").value.trim(),license:$("course-license").value,lessons:state.lessons};}
function validate(){
 const c=collect(),issues=[];
 if(!c.title)issues.push("יש להזין שם קורס.");
 if(!c.lessons.length)issues.push("יש להוסיף לפחות שיעור אחד.");
 if(c.lessons.some(l=>!l.title.trim()))issues.push("יש לתת שם לכל שיעור.");
 if(c.lessons.some(l=>!l.units.length))issues.push("לכל שיעור צריכה להיות לפחות יחידה אחת.");
 if(c.lessons.some(l=>l.units.some(u=>!u.title.trim())))issues.push("יש לתת כותרת לכל יחידה.");
 if(c.category==="survival"&&c.lessons.some(l=>l.units.some(u=>u.js.trim()||/<script\b|\son[a-z]+\s*=|javascript\s*:/i.test(u.html))))issues.push("בקורס הישרדות אסור JavaScript. הסירו קוד JS ומטפלי אירועים.");
 c.lessons.forEach(l=>l.units.forEach(u=>u.embeds.forEach(url=>{try{const p=new URL(url);if(!["https:","http:"].includes(p.protocol))issues.push("הטמעה חייבת להשתמש בכתובת HTTP או HTTPS.");}catch{issues.push("נמצאה כתובת הטמעה לא תקינה.");}})));
 c.lessons.forEach(l=>{const bytes=l.units.reduce((n,u)=>n+enc.encode(u.html+"\\n"+u.css+"\\n"+u.js+"\\n"+u.embeds.join("\\n")).length,0);if(bytes>500*1024*1024)issues.push("השיעור \\""+l.title+"\\" חורג ממגבלת 500 MB.");});
 const box=$("validation");box.className=issues.length?"notice warning":"notice";box.textContent=issues.length?issues.join(" "):"בדיקות בסיסיות עברו. עדיין יש לבדוק ידנית בטיחות, זכויות יוצרים, הטמעות ותוכן.";
 return{course:c,issues};
}
function render(){
 root.innerHTML="";
 state.lessons.forEach((l,li)=>{
  const section=document.createElement("section");section.className="lesson-card";
  section.innerHTML='<div class="lesson-top"><h3>שיעור '+(li+1)+'</h3><button type="button" class="small-button danger" data-remove-lesson="'+l.id+'">מחיקת שיעור</button></div><div class="field" style="margin-top:12px"><label>שם השיעור</label><input data-lesson-title="'+l.id+'" maxlength="120" value="'+esc(l.title)+'"></div><div data-units="'+l.id+'"></div><div class="actions-row"><button type="button" class="small-button" data-add-unit="'+l.id+'">＋ הוספת יחידה</button></div>';
  root.appendChild(section);const units=section.querySelector("[data-units]");
  l.units.forEach((u,ui)=>{
   const card=document.createElement("div");card.className="unit-card";
   card.innerHTML='<div class="unit-top"><h4>יחידה '+(ui+1)+'</h4><button type="button" class="small-button danger" data-remove-unit="'+l.id+'|'+u.id+'">מחיקת יחידה</button></div><div class="field-grid" style="margin-top:12px"><div class="field full"><label>כותרת היחידה</label><input data-unit-title="'+l.id+'|'+u.id+'" maxlength="120" value="'+esc(u.title)+'"></div><div class="field full"><label>HTML</label><textarea data-unit-html="'+l.id+'|'+u.id+'" spellcheck="false">'+esc(u.html)+'</textarea></div><div class="field full"><label>CSS</label><textarea data-unit-css="'+l.id+'|'+u.id+'" spellcheck="false" placeholder="/* עיצוב היחידה */">'+esc(u.css)+'</textarea></div><div class="field full"><label>JavaScript</label><textarea data-unit-js="'+l.id+'|'+u.id+'" spellcheck="false" placeholder="קוד JavaScript (אסור בקורסי הישרדות)">'+esc(u.js)+'</textarea></div><div class="field full"><label>כתובות להטמעה (אחת בכל שורה)</label><textarea data-unit-embeds="'+l.id+'|'+u.id+'" spellcheck="false" placeholder="https://www.youtube.com/embed/VIDEO_ID">'+esc(u.embeds.join("\n"))+'</textarea><p class="hint">העורך אינו מעלה קבצים. הוסיפו כתובות של תוכן המאוחסן אצל ספק חיצוני.</p></div></div>';
   units.appendChild(card);
  });
 });
 validate();
}
root.addEventListener("input",validate);
["course-title","course-description","course-language"].forEach(id=>$(id).addEventListener("input",validate));
["course-category","course-license"].forEach(id=>$(id).addEventListener("change",validate));
$("add-lesson").addEventListener("click",()=>{read();state.lessons.push(lesson());render();});
root.addEventListener("click",e=>{
 const rl=e.target.closest("[data-remove-lesson]"),au=e.target.closest("[data-add-unit]"),ru=e.target.closest("[data-remove-unit]");
 if(rl){read();state.lessons=state.lessons.filter(l=>l.id!==rl.dataset.removeLesson);render();}
 if(au){read();const l=state.lessons.find(x=>x.id===au.dataset.addUnit);if(l)l.units.push(unit());render();}
 if(ru){read();const ids=ru.dataset.removeUnit.split("|"),l=state.lessons.find(x=>x.id===ids[0]);if(l)l.units=l.units.filter(u=>u.id!==ids[1]);render();}
});
function embedMarkup(url){
 const p=new URL(url);if(!["http:","https:"].includes(p.protocol))throw Error("bad url");
 return '<section class="external-embed"><iframe src="'+esc(p.href)+'" title="תוכן חיצוני" loading="lazy" sandbox="allow-scripts allow-presentation" referrerpolicy="no-referrer" allow="fullscreen; picture-in-picture" allowfullscreen></iframe><p><a href="'+esc(p.href)+'" rel="noopener noreferrer">פתיחת התוכן באתר המקורי</a></p></section>';
}
function page(u,c){
 const embeds=u.embeds.map(embedMarkup).join("\n"),safeJs=u.js.replace(/<\/script/gi,"<\\/script");
 const scripts=c.category==="survival"?"":(u.js.trim()?"<script>\n"+safeJs+"\n</script>":"");
 return '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(u.title||c.title)+'</title><style>body{font-family:Arial,sans-serif;line-height:1.7;max-width:850px;margin:32px auto;padding:0 18px;color:#202a24}img,video{max-width:100%}.external-embed{margin:24px 0}.external-embed iframe{width:100%;min-height:360px;border:0;border-radius:10px}.external-embed a{overflow-wrap:anywhere}'+u.css+'</style></head><body><main><h1>'+esc(u.title)+'</h1>'+u.html+embeds+'</main>'+scripts+'</body></html>';
}
function filename(s){return(s||"course").normalize("NFKD").replace(/[^\p{L}\p{N}-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,60)||"course";}
const enc=new TextEncoder(),table=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[n]=c>>>0;}return t;})();
function crc32(b){let c=0xffffffff;for(const x of b)c=table[(c^x)&255]^(c>>>8);return(c^0xffffffff)>>>0;}
function u16(v){return new Uint8Array([v&255,(v>>>8)&255]);}function u32(v){return new Uint8Array([v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]);}
function join(a){const out=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let p=0;for(const x of a){out.set(x,p);p+=x.length;}return out;}
function zip(files){
 const local=[],central=[];let offset=0;
 files.forEach(f=>{
  const name=enc.encode(f.name),data=typeof f.data==="string"?enc.encode(f.data):f.data,crc=crc32(data);
  const h=join([u32(0x04034b50),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),name]);
  local.push(h,data);
  central.push(join([u32(0x02014b50),u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0),u32(crc),u32(data.length),u32(data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]));
  offset+=h.length+data.length;
 });
 const lb=join(local),cb=join(central),end=join([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(cb.length),u32(lb.length),u16(0)]);
 return new Blob([lb,cb,end],{type:"application/zip"});
}
async function exportZip(){
 const result=validate(),c=result.course;
 if(result.issues.length){$("export-status").className="status error";$("export-status").textContent="לא ניתן לייצא: "+result.issues[0];return;}
 if(!$("confirm-rights").checked||!$("confirm-license").checked){$("export-status").className="status error";$("export-status").textContent="יש לאשר זכויות יוצרים ורישיון לפני הייצוא.";return;}
 const files=[],meta={schemaVersion:1,title:c.title,description:c.description,category:c.category,language:c.language,license:c.license,lessons:c.lessons.map(l=>({id:l.id,title:l.title,units:l.units.map(u=>({id:u.id,title:u.title,embeds:u.embeds}))}))};
 files.push({name:"course.json",data:JSON.stringify(meta,null,2)});
 files.push({name:"README.txt",data:"of-course course package\n\nUpload the extracted folder to a static web host you control. Keep the directory structure intact.\nEach unit is a standalone HTML page. External media is embedded by URL and is not included in this ZIP.\n\nLicense selected by creator: "+c.license+"\n"});
 const index=['<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+esc(c.title)+'</title></head><body><h1>'+esc(c.title)+'</h1><p>'+esc(c.description)+'</p><ol>'];
 c.lessons.forEach(l=>l.units.forEach(u=>{const path="lessons/"+l.id+"/"+u.id+".html";files.push({name:path,data:page(u,c)});index.push('<li><a href="'+path+'">'+esc(l.title)+" — "+esc(u.title)+'</a></li>');}));
 index.push("</ol></body></html>");files.push({name:"index.html",data:index.join("")});
 try{const blob=zip(files),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=filename(c.title)+".zip";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);$("export-status").className="status success";$("export-status").textContent="קובץ ZIP נוצר במכשיר שלך. שום תוכן לא הועלה לשרת.";}
 catch(e){$("export-status").className="status error";$("export-status").textContent="הייצוא נכשל. נסו שוב.";}
}
$("export-zip").addEventListener("click",exportZip);
state.lessons.push(lesson());render();
})();