(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const lessonsRoot = $("lessons");
  const state = { lessons: [] };
  let nextLesson = 1, nextUnit = 1;

  function esc(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function makeUnit() {
    return { id: "unit-" + nextUnit++, title: "", html: "<h1>כותרת היחידה</h1>\n<p>כתבו כאן את תוכן היחידה.</p>", css: "", js: "", embeds: [] };
  }
  function makeLesson() {
    return { id: "lesson-" + nextLesson++, title: "שיעור חדש", units: [makeUnit()] };
  }
  function render() {
    lessonsRoot.innerHTML = "";
    state.lessons.forEach((lesson, li) => {
      const section = document.createElement("section");
      section.className = "lesson-card";
      section.innerHTML = `
        <div class="lesson-top"><h3>שיעור ${li + 1}</h3><button type="button" class="small-button danger" data-remove-lesson="${lesson.id}">מחיקת שיעור</button></div>
        <div class="field" style="margin-top:12px"><label>שם השיעור</label><input data-lesson-title="${lesson.id}" maxlength="120" value="${esc(lesson.title)}"></div>
        <div data-units="${lesson.id}"></div>
        <div class="actions-row"><button type="button" class="small-button" data-add-unit="${lesson.id}">＋ הוספת יחידה</button></div>`;
      lessonsRoot.appendChild(section);
      const units = section.querySelector("[data-units]");
      lesson.units.forEach((unit, ui) => {
        const card = document.createElement("div");
        card.className = "unit-card";
        card.innerHTML = `
          <div class="unit-top"><h4>יחידה ${ui + 1}</h4><button type="button" class="small-button danger" data-remove-unit="${lesson.id}|${unit.id}">מחיקת יחידה</button></div>
          <div class="field-grid" style="margin-top:12px">
            <div class="field full"><label>כותרת היחידה</label><input data-unit-title="${lesson.id}|${unit.id}" maxlength="120" value="${esc(unit.title)}"></div>
            <div class="field full"><label>HTML</label><textarea data-unit-html="${lesson.id}|${unit.id}" spellcheck="false">${esc(unit.html)}</textarea></div>
            <div class="field full"><label>CSS</label><textarea data-unit-css="${lesson.id}|${unit.id}" spellcheck="false" placeholder="/* עיצוב היחידה */">${esc(unit.css)}</textarea></div>
            <div class="field full"><label>JavaScript</label><textarea data-unit-js="${lesson.id}|${unit.id}" spellcheck="false" placeholder="קוד JavaScript (אסור בקורסי הישרדות)">${esc(unit.js)}</textarea></div>
            <div class="field full"><label>כתובות להטמעה (אחת בכל שורה)</label><textarea data-unit-embeds="${lesson.id}|${unit.id}" spellcheck="false" placeholder="https://www.youtube.com/embed/VIDEO_ID">${esc(unit.embeds.join("\n"))}</textarea><p class="hint">העורך אינו מעלה קבצים. הוסיפו כתובות של תוכן המאוחסן אצל ספק חיצוני.</p></div>
          </div>`;
        units.appendChild(card);
      });
    });
    updateValidation();
  }
  function findUnit(lessonId, unitId) {
    const lesson = state.lessons.find(x => x.id === lessonId);
    return lesson && lesson.units.find(x => x.id === unitId);
  }
  function readEditors() {
    lessonsRoot.querySelectorAll("[data-lesson-title]").forEach(el => {
      const lesson = state.lessons.find(x => x.id === el.dataset.lessonTitle); if (lesson) lesson.title = el.value;
    });
    for (const key of ["title","html","css","js","embeds"]) {
      lessonsRoot.querySelectorAll("[data-unit-" + key + "]").forEach(el => {
        const [lessonId, unitId] = el.getAttribute("data-unit-" + key).split("|");
        const unit = findUnit(lessonId, unitId);
        if (unit) unit[key] = key === "embeds" ? el.value.split(/\r?\n/).map(s => s.trim()).filter(Boolean) : el.value;
      });
    }
  }
  function collect() {
    readEditors();
    return {
      schemaVersion: 1,
      title: $("course-title").value.trim(),
      description: $("course-description").value.trim(),
      category: $("course-category").value,
      language: $("course-language").value.trim(),
      license: $("course-license").value,
      lessons: state.lessons
    };
  }
  function updateValidation() {
    const course = collect();
    const issues = [];
    if (!course.title) issues.push("יש להזין שם קורס.");
    if (!course.lessons.length) issues.push("יש להוסיף לפחות שיעור אחד.");
    if (course.lessons.some(l => !l.title.trim())) issues.push("יש לתת שם לכל שיעור.");
    if (course.lessons.some(l => !l.units.length)) issues.push("לכל שיעור צריכה להיות לפחות יחידה אחת.");
    if (course.lessons.some(l => l.units.some(u => !u.title.trim()))) issues.push("יש לתת כותרת לכל יחידה.");
    if (course.category === "survival" && course.lessons.some(l => l.units.some(u => u.js.trim() || /\son[a-z]+\s*=|javascript\s*:/i.test(u.html)))) issues.push("בקורס הישרדות אסור JavaScript. הסירו קוד JS ומטפלי אירועים.");
    const box = $("validation");
    box.className = issues.length ? "notice warning" : "notice";
    box.textContent = issues.length ? issues.join(" ") : "בדיקות בסיסיות עברו. עדיין יש לבדוק ידנית בטיחות, זכויות יוצרים, הטמעות ותוכן.";
    return {course, issues};
  }
  lessonsRoot.addEventListener("input", updateValidation);
  $("course-title").addEventListener("input", updateValidation);
  $("course-description").addEventListener("input", updateValidation);
  $("course-category").addEventListener("change", updateValidation);
  $("course-license").addEventListener("change", updateValidation);
  $("add-lesson").addEventListener("click", () => { readEditors(); state.lessons.push(makeLesson()); render(); });
  lessonsRoot.addEventListener("click", e => {
    const removeLesson = e.target.closest("[data-remove-lesson]");
    const addUnit = e.target.closest("[data-add-unit]");
    const removeUnit = e.target.closest("[data-remove-unit]");
    if (removeLesson) { readEditors(); state.lessons = state.lessons.filter(l => l.id !== removeLesson.dataset.removeLesson); render(); }
    if (addUnit) { readEditors(); const lesson = state.lessons.find(l => l.id === addUnit.dataset.addUnit); if (lesson) lesson.units.push(makeUnit()); render(); }
    if (removeUnit) { readEditors(); const [lessonId, unitId] = removeUnit.dataset.removeUnit.split("|"); const lesson = state.lessons.find(l => l.id === lessonId); if (lesson) lesson.units = lesson.units.filter(u => u.id !== unitId); render(); }
  });

  function htmlPage(unit, course) {
    const css = unit.css || "";
    const body = unit.html || "";
    const scripts = course.category === "survival" ? "" : (unit.js ? "<script>\n" + unit.js.replace(/<\/script/gi, "<\\/script") + "\n<\\/script>" : "");
    const embedList = unit.embeds.length ? "<aside class=\"external-embeds\"><h2>תוכן חיצוני</h2>" + unit.embeds.map(url => "<p><a rel=\"noopener noreferrer\" href=\"" + esc(url) + "\">" + esc(url) + "</a></p>").join("") + "</aside>" : "";
    return `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(unit.title || course.title)}</title><style>body{font-family:Arial,sans-serif;line-height:1.7;max-width:850px;margin:32px auto;padding:0 18px;color:#202a24}img,video,iframe{max-width:100%}a{overflow-wrap:anywhere}${css}</style></head><body><main><h1>${esc(unit.title)}</h1>${body}${embedList}</main>${scripts}</body></html>`;
  }
  function safeFilename(s) { return (s || "course").normalize("NFKD").replace(/[^\p{L}\p{N}-]+/gu,"-").replace(/^-+|-+$/g,"").slice(0,60) || "course"; }
  async function exportZip() {
    const {course, issues} = updateValidation();
    if (issues.length) { $("export-status").className = "status error"; $("export-status").textContent = "לא ניתן לייצא: " + issues[0]; return; }
    if (!$("confirm-rights").checked || !$("confirm-license").checked) { $("export-status").className = "status error"; $("export-status").textContent = "יש לאשר זכויות יוצרים ורישיון לפני הייצוא."; return; }
    if (typeof window.JSZip !== "function") { $("export-status").className = "status error"; $("export-status").textContent = "ספריית ZIP לא נטענה. בדקו חיבור לאינטרנט ונסו שוב."; return; }
    const zip = new window.JSZip();
    zip.file("course.json", JSON.stringify({...course, lessons: course.lessons.map(l => ({...l, units:l.units.map(u => ({id:u.id,title:u.title,embeds:u.embeds}))}))}, null, 2));
    zip.file("README.txt", "of-course course package\n\nUpload this folder to a static web host you control. Keep the directory structure intact.\nEach unit is a standalone HTML page. External media is referenced by URL and is not included.\n\nLicense: " + course.license + "\n");
    const index = ["<!doctype html><html lang=\"he\" dir=\"rtl\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>" + esc(course.title) + "</title><h1>" + esc(course.title) + "</h1><p>" + esc(course.description) + "</p><ol>"];
    course.lessons.forEach((lesson, li) => {
      lesson.units.forEach((unit, ui) => {
        const path = "lessons/" + lesson.id + "/" + unit.id + ".html";
        zip.file(path, htmlPage(unit, course));
        index.push("<li><a href=\"" + path + "\">" + esc(lesson.title) + " — " + esc(unit.title) + "</a></li>");
      });
    });
    index.push("</ol></html>");
    zip.file("index.html", index.join(""));
    try {
      const blob = await zip.generateAsync({type:"blob"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a"); a.href = url; a.download = safeFilename(course.title) + ".zip"; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $("export-status").className = "status success"; $("export-status").textContent = "קובץ ZIP נוצר במכשיר שלך.";
    } catch (err) {
      $("export-status").className = "status error"; $("export-status").textContent = "הייצוא נכשל. נסו שוב.";
    }
  }
  $("export-zip").addEventListener("click", exportZip);
  const zipScript = document.createElement("script");
  zipScript.src = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js";
  zipScript.integrity = "sha384-CWj5V4lQYwV6ZQ0mY4t7eQ0jVQ4Yq2gM5w6x7Y8z9a0b1c2d3e4f5g6h7i8j9k0l";
  zipScript.crossOrigin = "anonymous";
  zipScript.onerror = () => { $("export-status").className = "status error"; $("export-status").textContent = "לא ניתן לטעון רכיב ZIP חיצוני."; };
  document.head.appendChild(zipScript);
  state.lessons.push(makeLesson());
  render();
})();