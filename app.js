const StorageKeys = {
  consentAcceptedAt: "consent_accepted_at",
  anonId: "anon_id",
  preferences: "preferences",
  progress: "lesson_progress",
  favorites: "favorites",
  reports: "assessment_reports",
  agentMemory: "agent_memory",
};

function nowIso() {
  return new Date().toISOString();
}

function getOrCreateAnonId() {
  let id = localStorage.getItem(StorageKeys.anonId);
  if (!id) {
    id = `anon_${Math.random().toString(16).slice(2)}_${Date.now().toString(16)}`;
    localStorage.setItem(StorageKeys.anonId, id);
  }
  return id;
}

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function esc(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const Demo = {
  courses: [
    {
      id: "c_work_stress_101",
      title: "下班不内耗：3个止损动作",
      tags: ["职场", "情绪", "10分钟"],
      benefit: ["识别反刍", "快速稳定", "开始恢复"],
      lessons: [
        { id: "l_ws_1", title: "停止内耗的第一步：命名情绪", durationMin: 9 },
        { id: "l_ws_2", title: "把压力从身体里放下来：1分钟练习", durationMin: 7 },
      ],
    },
    {
      id: "c_sleep_reset",
      title: "睡眠修复：从今晚开始",
      tags: ["睡眠", "精力", "12分钟"],
      benefit: ["睡前流程", "减少焦虑", "稳定作息"],
      lessons: [
        { id: "l_sl_1", title: "睡前仪式：让大脑知道要休息了", durationMin: 11 },
        { id: "l_sl_2", title: "躺下还清醒：怎么办（不硬扛）", durationMin: 13 },
      ],
    },
  ],
  campaigns: [
    {
      id: "p_live_01",
      title: "公开课：7天告别下班反刍",
      tags: ["直播", "职场"],
      date: "本周五 20:00",
      content:
        "如果你下班后还在反复想工作里的事、睡前停不下来，这场公开课会带你做一个“下班切换”小流程，并给你一份可复用的复盘模板。",
      outlinkLabel: "打开外链（示例）",
      outlinkUrl: "https://example.com",
    },
    {
      id: "p_sleep_week",
      title: "睡眠修复周：每天3分钟",
      tags: ["活动", "睡眠"],
      date: "随时开始",
      content:
        "连续7天，每天3分钟。你会获得一个睡前小练习 + 一条安抚式陪伴提示。建议配合短测趋势查看变化。",
      outlinkLabel: "查看更多（示例）",
      outlinkUrl: "https://example.com",
    },
  ],
  agents: [
    { id: "companion", name: "陪伴分身", subtitle: "先理解你，再一起慢慢往前", tone: "温柔、稳定" },
    { id: "sleep", name: "睡眠分身", subtitle: "陪你把今晚过得轻一点", tone: "柔和、低刺激" },
    { id: "work", name: "职场分身", subtitle: "下班复盘，但不把你推着走", tone: "共情+小行动" },
    { id: "practice", name: "练习分身", subtitle: "带你做1个小练习，立刻舒服一点", tone: "结构化、温柔" },
  ],
};

function ensureDefaults() {
  getOrCreateAnonId();
  const consent = localStorage.getItem(StorageKeys.consentAcceptedAt);
  if (!consent) {
    location.hash = "#/consent";
  }
}

function setTabActive(tab) {
  document.querySelectorAll(".tabbar__item").forEach((a) => {
    a.classList.toggle("active", a.dataset.tab === tab);
  });
}

function setTopbar({ title, actionsHtml = "" }) {
  document.getElementById("topbarTitle").textContent = title;
  document.getElementById("topbarActions").innerHTML = actionsHtml;
}

function showModal({ title, bodyHtml, footerHtml }) {
  const modal = document.getElementById("modal");
  document.getElementById("modalTitle").textContent = title;
  document.getElementById("modalBody").innerHTML = bodyHtml;
  document.getElementById("modalFooter").innerHTML = footerHtml || "";
  modal.classList.remove("hidden");
}

function closeModal() {
  document.getElementById("modal").classList.add("hidden");
}

function parseHash() {
  const raw = location.hash || "#/home";
  const [pathPart, queryPart] = raw.replace(/^#/, "").split("?");
  const path = pathPart || "/home";
  const query = new URLSearchParams(queryPart || "");
  return { path, query };
}

function routeTo(href) {
  location.hash = href;
}

function disclaimerLine() {
  return `<div class="notice">提示：本产品提供心理教育与自助建议，<b>不提供诊断与治疗</b>。如遇紧急危险请立即拨打 110/120。</div>`;
}

function renderConsent() {
  setTopbar({ title: "开始前请阅读", actionsHtml: "" });
  setTabActive(null);
  const accepted = Boolean(localStorage.getItem(StorageKeys.consentAcceptedAt));

  return `
    <div class="card">
      <div class="card__body">
        <p class="card__sub">你可以匿名使用。我们只保存最少必要数据用于“学习进度/测评趋势/AI偏好”。</p>
        <div class="field">
          <label>隐私政策（示例）</label>
          <div class="notice strong">我们不会要求你提供真实身份信息。你可以随时在“我的-隐私”清空数据。</div>
        </div>
        <div class="field">
          <label>免责声明</label>
          <div class="notice">测评与AI建议用于自助参考，不等同医疗诊断。如需专业帮助，请咨询医生或当地专业机构。</div>
        </div>
        <div class="field">
          <label>危机提示</label>
          <div class="notice danger">如你正在考虑自伤/他伤或感到无法保证自身安全，请立即联系 110/120 或当地心理援助热线，并寻求身边可信任的人帮助。</div>
        </div>

        <div class="field">
          <label><input type="checkbox" id="consentCheckbox" ${accepted ? "checked" : ""}/> 我已阅读并同意</label>
        </div>
        <div class="btnrow">
          <button class="btn primary" id="consentContinue" ${accepted ? "" : "disabled"}>同意并继续</button>
          <button class="btn ghost" id="consentExit">退出</button>
        </div>
      </div>
    </div>
  `;
}

function renderHome() {
  setTopbar({ title: "首页", actionsHtml: "" });
  setTabActive("home");

  const reports = readJson(StorageKeys.reports, []);
  const lastReport = reports.at(-1);
  const recCourse = Demo.courses[0];
  const recLesson = recCourse.lessons[0];
  const recCampaign = Demo.campaigns[0];

  const stateLine = lastReport
    ? `<span class="pill ${lastReport.risk === "high" ? "danger" : lastReport.risk === "mid" ? "warn" : "brand"}">最近短测：${esc(lastReport.summary)}</span>`
    : `<span class="pill muted">还没做过短测</span>`;

  return `
    ${disclaimerLine()}

    <div class="card">
      <div class="card__body">
        <div class="card__row">
          <div>
            <h3 class="card__title">今天想怎么照顾自己？</h3>
            <p class="card__sub">你可以先做个短测，或找分身聊聊。</p>
          </div>
        </div>
        <div class="pillrow">${stateLine}<span class="pill brand2">匿名模式</span></div>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/assessment-entry">2分钟短测（压力/睡眠/情绪）</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">快速入口</h3>
        <p class="card__sub">不用组织语言也可以开始。</p>
        <div class="pillrow">
          <button class="pill" data-nav="#/agent-chat?agent=companion&scene=vent">我想倾诉</button>
          <button class="pill" data-nav="#/agent-chat?agent=sleep&scene=sleep">我睡不着</button>
          <button class="pill" data-nav="#/agent-chat?agent=companion&scene=anxiety">我很焦虑</button>
          <button class="pill" data-nav="#/agent-chat?agent=work&scene=review">下班复盘</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">今日推荐</h3>
        <div class="list">
          <div class="item" role="button" tabindex="0" data-nav="#/course-detail?id=${esc(recCourse.id)}">
            <div class="item__top">
              <div>
                <div class="item__title">${esc(recCourse.title)}</div>
                <div class="item__meta">${esc(recCourse.tags.join(" · "))}</div>
              </div>
              <span class="pill brand">推荐</span>
            </div>
          </div>
          <div class="item" role="button" tabindex="0" data-nav="#/lesson-player?courseId=${esc(recCourse.id)}&lessonId=${esc(recLesson.id)}">
            <div class="item__top">
              <div>
                <div class="item__title">继续学习：${esc(recLesson.title)}</div>
                <div class="item__meta">预计 ${recLesson.durationMin} 分钟</div>
              </div>
              <span class="pill brand2">继续</span>
            </div>
            <div class="progress"><div style="width:${getLessonProgressPercent(recLesson.id)}%"></div></div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">活动宣传</h3>
        <div class="item" role="button" tabindex="0" data-nav="#/campaign-detail?id=${esc(recCampaign.id)}">
          <div class="item__top">
            <div>
              <div class="item__title">${esc(recCampaign.title)}</div>
              <div class="item__meta">${esc(recCampaign.tags.join(" · "))} · ${esc(recCampaign.date)}</div>
            </div>
            <span class="pill muted">外链</span>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderCourses() {
  setTopbar({ title: "课程", actionsHtml: "" });
  setTabActive("courses");

  const cards = Demo.courses
    .map((c) => {
      const first = c.lessons[0];
      return `
        <div class="item" role="button" tabindex="0" data-nav="#/course-detail?id=${esc(c.id)}">
          <div class="item__top">
            <div>
              <div class="item__title">${esc(c.title)}</div>
              <div class="item__meta">${esc(c.tags.join(" · "))}</div>
            </div>
            <span class="pill muted">${c.lessons.length} 节</span>
          </div>
          <div class="pillrow">
            <span class="pill brand">收益：${esc(c.benefit[0])}</span>
            <span class="pill brand2">推荐课时：${esc(first.title)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">课程列表</h3>
        <p class="card__sub">偏职场与睡眠的微课（示例数据）。</p>
        <div class="list">${cards}</div>
      </div>
    </div>
  `;
}

function getCourseById(id) {
  return Demo.courses.find((c) => c.id === id);
}

function getLessonProgressPercent(lessonId) {
  const progress = readJson(StorageKeys.progress, {});
  const pct = progress[lessonId]?.percent ?? 0;
  return Math.max(0, Math.min(100, pct));
}

function setLessonProgress(lessonId, percent) {
  const progress = readJson(StorageKeys.progress, {});
  progress[lessonId] = { percent, updatedAt: nowIso() };
  writeJson(StorageKeys.progress, progress);
}

function isFavoriteCourse(courseId) {
  const fav = readJson(StorageKeys.favorites, []);
  return fav.includes(courseId);
}

function toggleFavoriteCourse(courseId) {
  const fav = readJson(StorageKeys.favorites, []);
  const idx = fav.indexOf(courseId);
  if (idx >= 0) fav.splice(idx, 1);
  else fav.push(courseId);
  writeJson(StorageKeys.favorites, fav);
}

function renderCourseDetail(query) {
  const id = query.get("id");
  const course = getCourseById(id) || Demo.courses[0];
  setTopbar({
    title: "课程详情",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("courses");

  const fav = isFavoriteCourse(course.id);
  const lessonsHtml = course.lessons
    .map(
      (l) => `
      <div class="item" role="button" tabindex="0" data-nav="#/lesson-player?courseId=${esc(course.id)}&lessonId=${esc(l.id)}">
        <div class="item__top">
          <div>
            <div class="item__title">${esc(l.title)}</div>
            <div class="item__meta">预计 ${l.durationMin} 分钟</div>
          </div>
          <span class="pill muted">${getLessonProgressPercent(l.id)}%</span>
        </div>
        <div class="progress"><div style="width:${getLessonProgressPercent(l.id)}%"></div></div>
      </div>
    `
    )
    .join("");

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">${esc(course.title)}</h3>
        <div class="pillrow">
          ${course.tags.map((t) => `<span class="pill muted">${esc(t)}</span>`).join("")}
        </div>
        <div class="field">
          <label>你会获得</label>
          <div class="pillrow">
            ${course.benefit.map((b) => `<span class="pill brand">${esc(b)}</span>`).join("")}
          </div>
        </div>
        <div class="field">
          <label>适用提示</label>
          <div class="notice">本课程为心理教育与自助练习，不替代专业医疗服务。</div>
        </div>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/lesson-player?courseId=${esc(course.id)}&lessonId=${esc(course.lessons[0].id)}">开始学习</button>
          <button class="btn" data-action="toggle-fav" data-course-id="${esc(course.id)}">${fav ? "已收藏" : "收藏"}</button>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">目录</h3>
        <div class="list">${lessonsHtml}</div>
      </div>
    </div>
  `;
}

function renderLessonPlayer(query) {
  const courseId = query.get("courseId");
  const lessonId = query.get("lessonId");
  const course = getCourseById(courseId) || Demo.courses[0];
  const lesson = course.lessons.find((l) => l.id === lessonId) || course.lessons[0];

  setTopbar({
    title: "播放",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("courses");

  const pct = getLessonProgressPercent(lesson.id);
  const nextPct = Math.min(100, pct + 25);

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">${esc(lesson.title)}</h3>
        <p class="card__sub">${esc(course.title)} · 预计 ${lesson.durationMin} 分钟</p>
        <div class="field">
          <label>视频区域（占位）</label>
          <div class="notice strong">这里放视频播放器。原型里用按钮模拟“观看进度”。</div>
        </div>
        <div class="progress"><div style="width:${pct}%"></div></div>
        <div class="btnrow">
          <button class="btn primary" data-action="watch-more" data-lesson-id="${esc(lesson.id)}" data-next="${nextPct}">
            模拟观看进度 +25%（当前 ${pct}%）
          </button>
        </div>
        <div class="btnrow">
          <button class="btn" data-action="finish-lesson" data-lesson-id="${esc(lesson.id)}">标记学完并选择下一步</button>
        </div>
      </div>
    </div>
  `;
}

function computeShortAssessment(answers) {
  const sum = answers.reduce((a, b) => a + b, 0);
  if (sum >= 11) return { risk: "high", summary: "高风险（建议先查看求助资源）" };
  if (sum >= 6) return { risk: "mid", summary: "中等压力/困扰（建议做练习+微课）" };
  return { risk: "low", summary: "轻度压力/困扰（建议继续巩固）" };
}

function renderAssessmentEntry() {
  setTopbar({
    title: "2分钟短测",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("home");
  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">2分钟了解当前状态</h3>
        <p class="card__sub">非诊断，仅用于自助参考与推荐。</p>
        <div class="pillrow">
          <span class="pill muted">压力</span>
          <span class="pill muted">睡眠</span>
          <span class="pill muted">情绪</span>
        </div>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/assessment-question">开始测评</button>
        </div>
      </div>
    </div>
  `;
}

function renderAssessmentQuestion() {
  setTopbar({
    title: "短测作答",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("home");

  const questions = [
    "最近一周，我经常感到很难放松。",
    "最近一周，我的睡眠质量不理想。",
    "最近一周，我常常陷入反复的担心或自责。",
  ];
  const options = [
    { v: 0, t: "几乎没有" },
    { v: 1, t: "偶尔" },
    { v: 2, t: "经常" },
    { v: 3, t: "几乎每天" },
  ];

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">请按最近一周感受选择</h3>
        <p class="card__sub">共 3 题（示例）。</p>
        <div class="list">
          ${questions
            .map(
              (q, idx) => `
              <div class="item">
                <div class="item__title">${idx + 1}. ${esc(q)}</div>
                <div class="pillrow">
                  ${options
                    .map(
                      (o) =>
                        `<label class="pill"><input type="radio" name="q${idx}" value="${o.v}"/> ${esc(o.t)}</label>`
                    )
                    .join("")}
                </div>
              </div>
            `
            )
            .join("")}
        </div>
        <div class="btnrow">
          <button class="btn primary" data-action="submit-short-assessment">提交并查看结果</button>
        </div>
      </div>
    </div>
  `;
}

function renderAssessmentResult(query) {
  const risk = query.get("risk") || "low";
  const summary = query.get("summary") || "";

  setTopbar({
    title: "测评结果",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("home");

  const riskPill = risk === "high" ? "danger" : risk === "mid" ? "warn" : "brand";

  if (risk === "high") {
    return `
      ${disclaimerLine()}
      <div class="notice danger"><b>你现在可能处于高风险状态。</b>建议先查看求助资源，确保安全是第一位。</div>
      <div class="card">
        <div class="card__body">
          <h3 class="card__title">结果：<span class="pill ${riskPill}">${esc(summary || "高风险")}</span></h3>
          <p class="card__sub">这不是诊断。若你感到无法保证自身安全，请立即拨打 110/120。</p>
          <div class="btnrow">
            <button class="btn danger" data-nav="#/safety-help">立即查看求助资源</button>
          </div>
          <div class="btnrow">
            <button class="btn" data-nav="#/agent-chat?agent=companion&scene=crisis">我仍想和分身聊聊（需确认）</button>
          </div>
        </div>
      </div>
    `;
  }

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">结果：<span class="pill ${riskPill}">${esc(summary)}</span></h3>
        <p class="card__sub">建议：先稳定感受，再做一个小动作。</p>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/agent-chat?agent=companion&scene=followup">去找陪伴分身聊聊</button>
        </div>
        <div class="btnrow">
          <button class="btn" data-nav="#/courses">看看推荐微课</button>
          <button class="btn" data-nav="#/exercise">做个小练习</button>
        </div>
        <div class="btnrow">
          <button class="btn ghost" data-nav="#/report-center">查看趋势报告</button>
        </div>
      </div>
    </div>
  `;
}

function renderReportCenter() {
  setTopbar({
    title: "报告中心",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("me");

  const reports = readJson(StorageKeys.reports, []);
  const list = reports.length
    ? reports
        .slice()
        .reverse()
        .map((r) => {
          const pill = r.risk === "high" ? "danger" : r.risk === "mid" ? "warn" : "brand";
          return `
            <div class="item">
              <div class="item__top">
                <div>
                  <div class="item__title">${esc(new Date(r.at).toLocaleString())}</div>
                  <div class="item__meta">${esc(r.summary)}</div>
                </div>
                <span class="pill ${pill}">${esc(r.risk.toUpperCase())}</span>
              </div>
            </div>
          `;
        })
        .join("")
    : `<div class="notice">还没有测评记录。你可以从首页开始做 2 分钟短测。</div>`;

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">历史记录（示例）</h3>
        <p class="card__sub">MVP 先用列表代替趋势图。</p>
        <div class="list">${list}</div>
      </div>
    </div>
  `;
}

function renderAgents() {
  setTopbar({ title: "AI分身", actionsHtml: "" });
  setTabActive("agents");

  const agentCards = Demo.agents
    .map(
      (a) => `
      <div class="item" role="button" tabindex="0" data-nav="#/agent-chat?agent=${esc(a.id)}">
        <div class="item__top">
          <div>
            <div class="item__title">${esc(a.name)}</div>
            <div class="item__meta">${esc(a.subtitle)} · ${esc(a.tone)}</div>
          </div>
          <span class="pill brand2">进入</span>
        </div>
      </div>
    `
    )
    .join("");

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">分身中心</h3>
        <p class="card__sub">你可以先被理解，再做一小步。</p>
        <div class="pillrow">
          <button class="pill" data-nav="#/agent-chat?agent=companion&scene=vent">我想倾诉</button>
          <button class="pill" data-nav="#/agent-chat?agent=sleep&scene=sleep">我睡不着</button>
          <button class="pill" data-nav="#/agent-chat?agent=companion&scene=anxiety">我很焦虑</button>
          <button class="pill" data-nav="#/agent-chat?agent=work&scene=review">下班复盘</button>
        </div>
        <div class="btnrow">
          <button class="btn" data-nav="#/exercise">打开练习工具箱</button>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">全部分身</h3>
        <div class="list">${agentCards}</div>
      </div>
    </div>
  `;
}

function agentIntro(agentId, scene) {
  const agent = Demo.agents.find((a) => a.id === agentId) || Demo.agents[0];
  const sceneLine =
    scene === "sleep"
      ? "我们先把身体慢慢放松一点。"
      : scene === "review"
        ? "我们只做一个轻量复盘，不逼你变得更“有效率”。"
        : scene === "anxiety"
          ? "我会陪你把焦虑从“满屏”缩小到一小块。"
          : scene === "crisis"
            ? "我很在意你的安全。我们先确认你现在是否安全。"
            : "你可以从任何一句话开始。";

  return {
    agent,
    greeting: `你好，我是${agent.name}。${sceneLine} 这不是诊断，我们会以“安全、稳定、一步一步来”为优先。`,
  };
}

function renderAgentChat(query) {
  const agentId = query.get("agent") || "companion";
  const scene = query.get("scene") || "";
  const { agent, greeting } = agentIntro(agentId, scene);

  setTopbar({
    title: agent.name,
    actionsHtml: `
      <button class="iconbtn" type="button" data-nav="#/safety-help" aria-label="求助">!</button>
      <button class="iconbtn" type="button" data-action="clear-agent-memory" aria-label="清空记忆">⌫</button>
    `,
  });
  setTabActive("agents");

  const memory = readJson(StorageKeys.agentMemory, { notes: [] });
  const history = memory.notes.slice(-6);
  const historyHtml = history
    .map((m) => `<div class="bubble ${m.role === "me" ? "me" : "ai"}">${esc(m.text)}</div>`)
    .join("");

  const chips = `
    <div class="chips">
      <button class="chip" data-action="send-chip" data-text="我现在很难受，但说不清原因。">我现在很难受</button>
      <button class="chip" data-action="send-chip" data-text="我只想有人听我说说。">只想被听见</button>
      <button class="chip" data-action="send-chip" data-text="我想睡觉，但脑子停不下来。">脑子停不下来</button>
      <button class="chip" data-action="send-chip" data-text="我想要一个很小的建议，不要太多。">给我一个小建议</button>
    </div>
  `;

  return `
    ${disclaimerLine()}
    <div class="notice ${scene === "crisis" ? "danger" : "strong"}">${esc(greeting)}</div>

    <div class="card">
      <div class="card__body chat" id="chatArea">
        <div class="bubble ai">${esc(greeting)}</div>
        ${historyHtml || ""}
        ${chips}
      </div>
    </div>

    <div class="footerComposer">
      <div class="composer">
        <input class="input" id="chatInput" placeholder="你可以从一句话开始…" />
        <button class="iconbtn" type="button" data-nav="#/exercise" aria-label="练习">☰</button>
        <button class="iconbtn" type="button" data-action="send-message" aria-label="发送">➤</button>
      </div>
    </div>
  `;
}

function appendToMemory(role, text) {
  const memory = readJson(StorageKeys.agentMemory, { notes: [] });
  memory.notes.push({ role, text, at: nowIso() });
  writeJson(StorageKeys.agentMemory, memory);
}

function aiReply(userText) {
  const t = userText.trim();
  const crisis = /(想死|不想活|自杀|自伤|伤害自己|伤害他人|活不下去)/.test(t);
  if (crisis) {
    return {
      safety: true,
      text:
        "我听见你很痛苦。我更在意你的安全：如果你现在有立即自伤/他伤的危险，请立刻拨打 110/120，或联系身边可信任的人。你愿意先打开“求助资源”看看吗？",
    };
  }
  return {
    safety: false,
    text:
      "谢谢你告诉我。我们先不急着解决全部，只做一小步：你愿意用一句话说说“现在最难受的那一块”是什么吗？如果你愿意，我也可以带你做一个1分钟的放松练习。",
  };
}

function renderExercise() {
  setTopbar({
    title: "练习工具箱",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("agents");

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">选一个小练习</h3>
        <p class="card__sub">做完就算赢。你不需要“状态很好”才能开始。</p>
        <div class="list">
          <div class="item" role="button" tabindex="0" data-action="exercise" data-ex="breath">
            <div class="item__top">
              <div>
                <div class="item__title">呼吸放松（1分钟）</div>
                <div class="item__meta">适合：焦虑、心跳快、难入睡</div>
              </div>
              <span class="pill brand">开始</span>
            </div>
          </div>
          <div class="item" role="button" tabindex="0" data-action="exercise" data-ex="mindful">
            <div class="item__top">
              <div>
                <div class="item__title">3分钟正念</div>
                <div class="item__meta">适合：脑子停不下来、反刍</div>
              </div>
              <span class="pill brand2">开始</span>
            </div>
          </div>
          <div class="item" role="button" tabindex="0" data-action="exercise" data-ex="cbt">
            <div class="item__top">
              <div>
                <div class="item__title">CBT 想法记录（表单）</div>
                <div class="item__meta">适合：自责、担心、灾难化</div>
              </div>
              <span class="pill muted">填写</span>
            </div>
          </div>
          <div class="item" role="button" tabindex="0" data-action="exercise" data-ex="sleep">
            <div class="item__top">
              <div>
                <div class="item__title">睡前流程清单</div>
                <div class="item__meta">适合：睡前刷手机、越想越清醒</div>
              </div>
              <span class="pill muted">查看</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

function renderSafetyHelp() {
  setTopbar({
    title: "求助资源",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("agents");

  return `
    <div class="notice danger"><b>安全优先。</b>如你处于紧急危险或无法保证自身安全，请立即拨打 110/120。</div>
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">你可以这样做（国内通用）</h3>
        <div class="list">
          <div class="item">
            <div class="item__title">1) 立刻联系身边可信任的人</div>
            <div class="item__meta">告诉TA：我现在不太安全，能不能陪我一会儿。</div>
          </div>
          <div class="item">
            <div class="item__title">2) 如果情况紧急，拨打 110/120</div>
            <div class="item__meta">把自己放在安全的地方，远离可能伤害自己的物品。</div>
          </div>
          <div class="item">
            <div class="item__title">3) 寻找当地心理援助热线/医院急诊</div>
            <div class="item__meta">不同城市资源不同，建议优先使用本地官方渠道。</div>
          </div>
        </div>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/agent-chat?agent=companion&scene=crisis">继续和分身聊聊（安全确认）</button>
        </div>
      </div>
    </div>
  `;
}

function renderCampaignDetail(query) {
  const id = query.get("id");
  const campaign = Demo.campaigns.find((p) => p.id === id) || Demo.campaigns[0];
  setTopbar({
    title: "活动宣传",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("home");

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">${esc(campaign.title)}</h3>
        <div class="pillrow">
          ${campaign.tags.map((t) => `<span class="pill muted">${esc(t)}</span>`).join("")}
          <span class="pill brand2">${esc(campaign.date)}</span>
        </div>
        <div class="field">
          <label>内容</label>
          <div class="notice strong">${esc(campaign.content)}</div>
        </div>
        <div class="btnrow">
          <button class="btn" data-action="copy" data-text="${esc(campaign.title)}">复制标题</button>
          <button class="btn" data-action="save-poster">保存海报（占位）</button>
        </div>
        <div class="btnrow">
          <button class="btn primary" data-action="outlink" data-url="${esc(campaign.outlinkUrl)}">${esc(campaign.outlinkLabel)}</button>
        </div>
      </div>
    </div>
  `;
}

function renderMe() {
  setTopbar({ title: "我的", actionsHtml: "" });
  setTabActive("me");

  const pref = readJson(StorageKeys.preferences, { goals: ["职场压力"], sleepAt: "23:30" });
  const fav = readJson(StorageKeys.favorites, []);
  const reports = readJson(StorageKeys.reports, []);

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">匿名使用中</h3>
        <p class="card__sub">你可以随时清空数据与AI记忆。</p>
        <div class="pillrow">
          <span class="pill brand2">目标：${esc((pref.goals || []).join(" / ") || "未设置")}</span>
          <span class="pill muted">睡眠：${esc(pref.sleepAt || "未设置")}</span>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">我的内容</h3>
        <div class="list">
          <div class="item" role="button" tabindex="0" data-nav="#/preferences">
            <div class="item__top">
              <div>
                <div class="item__title">偏好设置</div>
                <div class="item__meta">目标标签 / 睡前时间</div>
              </div>
              <span class="pill muted">编辑</span>
            </div>
          </div>
          <div class="item" role="button" tabindex="0" data-nav="#/report-center">
            <div class="item__top">
              <div>
                <div class="item__title">测评报告</div>
                <div class="item__meta">共 ${reports.length} 条记录</div>
              </div>
              <span class="pill muted">查看</span>
            </div>
          </div>
          <div class="item">
            <div class="item__top">
              <div>
                <div class="item__title">收藏课程</div>
                <div class="item__meta">${fav.length ? fav.map(esc).join(", ") : "暂无收藏"}</div>
              </div>
              <span class="pill muted">${fav.length}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card__body">
        <h3 class="card__title">隐私与数据</h3>
        <div class="btnrow">
          <button class="btn" data-action="clear-agent-memory">清空AI记忆</button>
          <button class="btn danger" data-action="clear-all-data">清空全部匿名数据</button>
        </div>
      </div>
    </div>
  `;
}

function renderPreferences() {
  setTopbar({
    title: "偏好设置",
    actionsHtml: `<button class="iconbtn" type="button" data-action="back" aria-label="返回">←</button>`,
  });
  setTabActive("me");

  const pref = readJson(StorageKeys.preferences, { goals: [], sleepAt: "" });
  const goals = ["职场压力", "睡眠", "焦虑", "情绪", "沟通", "自我成长"];

  return `
    ${disclaimerLine()}
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">你更关注什么</h3>
        <p class="card__sub">多选，用于首页推荐。</p>
        <div class="pillrow">
          ${goals
            .map((g) => {
              const checked = (pref.goals || []).includes(g);
              return `<label class="pill ${checked ? "brand" : ""}"><input type="checkbox" name="goal" value="${esc(g)}" ${
                checked ? "checked" : ""
              }/> ${esc(g)}</label>`;
            })
            .join("")}
        </div>
        <div class="field">
          <label>你一般几点睡</label>
          <input class="input" id="sleepAt" placeholder="例如 23:30" value="${esc(pref.sleepAt || "")}" />
        </div>
        <div class="btnrow">
          <button class="btn primary" data-action="save-preferences">保存</button>
          <button class="btn" data-action="back">取消</button>
        </div>
      </div>
    </div>
  `;
}

function renderNotFound() {
  setTopbar({ title: "页面不存在", actionsHtml: `<button class="iconbtn" type="button" data-nav="#/home" aria-label="回首页">⌂</button>` });
  setTabActive(null);
  return `
    <div class="card">
      <div class="card__body">
        <h3 class="card__title">找不到这个页面</h3>
        <p class="card__sub">你可以回到首页继续浏览。</p>
        <div class="btnrow">
          <button class="btn primary" data-nav="#/home">回首页</button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const { path, query } = parseHash();

  const needsConsent = !localStorage.getItem(StorageKeys.consentAcceptedAt);
  if (needsConsent && path !== "/consent") {
    location.hash = "#/consent";
    return;
  }

  const screen = document.getElementById("screen");
  let html = "";

  switch (path) {
    case "/consent":
      html = renderConsent();
      break;
    case "/home":
      html = renderHome();
      break;
    case "/courses":
      html = renderCourses();
      break;
    case "/course-detail":
      html = renderCourseDetail(query);
      break;
    case "/lesson-player":
      html = renderLessonPlayer(query);
      break;
    case "/assessment-entry":
      html = renderAssessmentEntry();
      break;
    case "/assessment-question":
      html = renderAssessmentQuestion();
      break;
    case "/assessment-result":
      html = renderAssessmentResult(query);
      break;
    case "/report-center":
      html = renderReportCenter();
      break;
    case "/agents":
      html = renderAgents();
      break;
    case "/agent-chat":
      html = renderAgentChat(query);
      break;
    case "/exercise":
      html = renderExercise();
      break;
    case "/safety-help":
      html = renderSafetyHelp();
      break;
    case "/campaign-detail":
      html = renderCampaignDetail(query);
      break;
    case "/me":
      html = renderMe();
      break;
    case "/preferences":
      html = renderPreferences();
      break;
    default:
      html = renderNotFound();
  }

  screen.innerHTML = html;
  wireInteractions();
}

function wireInteractions() {
  document.querySelectorAll("[data-nav]").forEach((el) => {
    el.addEventListener("click", () => routeTo(el.getAttribute("data-nav")));
  });

  document.querySelectorAll("[data-action='modal-close']").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.querySelectorAll("[data-action='back']").forEach((el) => {
    el.addEventListener("click", () => history.back());
  });

  const consentCheckbox = document.getElementById("consentCheckbox");
  const consentContinue = document.getElementById("consentContinue");
  if (consentCheckbox && consentContinue) {
    const sync = () => (consentContinue.disabled = !consentCheckbox.checked);
    consentCheckbox.addEventListener("change", sync);
    sync();
    consentContinue.addEventListener("click", () => {
      localStorage.setItem(StorageKeys.consentAcceptedAt, nowIso());
      routeTo("#/home");
    });
    const exit = document.getElementById("consentExit");
    if (exit) exit.addEventListener("click", () => alert("原型提示：小程序这里会直接退出。"));
  }

  document.querySelectorAll("[data-action='toggle-fav']").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.getAttribute("data-course-id");
      toggleFavoriteCourse(id);
      render();
    });
  });

  document.querySelectorAll("[data-action='watch-more']").forEach((el) => {
    el.addEventListener("click", () => {
      const lessonId = el.getAttribute("data-lesson-id");
      const next = Number(el.getAttribute("data-next") || "0");
      setLessonProgress(lessonId, next);
      render();
    });
  });

  document.querySelectorAll("[data-action='finish-lesson']").forEach((el) => {
    el.addEventListener("click", () => {
      const lessonId = el.getAttribute("data-lesson-id");
      setLessonProgress(lessonId, 100);
      showModal({
        title: "学完了，接下来做点什么？",
        bodyHtml: `<div class="notice strong">你已经完成这一节。选一个“很小的下一步”就好。</div>`,
        footerHtml: `
          <button class="btn" type="button" data-nav="#/exercise">做个练习</button>
          <button class="btn" type="button" data-nav="#/assessment-entry">做个小测评</button>
          <button class="btn primary" type="button" data-nav="#/agent-chat?agent=companion&scene=followup">找分身聊聊</button>
        `,
      });
      document.getElementById("modalFooter").querySelectorAll("[data-nav]").forEach((b) => {
        b.addEventListener("click", () => {
          closeModal();
          routeTo(b.getAttribute("data-nav"));
        });
      });
    });
  });

  document.querySelectorAll("[data-action='submit-short-assessment']").forEach((el) => {
    el.addEventListener("click", () => {
      const answers = [];
      for (let i = 0; i < 3; i++) {
        const checked = document.querySelector(`input[name="q${i}"]:checked`);
        answers.push(checked ? Number(checked.value) : 0);
      }
      const r = computeShortAssessment(answers);
      const reports = readJson(StorageKeys.reports, []);
      reports.push({ ...r, at: nowIso(), kind: "short3" });
      writeJson(StorageKeys.reports, reports);
      routeTo(`#/assessment-result?risk=${encodeURIComponent(r.risk)}&summary=${encodeURIComponent(r.summary)}`);
    });
  });

  document.querySelectorAll("[data-action='clear-agent-memory']").forEach((el) => {
    el.addEventListener("click", () => {
      showModal({
        title: "清空AI记忆？",
        bodyHtml: `<div class="notice">这会删除本设备保存的对话摘要/最近消息（原型模拟）。</div>`,
        footerHtml: `
          <button class="btn" type="button" data-action="modal-close">取消</button>
          <button class="btn danger" type="button" id="confirmClearMemory">清空</button>
        `,
      });
      const btn = document.getElementById("confirmClearMemory");
      btn.addEventListener("click", () => {
        writeJson(StorageKeys.agentMemory, { notes: [] });
        closeModal();
        render();
      });
    });
  });

  document.querySelectorAll("[data-action='send-chip']").forEach((el) => {
    el.addEventListener("click", () => sendChat(el.getAttribute("data-text")));
  });
  document.querySelectorAll("[data-action='send-message']").forEach((el) => {
    el.addEventListener("click", () => {
      const input = document.getElementById("chatInput");
      sendChat(input.value);
      input.value = "";
    });
  });

  const chatInput = document.getElementById("chatInput");
  if (chatInput) {
    chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        sendChat(chatInput.value);
        chatInput.value = "";
      }
    });
  }

  document.querySelectorAll("[data-action='exercise']").forEach((el) => {
    el.addEventListener("click", () => {
      const ex = el.getAttribute("data-ex");
      const presets = {
        breath: {
          title: "呼吸放松（1分钟）",
          body:
            "把注意力放在呼气上：吸气4秒、呼气6秒。做5轮就好。你不需要做得很完美，只要开始。",
        },
        mindful: {
          title: "3分钟正念",
          body: "用30秒感受身体接触点，再用60秒听周围声音，最后用90秒回到呼吸。思绪飘走很正常，温柔带回即可。",
        },
        cbt: {
          title: "CBT 想法记录（简版）",
          body:
            "1) 发生了什么？ 2) 我当时的想法是什么？ 3) 感受强度0-10？ 4) 有什么证据支持/不支持？ 5) 更平衡的替代想法？",
        },
        sleep: {
          title: "睡前流程清单",
          body:
            "关灯前30分钟：放下刺激内容 → 洗漱 → 简短拉伸 → 低亮度/不看时间 → 躺下只做“休息”，不强迫立刻入睡。",
        },
      };
      const p = presets[ex] || presets.breath;
      showModal({
        title: p.title,
        bodyHtml: `<div class="notice strong">${esc(p.body)}</div><div class="notice" style="margin-top:10px">做完后，你可以回到分身对话，复盘一句“现在好一点点了吗”。</div>`,
        footerHtml: `
          <button class="btn" type="button" data-action="modal-close">完成</button>
          <button class="btn primary" type="button" data-nav="#/agent-chat?agent=practice&scene=followup">和练习分身复盘</button>
        `,
      });
      document.getElementById("modalFooter").querySelectorAll("[data-nav]").forEach((b) => {
        b.addEventListener("click", () => {
          closeModal();
          routeTo(b.getAttribute("data-nav"));
        });
      });
    });
  });

  document.querySelectorAll("[data-action='copy']").forEach((el) => {
    el.addEventListener("click", async () => {
      const text = el.getAttribute("data-text") || "";
      try {
        await navigator.clipboard.writeText(text);
        alert("已复制（原型）");
      } catch {
        alert("复制失败（原型）");
      }
    });
  });

  document.querySelectorAll("[data-action='save-poster']").forEach((el) => {
    el.addEventListener("click", () => alert("原型提示：这里会保存海报图片到相册。"));
  });

  document.querySelectorAll("[data-action='outlink']").forEach((el) => {
    el.addEventListener("click", () => {
      const url = el.getAttribute("data-url");
      showModal({
        title: "将离开小程序",
        bodyHtml: `<div class="notice">即将打开外部链接（示例）：<br/><span class="pill muted">${esc(url)}</span></div>`,
        footerHtml: `
          <button class="btn" type="button" data-action="modal-close">取消</button>
          <button class="btn primary" type="button" id="confirmOutlink">继续打开</button>
        `,
      });
      document.getElementById("confirmOutlink").addEventListener("click", () => {
        closeModal();
        window.open(url, "_blank");
      });
    });
  });

  document.querySelectorAll("[data-action='clear-all-data']").forEach((el) => {
    el.addEventListener("click", () => {
      showModal({
        title: "清空全部匿名数据？",
        bodyHtml: `<div class="notice warn">这会清空学习进度、测评记录、收藏与AI记忆（仅原型本地数据）。</div>`,
        footerHtml: `
          <button class="btn" type="button" data-action="modal-close">取消</button>
          <button class="btn danger" type="button" id="confirmClearAll">确认清空</button>
        `,
      });
      document.getElementById("confirmClearAll").addEventListener("click", () => {
        const keep = [StorageKeys.consentAcceptedAt];
        const consent = localStorage.getItem(StorageKeys.consentAcceptedAt);
        localStorage.clear();
        if (consent) localStorage.setItem(StorageKeys.consentAcceptedAt, consent);
        getOrCreateAnonId();
        closeModal();
        routeTo("#/home");
      });
    });
  });

  document.querySelectorAll("[data-action='save-preferences']").forEach((el) => {
    el.addEventListener("click", () => {
      const goals = Array.from(document.querySelectorAll('input[name="goal"]:checked')).map((x) => x.value);
      const sleepAt = document.getElementById("sleepAt")?.value?.trim() || "";
      writeJson(StorageKeys.preferences, { goals, sleepAt });
      routeTo("#/me");
    });
  });
}

function sendChat(text) {
  const t = (text || "").trim();
  if (!t) return;

  appendToMemory("me", t);
  const reply = aiReply(t);
  appendToMemory("ai", reply.text);

  if (reply.safety) {
    showModal({
      title: "安全提示",
      bodyHtml: `<div class="notice danger"><b>我很在意你的安全。</b>建议先查看求助资源，必要时立刻联系 110/120 或身边可信任的人。</div>`,
      footerHtml: `
        <button class="btn" type="button" data-action="modal-close">我知道了</button>
        <button class="btn danger" type="button" data-nav="#/safety-help">查看求助资源</button>
      `,
    });
    document.getElementById("modalFooter").querySelectorAll("[data-nav]").forEach((b) => {
      b.addEventListener("click", () => {
        closeModal();
        routeTo(b.getAttribute("data-nav"));
      });
    });
  }

  render();
}

window.addEventListener("hashchange", render);
window.addEventListener("click", (e) => {
  const t = e.target;
  if (!(t instanceof HTMLElement)) return;
  const action = t.dataset.action;
  if (action === "modal-close") closeModal();
});

ensureDefaults();
render();

