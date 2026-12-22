/* Teacher dashboard inside the main app (2026-12-21). Everything is scoped to
   <section id="tdash"> and wrapped in an IIFE so nothing clashes with app.js.
   app.js opens it with TDash.open() when a teacher signs in. */
(function () {
const ROOT = document.getElementById("tdash");
const $ = s => ROOT.querySelector(s);
function esc(s) { return String(s == null ? "" : s).replace(/[<>&"']/g, c => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&#39;" }[c])); }
const sum = (o, f) => Object.values(o || {}).reduce((a, v) => a + (v[f] || 0), 0);
let MY_CLASSES = [], CUR_CLASS_ID = localStorage.getItem("lb_class_id") || "";
let PROGRESS = { students: [], summary: {} }, TESTS = [], TITLES = {};
function session() { return localStorage.getItem("lb_session") || ""; }
function role() { return localStorage.getItem("lb_role") || ""; }
const api = (path, body) => body
  ? fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ session: session() }, body)) }).then(r => r.json())
  : fetch(path + (path.includes("?") ? "&" : "?") + "session=" + encodeURIComponent(session()));

// ---- strings (English defaults; server translations used when present) ----
let LANG = localStorage.getItem("lb_lang") || "en", STR = {};
const DEFAULTS = {
  teacher_signin_t: "Teacher sign in", teacher_signin_s: "See your class and build tests.",
  username_lbl: "Username", password_lbl: "Password", login_btn: "Sign in",
  teacher_gate_err: "Wrong username or password, or this account isn't a teacher.",
  teacher_new_here: "New here?", teacher_goto_app_link: "Create an account in the main app",
  change_language: "Language", sign_out: "Sign out",
  first_class_t: "Create your first class", first_class_s: "Students join it with a code you'll get next.",
  class_name_lbl: "Class name", class_name_ph: "e.g. Room 12 Math", class_grade_lbl: "Grade",
  grade_opt: "Choose a grade", grade_K: "Kindergarten", grade_1: "1st Grade", grade_2: "2nd Grade", grade_3: "3rd Grade",
  grade_4: "4th Grade", grade_5: "5th Grade", grade_6: "6th Grade", grade_7: "7th Grade", grade_8: "8th Grade",
  grade_short_K: "K", no_grade_yet: "No grade yet",
  create_class_btn: "Create class", err_class_fields: "Enter a class name and choose a grade.",
  trouble: "Something went wrong. Please try again.",
  tab_students: "Students", tab_tests: "Tests", tab_class: "Class",
  join_one: "1 student wants to join", join_many: "{n} students want to join",
  requested_at: "Asked", approve_btn: "Approve", reject_btn: "Decline",
  active_now: "{n} active now", hardest_today: "Hardest today: {t}",
  nobody_active: "No one is active right now.",
  needs_help: "Needs help", help_quiz: "{c} of {t} quiz answers right",
  all_on_track: "Everyone's on track.",
  score_hint: "The number is the share of quiz answers each student got right.", roster_h: "All students", add_student: "Add a student",
  no_students_t: "Students join with this code", no_students_s: "They type it in the app after creating an account.",
  or_add_self: "Or add a student yourself",
  last_active: "Active {t}", td_rules_h: "Games and awards", td_rules_s: "Rules for this class. Each game round uses one play. Children earn plays by passing quizzes and reaching new ranks.",
  td_pass_pct: "Score needed for an award", td_games_on: "Mini games", td_games_on_y: "On", td_games_on_n: "Off",
  td_plays_award: "Plays earned per award", td_plays_rank: "Bonus plays per new rank", td_daily_cap: "Most plays a child can earn per day", td_game_min: "Game time per day",
  td_min: "{n} min", td_saved: "Saved", td_default: "(default)", td_rules_reset: "Reset to defaults",
  td_rules_all: "Use these rules for all my classes", td_rules_all_q: "Copy these game and award rules to all your classes?", td_invite: "Invite a teacher", td_invite_lbl: "Teacher invite code", td_invite_s: "Give this to the new teacher. They enter it when they create their account. It works once, until {d}. Never share it with students.", td_fb_lbl: "Feedback for this student", td_fb_ph: "Write a note they'll see with their results", td_fb_send: "Send feedback", td_fb_sent: "Sent. They'll see it next time they open Lunis.", td_fb_seen: "Sent and seen.", td_fb_tag: "feedback sent", td_their_ans: "Answered:", td_right_ans: "Right answer:", td_now: "just now", td_min_ago: "{n} min ago", td_h_ago: "{n} h ago", td_d_ago: "{n} d ago", never_active: "Not active yet",
  ph_student_name: "Username", ph_password: "Password (at least 4 characters)", student_grade: "Grade",
  add_student_btn: "Add student", cancel: "Cancel", could_not_add_student: "Could not add student.",
  need_password_msg: "Enter a password (at least 4 characters) - it's required for a new student.",
  back: "Back", quiz_score: "Quiz answers right", lessons_watched: "Lessons watched", helper_qs: "Questions asked",
  lessons_h: "Lessons", no_lessons_yet: "No lessons opened yet.",
  watched_word: "Watched", quiz_word: "Quiz", asked_word: "asked {n}", asked_word_1: "asked 1",
  remove_student: "Remove from class", remove_confirm: "Remove {n} from this class? Their progress is kept.",
  new_test: "New test", tests_h: "Tests", no_tests_t: "No tests yet",
  no_tests_s: "Build a short test and choose who gets it.",
  submitted_of: "{s} of {t} submitted", due_on: "Due {d}", avg: "{n}% average", waiting: "Waiting",
  by_question: "By question", by_student: "By student", not_submitted: "Not submitted yet",
  right_word: "right", answered_word: "answered", no_answer_word: "(no answer)", correct_word: "Correct answer",
  free_response: "Written answer", delete_test: "Delete test", delete_confirm: "Delete this test and all its answers?",
  step_questions: "Questions", step_who: "Who gets it", step_review: "Review",
  test_title_lbl: "Test title", test_title_ph: "e.g. Week 3 Math Check",
  td_add_mc: "+ Multiple choice", td_add_text: "+ Written answer", td_add_choice: "+ Choice",
  question_ph: "Question", choice_ph: "Choice", td_del_q: "Delete", td_tick_correct: "Tick the correct answer.",
  mc_tag: "Multiple choice", text_tag: "Written answer",
  td_assign_grades: "Whole grades", td_assign_students: "Chosen students", due_lbl: "Due date (optional)",
  next: "Next", create_test_btn: "Create test",
  err_title: "Add a test title.", err_noq: "Add at least one question.",
  err_choices: "Each multiple-choice question needs at least 2 choices.",
  err_correct: "Tick the correct answer for every multiple-choice question.",
  err_who: "Choose at least one grade or student.", err_create: "Could not create test.",
  review_who: "Goes to", review_q: "{n} questions", review_q_1: "1 question",
  code_lbl: "Access code", show_code: "Show code", new_code: "New code",
  regenerate_confirm: "This makes the current code stop working for anyone who hasn't joined yet. Continue?",
  tap_close: "Tap anywhere to close", another_class: "Create another class",
  class_students: "{n} students", class_students_1: "1 student", average_lbl: "Class average", submitted_lbl: "Submitted",
};
const t = (k, v) => { let s = STR[k] || DEFAULTS[k] || k; if (v) Object.keys(v).forEach(x => s = s.split("{" + x + "}").join(v[x])); return s; };
function gradeLabel(g) { return g ? t("grade_" + g) : t("no_grade_yet"); }
const GRADES = ["K", "1", "2", "3", "4", "5", "6", "7", "8"];
function applyI18n() {
  ROOT.querySelectorAll("[data-i18n]").forEach(e => e.textContent = t(e.getAttribute("data-i18n")));
}
async function loadStrings() { try { STR = await (await fetch("/api/i18n?lang=" + LANG)).json(); } catch (e) { STR = {}; } applyI18n(); }
async function initLang() { LANG = localStorage.getItem("lb_lang") || "en"; await loadStrings(); }
async function loadTitles() {
  try { (await (await fetch("/api/catalog?lang=" + LANG)).json()).forEach(v => TITLES[v.id] = v.title); } catch (e) {}
}
const ago = s => {
  if (!s) return t("never_active");
  const d = new Date(s.replace(" ", "T")); if (isNaN(d)) return t("last_active", { t: s });
  const m = Math.round((Date.now() - d) / 60000);
  const rel = m < 2 ? t("td_now") : m < 60 ? t("td_min_ago", { n: m }) : m < 1440 ? t("td_h_ago", { n: Math.round(m / 60) }) : t("td_d_ago", { n: Math.round(m / 1440) });
  return t("last_active", { t: rel });
};
// dates come from the server as 2026-12-21 or 2026-12-21 11:58; show them the way people write them
const fmtDate = s => {
  const m = /^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d):(\d\d))?/.exec(s || ""); if (!m) return s || "";
  const d = new Date(+m[1], m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)), o = { month: "short", day: "numeric" };
  if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric";
  if (m[4]) { o.hour = "numeric"; o.minute = "2-digit"; }
  try { return new Intl.DateTimeFormat(LANG, o).format(d); } catch (e) { return s; }
};
const chev = '<svg class="td-chev" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const backBtn = id => '<button class="td-link td-back" id="' + id + '"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + t("back") + '</button>';

// ---- screens ----
function showOnly(id) { ["setup", "app"].forEach(x => $("#" + x).classList.toggle("hidden", x !== id)); $("#menuWrap").classList.toggle("hidden", id !== "app"); }
async function boot() {
  await initLang();
  if (!session() || role() !== "teacher") return showGate();
  if (!(await loadMyClasses())) return showGate();
  loadTitles();
  if (!MY_CLASSES.length) { showOnly("setup"); renderClassForm($("#classForm")); return; }
  showOnly("app");
  await refresh();
}
function showGate() { if (typeof logout === "function") logout(); }
// menu
$("#menuBtn").onclick = e => { e.stopPropagation(); $("#menu").classList.toggle("hidden"); };
document.addEventListener("click", e => { if (!e.target.closest("#tdash #menuWrap")) $("#menu").classList.add("hidden"); });
$("#signOut").onclick = () => showGate();

// ---- classes ----
async function loadMyClasses() {
  let r; try { r = await api("/api/teacher/classes"); } catch (e) { return false; }
  if (r.status !== 200) return false;
  MY_CLASSES = (await r.json()).classes || [];
  if (!MY_CLASSES.some(c => c.id === CUR_CLASS_ID)) CUR_CLASS_ID = (MY_CLASSES[0] || {}).id || "";
  localStorage.setItem("lb_class_id", CUR_CLASS_ID);
  renderClassPill();
  return true;
}
const curClass = () => MY_CLASSES.find(c => c.id === CUR_CLASS_ID);
function renderClassPill() {
  const sel = $("#tdClassSelect"), nm = $("#className");
  sel.classList.toggle("hidden", MY_CLASSES.length < 2);
  nm.classList.add("hidden");
  sel.innerHTML = MY_CLASSES.map(c => '<option value="' + esc(c.id) + '"' + (c.id === CUR_CLASS_ID ? " selected" : "") + ">" + esc(c.name) + "</option>").join("");
  const c = curClass(); nm.textContent = c ? c.name : "";
}
$("#tdClassSelect").onchange = () => { CUR_CLASS_ID = $("#tdClassSelect").value; localStorage.setItem("lb_class_id", CUR_CLASS_ID); closeDetails(); refresh(); };
function renderClassForm(box, onDone) {
  box.innerHTML = '<label class="td-lbl" for="ncName" style="margin-top:0">' + t("class_name_lbl") + '</label>' +
    '<input id="ncName" class="field" placeholder="' + esc(t("class_name_ph")) + '" autocomplete="off">' +
    '<label class="td-lbl" for="ncGrade">' + t("class_grade_lbl") + '</label>' +
    '<select id="ncGrade" class="field"><option value="">' + t("grade_opt") + '</option>' + GRADES.map(g => '<option value="' + g + '">' + t("grade_" + g) + '</option>').join("") + '</select>' +
    '<div id="ncErr" class="td-err hidden"></div>' +
    '<div class="td-foot">' + (onDone ? '<button class="td-link" id="ncCancel">' + t("cancel") + '</button>' : '<span></span>') +
    '<button id="ncSave" class="btn td-go">' + t("create_class_btn") + '</button></div>';
  if (onDone) $("#ncCancel").onclick = () => onDone(false);
  $("#ncSave").onclick = async () => {
    const name = $("#ncName").value.trim(), grade = $("#ncGrade").value, err = $("#ncErr");
    err.classList.add("hidden");
    if (!name || !grade) { err.textContent = t("err_class_fields"); err.classList.remove("hidden"); return; }
    let j; try { j = await api("/api/teacher/create_class", { name, grade }); } catch (e) {}
    if (!j || !j.ok) { err.textContent = t("trouble"); err.classList.remove("hidden"); return; }
    CUR_CLASS_ID = j.class.id; localStorage.setItem("lb_class_id", CUR_CLASS_ID);
    await loadMyClasses();
    showOnly("app"); setTab("class"); await refresh();
  };
}

// ---- data ----
async function refresh() {
  if (!CUR_CLASS_ID) return;
  const [p, pend, tests] = await Promise.all([
    api("/api/teacher/class/" + encodeURIComponent(CUR_CLASS_ID) + "/progress_all").then(r => r.status === 403 ? null : r.json()).catch(() => ({})),
    api("/api/teacher/pending?class_id=" + encodeURIComponent(CUR_CLASS_ID)).then(r => r.json()).catch(() => ({})),
    api("/api/teacher/tests").then(r => r.json()).catch(() => ({})),
  ]);
  if (p === null) return showGate();
  PROGRESS = { students: (p && p.students) || [], summary: (p && p.summary) || {} };
  PENDING = (pend && pend.pending) || [];
  TESTS = (tests && tests.tests) || [];
  renderAll();
}
let PENDING = [];
function renderBanner() {
  const c = curClass(), box = $("#tdBanner"); if (!box) return;
  if (!c) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="td-hero"><div class="td-hero-main"><div class="td-hero-eye">' + gradeLabel(c.grade) + " · " +
    ((c.roster_count || 0) === 1 ? t("class_students_1") : t("class_students", { n: c.roster_count || 0 })) + '</div>' +
    '<div class="td-hero-t">' + esc(c.name) + '</div></div>' +
    '<button class="td-hero-code" id="heroCode" title="' + esc(t("show_code")) + '"><span>' + t("code_lbl") + '</span><b>' + esc(c.access_code) + '</b></button></div>';
  $("#heroCode").onclick = () => showFullCode(c);
}
function showFullCode(c) { const f = $("#fullCode"); f.innerHTML = '<div><p>' + t("code_lbl") + '</p><div class="td-code">' + esc(c.access_code) + '</div><p style="font-size:16px;margin-top:24px">' + t("tap_close") + '</p></div>'; f.classList.remove("hidden"); }
function renderAll() { renderBanner(); renderPending(); renderStudents(); renderTests(); renderClassInfo(); applyI18n(); }
// refresh quietly when the teacher comes back to the tab (debounced)
let _lastRefresh = 0;
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible" && !ROOT.classList.contains("hidden") && !$("#app").classList.contains("hidden") && Date.now() - _lastRefresh > 15000) {
    _lastRefresh = Date.now(); loadMyClasses().then(refresh);
  }
});

// ---- join requests (only when there are some) ----
function renderPending() {
  const box = $("#tdPending");
  if (!PENDING.length) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="td-banner"><h2>' + (PENDING.length === 1 ? t("join_one") : t("join_many", { n: PENDING.length })) + '</h2>' +
    PENDING.map(p => '<div class="td-req"><div class="td-req-name">' + esc(p.username) +
      (p.requested ? '<small>' + t("requested_at") + " " + esc(fmtDate(p.requested)) + '</small>' : "") + '</div>' +
      '<button class="td-link" data-reject="' + esc(p.username) + '">' + t("reject_btn") + '</button>' +
      '<button class="btn td-go" data-approve="' + esc(p.username) + '">' + t("approve_btn") + '</button></div>').join("") + '</div>';
  box.querySelectorAll("[data-approve]").forEach(b => b.onclick = async () => { b.disabled = true; await api("/api/teacher/approve", { class_id: CUR_CLASS_ID, username: b.dataset.approve }).catch(() => {}); await loadMyClasses(); refresh(); });
  box.querySelectorAll("[data-reject]").forEach(b => b.onclick = async () => { b.disabled = true; await api("/api/teacher/reject", { class_id: CUR_CLASS_ID, username: b.dataset.reject }).catch(() => {}); refresh(); });
}

// ---- tabs ----
function setTab(name) {
  ROOT.querySelectorAll(".td-tab").forEach(x => { x.classList.toggle("on", x.dataset.tab === name); x.setAttribute("aria-selected", x.dataset.tab === name); });
  ["students", "tests", "class"].forEach(n => $("#tab-" + n).classList.toggle("hidden", n !== name));
  closeDetails();
}
ROOT.querySelectorAll(".td-tab").forEach(b => b.onclick = () => setTab(b.dataset.tab));
function detail(on) { $("#app").classList.toggle("detail", on); }
function closeDetails() {
  detail(false);
  $("#studentOne").classList.add("hidden"); $("#studentsList").classList.remove("hidden");
  $("#testOne").classList.add("hidden"); $("#builder").classList.add("hidden"); $("#testsList").classList.remove("hidden");
}

// ---- students ----
function upFirst(x) { return x.charAt(0).toUpperCase() + x.slice(1); }
function scoreChip(pct) {
  if (pct == null) return '<span class="td-score none">–</span>';
  return '<span class="td-score ' + (pct >= 70 ? "hi" : pct >= 50 ? "mid" : "lo") + '">' + pct + '%</span>';
}
function quizOf(s) { const v = s.videos || {}; return { c: sum(v, "correct"), t: sum(v, "tried") }; }
function renderStudents() {
  const box = $("#studentsList"), list = PROGRESS.students.slice(), sm = PROGRESS.summary || {};
  const c = curClass();
  if (!list.length) {
    box.innerHTML = '<div class="td-card td-code-hero"><h2 class="td-h2" style="margin:0">' + t("no_students_t") + '</h2>' +
      '<div class="td-code">' + esc(c ? c.access_code : "") + '</div><p class="td-sub">' + t("no_students_s") + '</p>' +
      '<div style="margin-top:20px"><button class="td-link" id="addStudentOpen">' + t("or_add_self") + '</button></div>' +
      '<div id="addStudentBox"></div></div>';
    $("#addStudentOpen").onclick = () => renderAddStudent($("#addStudentBox"));
    return;
  }
  // one status line
  let h = '<div class="td-chips">' +
    (sm.active ? '<span class="td-chip sage"><i class="td-live"></i>' + t("active_now", { n: sm.active }) + '</span>' : '<span class="td-chip">' + t("nobody_active") + '</span>') +
    (sm.most_failed ? '<span class="td-chip terra"><i class="td-tri"></i>' + t("hardest_today", { t: "<b>" + esc(TITLES[sm.most_failed.vid] || sm.most_failed.title) + "</b>" }) + '</span>' : "") + '</div>';
  // needs help: low quiz accuracy with enough attempts to mean something
  const help = list.map(s => Object.assign({ q: quizOf(s) }, { s })).filter(x => x.q.t >= 3 && x.q.c / x.q.t < 0.6)
    .sort((a, b) => a.q.c / a.q.t - b.q.c / b.q.t).slice(0, 5);
  if (help.length) {
    h += '<div class="td-sec td-help"><h2 class="td-h2"><i class="td-tri"></i>' + t("needs_help") + '</h2><div class="td-list td-roster">' +
      help.map(x => '<button class="td-row" data-student="' + esc(x.s.name) + '">' + '<span class="td-row-main"><span class="td-row-t">' + esc(x.s.name) +
        '</span><span class="td-row-s">' + t("help_quiz", { c: x.q.c, t: x.q.t }) + '</span></span>' + '<span class="td-pct lo">' + Math.round(x.q.c / x.q.t * 100) + '%</span>' + chev + '</button>').join("") + '</div></div>';
  }
  list.sort((a, b) => (b.last_active || "").localeCompare(a.last_active || ""));
  h += '<div class="td-sec"><div class="td-headrow"><h2 class="td-h2">' + t("roster_h") + '</h2><button class="td-link" id="addStudentOpen">' + t("add_student") + '</button></div>' +
    '<div id="addStudentBox"></div><p class="td-hint">' + t("score_hint") + '</p><div class="td-people">' +
    list.map(s => { const q = quizOf(s); const live = s.last_active && (Date.now() - new Date(s.last_active.replace(" ", "T"))) < 15 * 60000;
      return '<button class="td-stu" data-student="' + esc(s.name) + '"><span class="td-row-main"><span class="td-row-t">' + esc(s.name) +
      '</span><span class="td-row-s">' + (live ? '<i class="td-live"></i>' : "") + ago(s.last_active) + '</span></span>' +
      scoreChip(q.t ? Math.round(q.c / q.t * 100) : null) + '</button>'; }).join("") +
    '</div></div>';
  box.innerHTML = h;
  box.querySelectorAll("[data-student]").forEach(b => b.onclick = () => openStudent(b.dataset.student));
  $("#addStudentOpen").onclick = () => renderAddStudent($("#addStudentBox"));
}
function renderAddStudent(box) {
  if (box.innerHTML) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="td-card" style="margin:0 0 16px;text-align:left">' +
    '<label class="td-lbl" for="asName" style="margin-top:0">' + t("ph_student_name") + '</label><input id="asName" class="field" autocomplete="off">' +
    '<label class="td-lbl" for="asPw">' + t("ph_password") + '</label><input id="asPw" class="field" autocomplete="off">' +
    '<label class="td-lbl" for="asGrade">' + t("student_grade") + '</label><select id="asGrade" class="field"><option value="">' + t("grade_opt") + '</option>' +
    GRADES.map(g => '<option value="' + g + '"' + ((curClass() || {}).grade === g ? " selected" : "") + '>' + t("grade_" + g) + '</option>').join("") + '</select>' +
    '<div id="asErr" class="td-err hidden"></div>' +
    '<div class="td-foot"><button class="td-link" id="asCancel">' + t("cancel") + '</button><button class="btn td-go" id="asSave">' + t("add_student_btn") + '</button></div></div>';
  $("#asName").focus();
  $("#asCancel").onclick = () => box.innerHTML = "";
  $("#asSave").onclick = async () => {
    const err = $("#asErr"); err.classList.add("hidden");
    const username = $("#asName").value.trim(); if (!username) { $("#asName").focus(); return; }
    let j; try { j = await api("/api/teacher/add_student", { class_id: CUR_CLASS_ID, username, password: $("#asPw").value.trim(), grade: $("#asGrade").value }); } catch (e) {}
    if (!j || !j.ok) { err.textContent = j && j.status === "need_password" ? t("need_password_msg") : t("could_not_add_student"); err.classList.remove("hidden"); return; }
    await loadMyClasses(); refresh();
  };
}
let OPEN_STUDENT = "";
function openStudent(name) {
  OPEN_STUDENT = name;
  const s = PROGRESS.students.find(x => x.name === name); if (!s) return;
  const v = s.videos || {}, q = quizOf(s);
  const watched = Object.values(v).filter(x => x.viewed).length;
  const asked = sum(v, "asked") + (s.helper_asked || 0);
  const codes = Object.keys(v);
  let h = backBtn("stBack") + '<div class="td-person"><div><h1 class="td-h1">' + esc(name) + '</h1><p class="td-sub">' + ago(s.last_active) + (s.grade ? " · " + gradeLabel(s.grade) : "") + '</p></div></div>' +
    '<div class="td-tiles">' +
    '<div class="td-tile navy"><div class="td-fact-n">' + (q.t ? Math.round(q.c / q.t * 100) + "%" : "–") + '</div><div class="td-fact-l">' + t("quiz_score") + (q.t ? " (" + q.c + "/" + q.t + ")" : "") + '</div></div>' +
    '<div class="td-tile gold"><div class="td-fact-n">' + watched + '</div><div class="td-fact-l">' + t("lessons_watched") + '</div></div>' +
    '<div class="td-tile sage"><div class="td-fact-n">' + asked + '</div><div class="td-fact-l">' + t("helper_qs") + '</div></div></div>' +
    '<h2 class="td-h2">' + t("lessons_h") + '</h2>';
  if (!codes.length) h += '<p class="td-sub">' + t("no_lessons_yet") + '</p>';
  else h += '<div class="td-list">' + codes.map(code => { const x = v[code]; const bits = [];
      if (x.viewed) bits.push(t("watched_word")); if (x.tried) bits.push(t("quiz_word") + " " + (x.correct || 0) + "/" + x.tried); if (x.asked) bits.push(t(x.asked === 1 ? "asked_word_1" : "asked_word", { n: x.asked }));
      return '<div class="td-row" style="cursor:default"><span class="td-row-main"><span class="td-row-t">' + esc(TITLES[code] || code) + '</span><span class="td-row-s">' + upFirst(bits.join(" · ")) + '</span></span>' + (x.tried ? scoreChip(Math.round((x.correct || 0) / x.tried * 100)) : "") + '</div>'; }).join("") + '</div>';
  h += '<div style="margin-top:32px"><button class="td-link danger" id="stRemove">' + t("remove_student") + '</button></div>';
  const box = $("#studentOne"); box.innerHTML = h; detail(true);
  $("#studentsList").classList.add("hidden"); box.classList.remove("hidden"); window.scrollTo(0, 0);
  $("#stBack").onclick = closeDetails;
  $("#stRemove").onclick = async () => { if (!confirm(t("remove_confirm", { n: name }))) return; await api("/api/teacher/remove_student", { class_id: CUR_CLASS_ID, username: name }).catch(() => {}); closeDetails(); await loadMyClasses(); refresh(); };
}

// ---- tests ----
function whoLabel(a) {
  a = a || {};
  const g = (a.grades || (a.grade ? [a.grade] : [])).map(gradeLabel);
  const who = a.students || [];
  return g.length ? g.join(", ") : who.length > 3 ? t("class_students", { n: who.length }) : who.join(", ");
}
function renderTests() {
  const box = $("#testsList");
  if (!TESTS.length) {
    box.innerHTML = '<div class="td-card td-empty"><h2 class="td-h2" style="margin:0">' + t("no_tests_t") + '</h2><p>' + t("no_tests_s") + '</p><button class="btn td-go" id="newTest">' + t("new_test") + '</button></div>';
  } else {
    const list = TESTS.slice().sort((a, b) => (b.created || "").localeCompare(a.created || ""));
    box.innerHTML = '<div class="td-headrow"><h2 class="td-h2">' + t("tests_h") + '</h2><button class="btn td-go" id="newTest">' + t("new_test") + '</button></div><div class="td-list">' +
      list.map(x => { const bits = [t("submitted_of", { s: x.sub_count, t: x.total })]; if (x.due) bits.push(t("due_on", { d: fmtDate(x.due) }));
        return '<button class="td-row" data-test="' + esc(x.id) + '"><span class="td-testic" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18"><path d="M7 4h10v16H7z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M10 9h4M10 13h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></span><span class="td-row-main"><span class="td-row-t">' + esc(x.title) + '</span><span class="td-row-s">' + esc(whoLabel(x.assign)) + " · " + bits.join(" · ") +
          '</span></span>' + (x.ready && x.average != null ? scoreChip(x.average) : '<span class="td-score none">' + t("waiting") + '</span>') + chev + '</button>'; }).join("") + '</div>';
    box.querySelectorAll("[data-test]").forEach(b => b.onclick = () => openTest(b.dataset.test));
  }
  $("#newTest").onclick = () => openBuilder();
}
let OPEN_TEST = null;
async function openTest(id, keep) {
  OPEN_TEST = id;
  const was = keep ? [...ROOT.querySelectorAll("#testOne [data-row].open")].map(b => b.dataset.row) : [];
  let d; try { d = await (await api("/api/teacher/test/" + encodeURIComponent(id))).json(); } catch (e) { return; }
  if (!d || !d.test) return;
  const st = d.stats || {}, test = d.test;
  let h = backBtn("tBack") + '<h1 class="td-h1">' + esc(test.title) + '</h1><p class="td-sub">' + esc(whoLabel(test.assign)) + (test.due ? " · " + t("due_on", { d: esc(fmtDate(test.due)) }) : "") + '</p>' +
    '<div class="td-tiles two"><div class="td-tile navy"><div class="td-fact-n">' + (st.ready && st.average != null ? st.average + "%" : "–") + '</div><div class="td-fact-l">' + (st.ready ? t("average_lbl") : t("waiting")) + '</div></div>' +
    '<div class="td-tile gold"><div class="td-fact-n">' + (st.sub_count || 0) + "/" + (st.total || 0) + '</div><div class="td-fact-l">' + t("submitted_lbl") + '</div></div></div>';
  const pq = (st.per_question || []);
  if (pq.length) {
    h += '<div class="td-sec"><h2 class="td-h2">' + t("by_question") + '</h2><div class="td-list">' + pq.map((q, i) =>
      '<div class="td-qrow"><div class="td-qrow-t"><span>' + (i + 1) + ". " + esc(q.q) + '</span><span class="td-row-n">' +
      (q.type === "mc" ? (q.answered ? q.correct + "/" + q.answered + " " + t("right_word") : "–") : '<span class="td-muted" style="font-weight:600;font-size:14px">' + t("free_response") + '</span>') + '</span></div>' +
      (q.type === "mc" && q.answered ? '<div class="td-bar' + (q.pct < 60 ? " low" : "") + '"><i style="width:' + (q.pct || 0) + '%"></i></div>' : "") + '</div>').join("") + '</div></div>';
  }
  const rows = d.rows || [];
  if (rows.length) {
    h += '<div class="td-sec"><h2 class="td-h2">' + t("by_student") + '</h2><div class="td-list td-roster">' + rows.map((r, i) => {
      const ans = r.answers || [];
      const got = ans.filter(a => a.correct === true).length, graded = ans.filter(a => a.correct === true || a.correct === false).length;
      // one small mark per question, visible without opening the row: right, wrong, or written
      const marks = r.submitted ? '<span class="td-marks">' + ans.map((a, qi) => {
        const k = a.type === "mc" ? (a.correct ? "ok" : "bad") : "txt";
        return '<span class="td-mark ' + k + '" title="' + esc((qi + 1) + ". " + a.q) + '">' + (qi + 1) + (k === "ok" ? " ✓" : k === "bad" ? " ✗" : " ✎") + '</span>';
      }).join("") + '</span>' : "";
      return '<button class="td-row" data-row="' + i + '"' + (r.submitted ? ' aria-expanded="false"' : ' style="cursor:default" data-pending="1"') + '>' + '<span class="td-row-main"><span class="td-row-t">' + esc(r.student) + '</span><span class="td-row-s">' +
        (r.submitted ? esc(fmtDate(r.at)) + (r.feedback ? " · " + t("td_fb_tag") : "") : t("not_submitted") + (r.due ? " · " + t("due_on", { d: esc(fmtDate(r.due)) }) : "")) + '</span>' + marks + '</span>' +
        (r.submitted && graded ? (p => '<span class="td-pct' + (p < 50 ? " lo" : "") + '">' + p + '%</span>')(Math.round(got / graded * 100)) : "") + (r.submitted ? chev : "") + '</button>' +
        '<div class="td-ans hidden" id="ans' + i + '">' + ans.map((a, qi) => {
          const k = a.type === "mc" ? (a.correct ? "ok" : "bad") : "txt";
          const their = a.answer_text == null || a.answer_text === "" ? t("no_answer_word") : a.answer_text;
          return '<div class="td-ansq ' + k + '"><span class="td-ansic" aria-hidden="true">' + (k === "ok" ? "✓" : k === "bad" ? "✗" : "✎") + '</span><div>' +
            '<div class="td-ansq-t">' + (qi + 1) + ". " + esc(a.q) + '</div>' +
            '<div class="td-ansq-a"><span class="td-muted">' + t("td_their_ans") + '</span> ' + esc(their) + '</div>' +
            (k === "bad" && a.correct_text != null ? '<div class="td-ansq-a"><span class="td-muted">' + t("td_right_ans") + '</span> ' + esc(a.correct_text) + '</div>' : "") +
            '</div></div>';
        }).join("") +
        '<div class="td-fb"><label class="td-lbl" for="fb' + i + '">' + t("td_fb_lbl") + '</label>' +
        '<textarea id="fb' + i + '" class="field td-fb-in" rows="3" maxlength="2000" placeholder="' + esc(t("td_fb_ph")) + '">' + esc((r.feedback || {}).text || "") + '</textarea>' +
        '<div class="td-fb-foot"><span class="td-fb-msg" id="fbm' + i + '">' + (r.feedback ? (r.feedback.seen ? t("td_fb_seen") : t("td_fb_sent")) : "") + '</span>' +
        '<button class="btn td-go" data-fb="' + i + '">' + t("td_fb_send") + '</button></div></div></div>';
    }).join("") + '</div></div>';
  }
  h += '<div style="margin-top:32px"><button class="td-link danger" id="tDelete">' + t("delete_test") + '</button></div>';
  const box = $("#testOne"); box.innerHTML = h; detail(true);
  $("#testsList").classList.add("hidden"); box.classList.remove("hidden"); if (!keep) window.scrollTo(0, 0);
  $("#tBack").onclick = closeDetails;
  box.querySelectorAll("[data-row]").forEach(b => b.onclick = () => { const a = $("#ans" + b.dataset.row); if (!rows[+b.dataset.row].submitted) return; a.classList.toggle("hidden"); b.setAttribute("aria-expanded", !a.classList.contains("hidden")); b.classList.toggle("open", !a.classList.contains("hidden")); });
  box.querySelectorAll("[data-fb]").forEach(b => b.onclick = async () => {
    const i = b.dataset.fb, msg = $("#fbm" + i);
    b.disabled = true;
    let j; try { j = await api("/api/teacher/feedback", { testId: id, student: rows[+i].student, text: $("#fb" + i).value }); } catch (e) {}
    b.disabled = false;
    msg.textContent = j && j.ok ? t("td_fb_sent") : t("trouble");
    msg.classList.toggle("bad", !(j && j.ok));
  });
  was.forEach(i => { const b = box.querySelector('[data-row="' + i + '"]'); if (b) b.click(); });
  $("#tDelete").onclick = async () => { if (!confirm(t("delete_confirm"))) return; await api("/api/teacher/delete_test", { id }).catch(() => {}); closeDetails(); refresh(); };
}

// ---- test builder: 3 steps ----
let B = null;
function openBuilder() {
  B = { step: 1, title: "", questions: [], mode: "grades", grades: [(curClass() || {}).grade].filter(Boolean), students: [], due: "" };
  $("#testsList").classList.add("hidden"); $("#builder").classList.remove("hidden");
  renderBuilder();
}
function readQuestions() {
  // pull the current inputs into B.questions (step 1 only)
  const out = [];
  ROOT.querySelectorAll("#qList .qblock").forEach(b => {
    const q = { type: b.dataset.type, q: b.querySelector(".qtext").value };
    if (q.type === "mc") {
      const rows = [...b.querySelectorAll(".choice-row")];
      q.choices = rows.map(r => r.querySelector(".ctext").value);
      q.answer = rows.findIndex(r => r.querySelector("input[type=radio]").checked);
    }
    out.push(q);
  });
  B.questions = out; B.title = ($("#bTitle") || {}).value ?? B.title;
}
function qHTML(q, i) {
  const id = "q" + i + "_" + Math.random().toString(36).slice(2, 6);
  let h = '<div class="qblock" data-type="' + q.type + '"><div class="qtag"><span>' + (i + 1) + " · " + (q.type === "mc" ? t("mc_tag") : t("text_tag")) + '</span><button class="td-link danger delQ" style="min-height:32px;font-size:14px">' + t("td_del_q") + '</button></div>' +
    '<input type="text" class="qtext" placeholder="' + esc(t("question_ph")) + '" value="' + esc(q.q || "") + '">';
  if (q.type === "mc") {
    h += '<div class="choices">' + (q.choices || ["", ""]).map((c, ci) => '<div class="choice-row"><input type="radio" name="' + id + '" aria-label="' + esc(t("td_tick_correct")) + '"' + (q.answer === ci ? " checked" : "") + '><input type="text" class="ctext" placeholder="' + esc(t("choice_ph")) + " " + (ci + 1) + '" value="' + esc(c) + '"></div>').join("") + '</div>' +
      '<div class="td-foot" style="margin-top:8px"><span class="td-muted" style="font-size:13.5px">' + t("td_tick_correct") + '</span><button class="td-link addChoice" style="min-height:36px">' + t("td_add_choice") + '</button></div>';
  }
  return h + '</div>';
}
function renderBuilder() {
  const steps = [t("step_questions"), t("step_who"), t("step_review")];
  let h = backBtn("bBack") + '<h1 class="td-h1" style="margin-bottom:20px">' + t("new_test") + '</h1><ol class="td-steps">' +
    steps.map((s, i) => '<li class="' + (B.step === i + 1 ? "on" : B.step > i + 1 ? "done" : "") + '"><b>' + (B.step > i + 1 ? "✓" : i + 1) + '</b><span>' + s + '</span></li>').join("") + '</ol>';
  if (B.step === 1) {
    h += '<label class="td-lbl" for="bTitle" style="margin-top:0">' + t("test_title_lbl") + '</label><input id="bTitle" class="field" placeholder="' + esc(t("test_title_ph")) + '" value="' + esc(B.title) + '">' +
      '<div id="qList" style="margin-top:20px">' + B.questions.map(qHTML).join("") + '</div>' +
      '<div class="td-add"><button class="btn td-quiet" id="addMc">' + t("td_add_mc") + '</button><button class="btn td-quiet" id="addText">' + t("td_add_text") + '</button></div>';
  } else if (B.step === 2) {
    const names = PROGRESS.students.map(s => s.name).filter(Boolean);
    h += '<div class="td-checks" role="radiogroup" style="margin-bottom:20px">' +
      '<label class="td-check"><input type="radio" name="bMode" value="grades"' + (B.mode === "grades" ? " checked" : "") + '>' + t("td_assign_grades") + '</label>' +
      '<label class="td-check"><input type="radio" name="bMode" value="students"' + (B.mode === "students" ? " checked" : "") + '>' + t("td_assign_students") + '</label></div>' +
      '<div class="td-checks">' + (B.mode === "grades"
        ? GRADES.map(g => '<label class="td-check"><input type="checkbox" class="bPick" value="' + g + '"' + (B.grades.includes(g) ? " checked" : "") + '>' + t("grade_" + g) + '</label>').join("")
        : (names.length ? names.map(n => '<label class="td-check"><input type="checkbox" class="bPick" value="' + esc(n) + '"' + (B.students.includes(n) ? " checked" : "") + '>' + esc(n) + '</label>').join("") : '<p class="td-sub">' + t("no_students_s") + '</p>')) + '</div>' +
      '<label class="td-lbl" for="bDue" style="margin-top:28px">' + t("due_lbl") + '</label><input id="bDue" type="date" class="field" style="max-width:240px" value="' + esc(B.due) + '">';
  } else {
    const who = B.mode === "grades" ? B.grades.map(gradeLabel).join(", ") : B.students.join(", ");
    h += '<div class="td-card"><h2 class="td-h2">' + esc(B.title) + '</h2><p class="td-sub">' + t("review_who") + (LANG === "fr" ? "\u00a0: " : ": ") + esc(who) + (B.due ? " · " + t("due_on", { d: esc(fmtDate(B.due)) }) : "") + '</p>' +
      '<ol class="td-review" style="margin:16px 0 0;padding-left:20px">' + B.questions.map(q => '<li>' + esc(q.q) + (q.type === "mc" ? ' <span class="td-muted">— ' + esc(q.choices[q.answer]) + '</span>' : "") + '</li>').join("") + '</ol></div>';
  }
  h += '<div id="bErr" class="td-err hidden"></div><div class="td-foot">' +
    (B.step > 1 ? '<button class="td-link" id="bPrev">' + t("back") + '</button>' : '<span></span>') +
    '<button class="btn td-go" id="bNext">' + (B.step === 3 ? t("create_test_btn") : t("next")) + '</button></div>';
  const box = $("#builder"); box.innerHTML = h; detail(true); window.scrollTo(0, 0);
  $("#bBack").onclick = () => { B = null; closeDetails(); };
  if (B.step === 1) {
    if (!B.questions.length) { B.questions.push({ type: "mc", q: "", choices: ["", ""], answer: -1 }); $("#qList").innerHTML = B.questions.map(qHTML).join(""); }
    $("#addMc").onclick = () => { readQuestions(); B.questions.push({ type: "mc", q: "", choices: ["", ""], answer: -1 }); renderBuilder(); };
    $("#addText").onclick = () => { readQuestions(); B.questions.push({ type: "text", q: "" }); renderBuilder(); };
    $("#qList").onclick = e => {
      const blk = e.target.closest(".qblock"); if (!blk) return;
      const i = [...ROOT.querySelectorAll("#qList .qblock")].indexOf(blk);
      if (e.target.closest(".delQ")) { readQuestions(); B.questions.splice(i, 1); renderBuilder(); }
      if (e.target.closest(".addChoice")) { readQuestions(); B.questions[i].choices.push(""); renderBuilder(); }
    };
  }
  if (B.step === 2) {
    box.querySelectorAll("input[name=bMode]").forEach(r => r.onchange = () => { readWho(); B.mode = r.value; renderBuilder(); });
  }
  if ($("#bPrev")) $("#bPrev").onclick = () => { if (B.step === 2) readWho(); B.step--; renderBuilder(); };
  $("#bNext").onclick = async () => {
    const err = $("#bErr"); err.classList.add("hidden");
    const fail = m => { err.textContent = m; err.classList.remove("hidden"); };
    if (B.step === 1) {
      readQuestions();
      B.title = B.title.trim();
      const qs = B.questions.map(q => Object.assign({}, q, { q: (q.q || "").trim() })).filter(q => q.q);
      if (!B.title) return fail(t("err_title"));
      if (!qs.length) return fail(t("err_noq"));
      for (const q of qs) if (q.type === "mc") {
        const kept = q.choices.map((c, i) => ({ c: c.trim(), i })).filter(x => x.c);
        if (kept.length < 2) return fail(t("err_choices"));
        const ans = kept.findIndex(x => x.i === q.answer);
        if (ans < 0) return fail(t("err_correct"));
        q.choices = kept.map(x => x.c); q.answer = ans;
      }
      B.questions = qs; B.step = 2; return renderBuilder();
    }
    if (B.step === 2) {
      readWho();
      if (!(B.mode === "grades" ? B.grades.length : B.students.length)) return fail(t("err_who"));
      B.step = 3; return renderBuilder();
    }
    const btn = $("#bNext"); btn.disabled = true;
    let j; try { j = await api("/api/teacher/create_test", { title: B.title, questions: B.questions,
      grades: B.mode === "grades" ? B.grades : [], students: B.mode === "students" ? B.students : [], due: B.due }); } catch (e) {}
    btn.disabled = false;
    if (!j || !j.ok) return fail((j && j.error) || t("err_create"));
    B = null; closeDetails(); await refresh();
  };
}
function readWho() {
  const picks = [...ROOT.querySelectorAll(".bPick:checked")].map(c => c.value);
  if (B.mode === "grades") B.grades = picks; else B.students = picks;
  const d = $("#bDue"); if (d) B.due = d.value;
}

// ---- class ----
/* Class rules: how high a quiz score has to be for an award, and how much the mini
   games can be played (plays are earned by passing quizzes and reaching new ranks). */
async function renderRules(c) {
  const box = $("#rulesBox"); if (!box) return;
  const j = await api("/api/teacher/class_rules", { class_id: c.id }).catch(() => null);
  if (!j || !j.ok || CUR_CLASS_ID !== c.id) return;
  const R = j.rules, D = j.defaults || {};
  const DK = { pass_pct: "pass_pct", games_on: "games_on", plays_award: "plays_per_award", plays_rank: "plays_per_rank", daily_cap: "daily_play_cap" };
  // the recommended value is labelled in each list, so a teacher can always find their way back
  const isDef = (key, o) => String(D[DK[key]]) === String(o);
  const sel = (key, opts, fmt0) => { const fmt = o => fmt0(o) + (isDef(key, o) ? " " + t("td_default") : ""); return '<label class="td-rule"><span>' + t("td_" + key) + '</span><select data-rule="' + key + '">' +
    opts.map(o => '<option value="' + o + '"' + (String(R[key]) === String(o) ? " selected" : "") + '>' + fmt(o) + '</option>').join("") + '</select></label>'; };
  box.innerHTML = '<h2 class="td-h2">' + t("td_rules_h") + '</h2><p class="td-sub">' + t("td_rules_s") + '</p><div class="td-rule-grid">' +
    sel("pass_pct", [60, 70, 80, 90, 100], o => o + "%") +
    sel("games_on", ["true", "false"], o => t(o === "true" ? "td_games_on_y" : "td_games_on_n")) +
    sel("plays_award", [0, 1, 2, 3], o => String(o)) +
    sel("plays_rank", [0, 1, 3, 5], o => String(o)) +
    sel("daily_cap", [3, 5, 10, 15, 20], o => String(o)) +
    '</div><div class="td-rule-acts"><button class="td-link" id="rulesReset">' + t("td_rules_reset") + '</button>' +
    ((MY_CLASSES || []).length > 1 ? '<button class="td-link" id="rulesAll">' + t("td_rules_all") + '</button>' : "") +
    '</div><p class="td-rule-msg" id="rulesMsg" aria-live="polite"></p>';
  const flash = ok => { const m = $("#rulesMsg"); m.textContent = ok ? t("td_saved") : t("trouble"); clearTimeout(m._t); m._t = setTimeout(() => m.textContent = "", 1800); };
  $("#rulesReset").onclick = async () => { const r = await api("/api/teacher/class_rules", { class_id: c.id, reset: true }).catch(() => null); await renderRules(c); flash(r && r.ok); };
  if ($("#rulesAll")) $("#rulesAll").onclick = async () => {
    if (!confirm(t("td_rules_all_q"))) return;
    const r = await api("/api/teacher/class_rules", { class_id: c.id, apply_all: true }).catch(() => null); flash(r && r.ok);
  };
  // the UI keys are short; the server's keys are the long names
  const MAP = { pass_pct: "pass_pct", games_on: "games_on", plays_award: "plays_per_award", plays_rank: "plays_per_rank", daily_cap: "daily_play_cap" };
  const sv = { pass_pct: R.pass_pct, games_on: String(R.games_on), plays_award: R.plays_per_award, plays_rank: R.plays_per_rank, daily_cap: R.daily_play_cap };
  box.querySelectorAll("select").forEach(s => { s.value = String(sv[s.dataset.rule]); s.onchange = async () => {
    const v = s.dataset.rule === "games_on" ? s.value === "true" : +s.value;
    const r = await api("/api/teacher/class_rules", { class_id: c.id, rules: { [MAP[s.dataset.rule]]: v } }).catch(() => null);
    flash(r && r.ok);
  }; });
  box.querySelectorAll("[data-rule=plays_award],[data-rule=plays_rank],[data-rule=daily_cap]").forEach(s => s.closest(".td-rule").classList.toggle("off", !R.games_on));
  box.querySelector("[data-rule=games_on]").addEventListener("change", e => box.querySelectorAll("[data-rule=plays_award],[data-rule=plays_rank],[data-rule=daily_cap]").forEach(s => s.closest(".td-rule").classList.toggle("off", e.target.value !== "true")));
}
function renderClassInfo() {
  const c = curClass(), box = $("#classInfo"); if (!c) { box.innerHTML = ""; return; }
  const act = (id, label, sub) => '<button class="td-row" id="' + id + '"><span class="td-row-main"><span class="td-row-t">' + label + '</span>' + (sub ? '<span class="td-row-s">' + sub + '</span>' : "") + '</span>' + chev + '</button>';
  box.innerHTML = '<div class="td-list">' + act("showCode", t("show_code"), t("no_students_s")) + act("regen", t("new_code")) +
    act("anotherClass", t("another_class")) + act("inviteTeacher", t("td_invite")) + '</div>' +
    '<div id="anotherBox"></div>' +
    '<div class="td-rules" id="rulesBox"></div>';
  $("#showCode").onclick = () => showFullCode(c);
  $("#regen").onclick = async () => {
    if (!confirm(t("regenerate_confirm"))) return;
    const j = await api("/api/teacher/regenerate_code", { class_id: CUR_CLASS_ID }).catch(() => null);
    if (j && j.ok) { c.access_code = j.access_code; renderClassInfo(); renderStudents(); renderBanner(); }
  };
  renderRules(c);
  // teacher accounts are invite-only: a one-time code for a colleague
  $("#inviteTeacher").onclick = async () => {
    const b = $("#anotherBox");
    const j = await api("/api/teacher/invite", {}).catch(() => null);
    if (!j || !j.ok) { b.innerHTML = '<p class="td-err">' + t("trouble") + '</p>'; return; }
    b.innerHTML = '<div class="td-card td-invite"><div class="td-fact-l">' + t("td_invite_lbl") + '</div><div class="td-code">' + esc(j.code) + '</div>' +
      '<p class="td-sub">' + t("td_invite_s", { d: esc(fmtDate(j.expires.slice(0, 10))) }) + '</p></div>';
  };
  $("#anotherClass").onclick = () => { const b = $("#anotherBox"); if (b.innerHTML) { b.innerHTML = ""; return; } b.innerHTML = '<div class="td-card"></div>'; renderClassForm(b.firstChild, () => b.innerHTML = ""); };
}
$("#fullCode").onclick = () => $("#fullCode").classList.add("hidden");
document.addEventListener("keydown", e => { if (e.key === "Escape") $("#fullCode").classList.add("hidden"); });


// the language picker in the top bar changed: reload the words, then redraw whatever is open
async function relang() {
  await initLang(); await loadTitles();
  if (B && !$("#builder").classList.contains("hidden")) { if (B.step === 1) readQuestions(); else if (B.step === 2) readWho(); renderAll(); renderBuilder(); return; }
  renderAll();
  if (!$("#studentOne").classList.contains("hidden")) openStudent(OPEN_STUDENT);
  else if (!$("#testOne").classList.contains("hidden") && OPEN_TEST) openTest(OPEN_TEST, true);
}
window.TDash = { relang, open: () => boot(), refresh: () => refresh().then(() => { if (OPEN_TEST && !$("#testOne").classList.contains("hidden")) openTest(OPEN_TEST, true); }), openTest: id => { setTab("tests"); openTest(id); } };
})();
