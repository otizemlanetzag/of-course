(() => {
"use strict";
const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search),id=params.get("id");
function fail(message){$("viewer-status").className="notice warning";$("viewer-status").textContent=message;}
if(!id){fail("לא נבחר קורס.");}
else fetch("catalog.json",{cache:"no-store"}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(courses=>{
 const c=courses.find(x=>x.id===id);
 if(!c){fail("הקורס לא נמצא בקטלוג.");return;}
 let url;try{url=new URL(c.url);}catch{fail("כתובת הקורס אינה תקינה.");return;}
 if(!["https:","http:"].includes(url.protocol)){fail("כתובת הקורס חייבת להשתמש ב־HTTP או HTTPS.");return;}
 $("course-title").textContent=c.title||"קורס";
 $("course-description").textContent=c.description||"";
 $("course-category").textContent=c.category==="survival"?"קורס הישרדות":"קורס תחביבים";
 const frame=$("course-frame");
 frame.setAttribute("sandbox",c.category==="survival"?"":"allow-scripts");
 frame.src=url.href;frame.hidden=false;
 $("viewer-status").className="notice";
 $("viewer-status").textContent=c.category==="survival"?"קורס הישרדות: JavaScript חסום במסגרת התצוגה.":"הקורס מוצג במסגרת מבודדת. JavaScript פועל בתוך המסגרת בלבד.";
 }).catch(()=>fail("לא ניתן לטעון את קטלוג הקורסים."));
})();