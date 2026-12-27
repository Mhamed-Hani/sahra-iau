{
const D = window.SAHRA, C = D.config, M = C.meetings, $ = s => document.querySelector(s);
const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const qs = new URLSearchParams(location.search);
const cut = (v, n) => String(v || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);

/* مصدر الزيارة (utm_source): للإحصاء بس. أول مصدر بيتحفظ ٣٠ يوم. المفاتيح منفصلة عن موقع طيبة (نفس الدومين) */
const cleanSrc = s => (s || "").toLowerCase().replace(/[^a-z0-9_.-]/g, "").slice(0, 30);
let utm = ""; try { const u = JSON.parse(localStorage.getItem("sahra_iau_utm") || "null"); if (u && u.exp > Date.now()) utm = u.s; } catch(e){}
{ const inU = cleanSrc(qs.get("utm_source")); if (inU && !utm) { utm = inU; try { localStorage.setItem("sahra_iau_utm", JSON.stringify({ s: utm, exp: Date.now() + 30 * 864e5 })); } catch(e){} } }

const rate = k => M.offerOn ? M[k].offer : M[k].full;
/* أول كلمة في العرض ("ميتنج" / "نسجّلك") هي اللي رسايل الشيت بتعرف بيها نوع الطلب: ما تغيّرهاش */
const SVC = [
  { k: "private", name: "ميتنج خاص", long: "ميتنج خاص لك لحالك (بالساعة)", note: "لك لحالك، على منهجك" },
  { k: "group",   name: "ميتنج جماعي", long: `ميتنج جماعي (${ar(M.group.max)} بحد أقصى · بالساعة)`, note: `${ar(M.group.max)} طلاب بحد أقصى` },
  { k: "custom",  name: "نسجّلك الجزء اللي عليك", long: "نسجّلك الجزء اللي عليك شرح", note: "تشوفه في الوقت اللي يناسبك" }
];
const svcOf = k => SVC.find(x => x.k === k) || SVC[0];
const meet = k => k === "private" || k === "group";
const allCourses = [...D.order, "other"];
const cl = k => { const c = D.courses[k]; return c ? [c.name, c.code, c.term].filter(Boolean).join(" · ") : "مقرر رياضيات ثاني (اكتبه في المنهج)"; };
const letters = ["أ","ب","ج"];
const ring = "M18 30C10 8 120 2 300 6c160 3 260 6 262 24 2 20-150 26-300 24C120 52 20 50 14 34";
const wa = t => `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(t)}`;
const dayTxt = d => ({1:"بكرة",2:"بعد يومين",3:"بعد ٣ أيام",6:"بعد أسبوع تقريبًا",14:"بعد أكثر من أسبوع"})[d];

const st = {
  c: D.order.includes(qs.get("c")) ? qs.get("c") : "calc1",
  d: [1,2,3,6,14].includes(+qs.get("d")) ? +qs.get("d") : 6,
  s: SVC.some(x => x.k === qs.get("s")) ? qs.get("s") : "private"
};

const sel = (el, items) => el.innerHTML = items.map(([v,t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join("");
sel($("#subj"), D.order.map(k => [k, cl(k)]));
sel($("#fSubj"), allCourses.map(k => [k, cl(k)]));
sel($("#fSvc"), SVC.map(x => [x.k, x.long]));
{ const iso = n => { const d = new Date(Date.now() + n * 864e5); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }; $("#fExamDate").min = iso(0); $("#fExamDate").max = iso(180); }

$("#cRate").textContent = ar(rate("private")); $("#cGroup").textContent = ar(rate("group"));
if (M.offerOn) $("#offerbar").innerHTML = `🔥 <b>${esc(M.offerName)}: خصم ${ar(M.offerPct)}٪ على الميتنجات.</b> خاص ${ar(M.private.offer)} ر.س للساعة بدل ${ar(M.private.full)}، وجماعي ${ar(M.group.offer)} ر.س للساعة للطالب بدل ${ar(M.group.full)}.`;
else $("#offerbar").classList.remove("on");

const prTag = k => `${ar(rate(k))} <small>ر.س للساعة${k === "group" ? " للطالب" : ""}</small>${M.offerOn ? `<s>${ar(M[k].full)}</s>` : ""}`;
$("#offList").innerHTML = [
  { t: "ميتنج خاص", n: "المدرس معك لحالك", pr: prTag("private"), badge: M.offerOn ? M.offerName : "", s: "private", b: "احجز خاص",
    has: ["على المنهج اللي ترفعه", "تسأل وتوقف وقت ما تبغى", "بالساعة، وعدد الساعات نتفق عليه معك"] },
  { t: "ميتنج جماعي", n: `${ar(M.group.max)} طلاب بحد أقصى من نفس المقرر`, pr: prTag("group"), badge: "أرخص من الخاص", s: "group", b: "احجز مكانك",
    has: ["مكالمة فيديو لطلاب نفس المقرر", "سؤالك ينجاوب لأن العدد صغير", "مراجعة على منهجكم قبل الاختبار"] },
  { t: "نسجّلك الجزء اللي عليك", n: "شرح مسجّل على منهجك أنت", pr: `<span class="deal">السعر بالاتفاق بعد ما نشوف المنهج</span>`, s: "custom", b: "ارفع منهجك",
    has: ["ترفع الفصول اللي عليك (PDF أو صورة)", "تشوف فيديو تجريبي من ملفاتك قبل ما تقرر", "تذاكر وتعيد في الوقت اللي يناسبك"] }
].map((o, i) => `<div class="paper ${i % 2 ? "tilt2" : "tilt"}">
  <h4>${esc(o.t)}</h4><p style="margin:0;color:var(--muted)">${esc(o.n)}</p>${o.badge ? `<span class="badge">${esc(o.badge)}</span>` : ""}
  <div class="pr">${o.pr}</div><ul>${o.has.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
  <div class="foot"><a class="go" href="#book" data-svc="${o.s}">${esc(o.b)}</a></div></div>`).join("");
$("#offList").addEventListener("click", e => { const a = e.target.closest("[data-svc]"); if (!a) return; st.s = a.dataset.svc; render(); });

$("#sign").textContent = D.teacher.name; $("#tName").textContent = D.teacher.name; $("#tLine").textContent = D.teacher.line;
$("#facts").innerHTML = D.teacher.facts.map(([a,b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join("");
$("#faqList").innerHTML = D.faq.map(([q,a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("");
$("#waFoot").href = `https://wa.me/${C.whatsapp}`;
$("#waBook").href = $("#waTop").href = wa(`السلام عليكم، أنا طالب في ${C.uni}، مقرر `);

const order = (() => { const d = new Date(), p = n => String(n).padStart(2,"0"); return `SH-${p(d.getMonth()+1)}${p(d.getDate())}-${Math.random().toString(36).slice(2,6).toUpperCase()}`; })();
$("#oid").textContent = order; $("#fOrder").value = order;

function render(){
  const c = D.courses[st.c], d = st.d;
  $("#title").textContent = `اختبار نهائي · ${c.name}`;
  const nights = d === 1 ? "ليلة واحدة" : d === 2 ? "ليلتين" : `${ar(d)} ${d > 10 ? "ليلة" : "ليالي"}`;
  $("#pTime").textContent = d === 14 ? "أكثر من أسبوع" : d === 6 ? "أسبوع تقريبًا" : nights;
  $("#a1").textContent = d <= 3
    ? "أيوه نبدأ الحين: ارفع الجزء اللي عليك، ونمشي على الأهم فيه ونحل مسائل."
    : "أيوه، فيه وقت: نمشي على الفصول اللي عليك واحد واحد، ونحل على كل فصل.";
  $("#opts").innerHTML = SVC.map((x,i) => `<li><button type="button" data-id="${x.k}" aria-pressed="${x.k === st.s}">
    <span class="l">${letters[i]}</span><span class="n">${esc(x.name)}<small>${esc(x.note)}</small></span>
    <span class="p">${meet(x.k) ? `${M.offerOn ? `<s>${ar(M[x.k].full)}</s>` : ""}${ar(rate(x.k))} <small>ر.س/ساعة</small>` : `<small>بالاتفاق</small>`}</span>
    <svg viewBox="0 0 580 60" preserveAspectRatio="none" aria-hidden="true"><path d="${ring}"/></svg></button></li>`).join("");
  $("#gNum").textContent = meet(st.s) ? ar(rate(st.s)) : "؟";
  $("#gUnit").textContent = meet(st.s) ? "ر.س" : "بالاتفاق";
  $("#goTop").textContent = `سلّم الورقة واحجز ${meet(st.s) ? svcOf(st.s).name : "شرحك"}`;

  const tags = [c.code, c.term].filter(Boolean).join(" · ");
  $("#sylSub").textContent = `${c.name}${tags ? ` (${tags})` : ""} لطلاب ${C.uni}. ` + (c.chapters ? "المواضيع من منهج السنة اللي فاتت على كتاب Thomas، ومنهجك اللي ترفعه هو المرجع." : "منهجك اللي ترفعه هو المرجع.");
  $("#sylList").innerHTML = !c.chapters ? `<div class="ch"><span class="num">✎</span><div><h4>ارفع منهج المقرر</h4><p>ارفع الفصول اللي عليك (PDF أو صورة) ونمشي عليها.</p></div><a class="free" href="#book">ارفع منهجك</a></div>` : c.chapters.map((ch,i) => `<div class="ch">
    <span class="num">${ar(i+1)}</span>
    <div><h4>${esc(ch.t)}</h4><p>${ch.l.map(esc).join(" · ")}</p></div>
    <span class="t" dir="ltr">${esc(ch.s)}</span></div>`).join("");

  $("#fSubj").value = st.c; $("#fSvc").value = st.s; $("#fExam").value = dayTxt(d);
  formSum();
  $("#dPkg").textContent = svcOf(st.s).name;
  $("#dPr").textContent = meet(st.s) ? `${ar(rate(st.s))} ر.س للساعة` : "بالاتفاق";
  try { history.replaceState(null, "", `?c=${st.c}${d !== 6 ? "&d=" + d : ""}${st.s !== "private" ? "&s=" + st.s : ""}${location.hash}`); } catch(e){}
}

function formSum(){
  const svc = $("#fSvc").value, k = $("#fSubj").value, m = meet(svc), mh = +$("#fMH").value;
  $("#mhBox").hidden = !m;
  let rows = `<li><span>العرض</span><b>${esc(svcOf(svc).name)}</b></li><li><span>المقرر</span><b>${esc(cl(k))}</b></li>`, tot, pr = "";
  if (m) { const r = rate(svc); rows += `<li><span>السعر</span><b>${ar(r)} ر.س للساعة${svc === "group" ? " للطالب" : ""}${M.offerOn ? ` بدل ${ar(M[svc].full)}` : ""}</b></li>`;
    pr = mh ? r * mh : ""; tot = mh ? `حوالي ${ar(r * mh)} ر.س (${ar(mh)} × ${ar(r)})` : `${ar(r)} ر.س للساعة، والساعات نقدّرها معك`; }
  else tot = "نقول لك السعر بعد ما نشوف المنهج، وقبل ما تدفع";
  $("#fPrice").value = pr;
  $("#sum").innerHTML = rows + `<li class="tot"><span>المطلوب</span><b>${tot}</b></li>`;
  $("#send").textContent = "أرسل الطلب";
  $("#next").hidden = true;
  $("#hint").textContent = `الرد ${C.replyPromise}.`;
}

$("#opts").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; st.s = b.dataset.id; render(); });
$("#subj").value = st.c; $("#days").value = String(st.d);
$("#subj").onchange = e => { st.c = e.target.value; render(); };
$("#days").onchange = e => { st.d = +e.target.value; render(); };
$("#fSvc").addEventListener("change", e => { st.s = e.target.value; render(); });
$("#fSubj").addEventListener("change", e => { if (D.courses[e.target.value]) { st.c = e.target.value; render(); } else formSum(); });
$("#fMH").addEventListener("change", formSum);

/* ─── الإرسال لسيرفر سهرة (نفس الشيت). نفس حدود Code.gs ─── */
/* الكيبورد العربي يكتب ٠٥٥، واللصق من جهات الاتصال يجيب علامات اتجاه مخفية: نحوّلها قبل الفحص والإرسال */
const tel = v => String(v || "").replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).replace(/[\s\-().\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, "").replace(/^00/, "+");
const phoneOk = v => /^(\+?9665\d{8}|05\d{8}|5\d{8}|\+?\d{10,15})$/.test(v);
const MAX_FILE = 8 * 1024 * 1024, OK_FILE = ["application/pdf", "image/jpeg", "image/png", "image/webp", "image/heic"];
const fileOk = x => x.size <= MAX_FILE && OK_FILE.includes(x.type);
const b64 = file => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.onerror = no; r.readAsDataURL(file); });

$("#bookForm").addEventListener("submit", async e => {
  e.preventDefault();
  const f = e.target, data = new FormData(f), err = $("#err"), btn = $("#send");
  err.textContent = "";
  if (data.get("bot")) return;
  const name = cut(data.get("name"), 60), phone = tel(data.get("phone")), note = cut(data.get("note"), 1000);
  const file = f.file.files[0], late = file && !fileOk(file);
  if (name.length < 2) { err.textContent = "اكتب اسمك."; $("#fName").focus(); return; }
  if (!file && note.length < 4) { err.textContent = "ارفع المنهج أو اكتب الفصول اللي عليك، عشان نعرف وش نشرح."; $("#fNote").focus(); return; }
  if (data.get("course") === "other" && note.length < 4) { err.textContent = "اكتب اسم المقرر وكوده في خانة المنهج."; $("#fNote").focus(); return; }
  if (!phoneOk(phone)) { err.textContent = "اكتب رقم جوال صحيح، مثلًا 05xxxxxxxx."; $("#fPhone").focus(); return; }

  const svc = data.get("service"), x = svcOf(svc), m = meet(svc), mh = m ? +data.get("meetHours") || 0 : 0;
  const c = D.courses[data.get("course")];
  const tg = cut(data.get("tg"), 33).replace(/^@?/, "@").replace(/^@$/, "");
  const examIso = /^\d{4}-\d{2}-\d{2}$/.test(data.get("examDate") || "") ? data.get("examDate") : "";
  const v = {
    order: data.get("order"), name, phone, tg,
    uni: C.uni, college: cut(data.get("college"), 60),
    course: c ? `${c.name} · ${C.tag}${c.code ? ` (${c.code})` : ""}` : `مقرر ثاني · ${C.tag}`,
    package: m ? x.name + (mh ? ` · ${$("#fMH").selectedOptions[0].text} × ${rate(svc)} ر.س` : ` · ${rate(svc)} ر.س للساعة`) : x.long,
    service: svc, meetHours: mh || "", code: "", price: data.get("price"),
    exam: examIso || data.get("exam"), examIso,
    note: cut([`[موقع ${C.tag}]`, file && late ? `[ملفه ما انرفع، يرسله واتساب: ${cut(file.name, 60)}]` : "", m ? "" : `[${x.long}]`, note.slice(0, 300), utm ? `[المصدر: ${utm}]` : ""].filter(Boolean).join(" "), 400),
    needs: note, hours: "", more: "",
    contact: data.get("contact") === "telegram" && tg ? "telegram" : "whatsapp",
    src: utm || "direct", bot: ""
  };

  btn.disabled = true; btn.textContent = "جاري الإرسال...";
  try {
    if (file && !late) v.file = { name: file.name, type: file.type, data: await b64(file) };
    const r = await fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(v) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.err || "x");
    $("#nextTxt").innerHTML = `<b>وصلنا طلبك ✓ رقم ${esc(v.order)}</b><br>نكلمك على ${v.contact === "whatsapp" ? "واتساب" : "تليجرام"} ${esc(C.replyPromise)}، ونتّفق على السعر، وبعدها نرسل لك فيديو تجريبي من ملفاتك.${late ? `<br><b>باقي ملفك:</b> ${file.size > MAX_FILE ? "أكبر من ٨ ميجا" : "مو PDF ولا صورة"}، فما انرفع مع الطلب. أرسله لنا على واتساب من هالزر.` : ""}`;
    const g = $("#gform");
    g.href = wa(`السلام عليكم، أرسلت طلب رقم ${v.order} من موقع ${C.tag}${late ? "، وهذا ملف المنهج:" : ""}`);
    g.textContent = late ? "أرسل الملف على واتساب" : "تبغى أسرع؟ كلّمنا واتساب";
    $("#next").hidden = false; btn.textContent = "انرسل ✓";
    $("#next").scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (_) {
    btn.disabled = false; btn.textContent = "أرسل الطلب";
    err.textContent = `صارت مشكلة في الإرسال. جرّب مرة ثانية، أو أرسل لنا رقم الطلب ${v.order} على واتساب سهرة +${C.whatsapp}.`;
  }
});

/* الشريط السفلي على الموبايل يظهر بعد أول شاشة */
const dock = $("#dock"), book = $("#book");
const dockUp = () => { const r = book.getBoundingClientRect(); dock.classList.toggle("on", scrollY > innerHeight * .8 && !(r.top < innerHeight && r.bottom > 0)); };
addEventListener("scroll", dockUp, { passive: true });

render();

/* عدّاد زيارات من غير كوكيز ولا بيانات شخصية. على الموقع المنشور بس، عشان المعاينة ما تكتبش في الشيت */
if (location.hostname.endsWith("github.io")) { try { if (!sessionStorage.getItem("sahra_iau_v")) { sessionStorage.setItem("sahra_iau_v", "1");
  fetch(C.api, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ type: "visit", src: cleanSrc(qs.get("utm_source")) || utm || "direct", c: st.c, u: "iau", p: "/iau/" }) }).catch(() => {}); } } catch(e){} }

/* حركة كارت المدرس والعناوين */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); e.target.classList.add(e.target.classList.contains("idcard") ? "on" : "in-view"); } }), { threshold: .15 });
document.querySelectorAll("main .paper:not(.idcard), main .sec-t").forEach(el => { el.classList.add("rv"); io.observe(el); });
io.observe($(".idcard"));
}
