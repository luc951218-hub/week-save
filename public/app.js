
/* =========================================================
   核心全域變數與資料初始化
========================================================= */
const FIXED_MONTHLY_BUDGET = 15000;
let currentMonth = new Date();
currentMonth.setDate(1);

let editingFutureId = null;
let currentTab = "home";

let data = JSON.parse(localStorage.getItem("weeklyDiaryData") || "null");
if(!data){
    data = {
        records: [],
        futureExpenses: [],
        savings: [],
        fixedExpenses: [] // 新增固定支出陣列
    };
}
if(!data.fixedExpenses) data.fixedExpenses = [];

let cloudRevision = null, cloudDirty = false, cloudBusy = false, cloudConflict = false, cloudReady = false;
const cloudMetaKey = "weeklyDiaryCloudMetaV3";
try {
    const meta=JSON.parse(localStorage.getItem(cloudMetaKey)||"null");
    if(meta && Number.isSafeInteger(meta.revision)){cloudRevision=meta.revision;cloudDirty=!!meta.dirty;}
} catch {}
function persistLocal(){
    localStorage.setItem("weeklyDiaryData", JSON.stringify(data));
    localStorage.setItem(cloudMetaKey, JSON.stringify({revision:cloudRevision,dirty:cloudDirty}));
}
function cloudStatus(message){
    const el=document.getElementById("cloudSyncStatus");if(el)el.textContent=message;
}
function saveData(){
    cloudDirty=true;persistLocal();
    if(cloudReady&&!cloudConflict)syncCloud();
    else cloudStatus("本機已保存，尚未同步");
}
function validDiary(d){
    return d && typeof d==="object" && ["records","futureExpenses","savings","fixedExpenses"].every(k=>Array.isArray(d[k])&&d[k].every(x=>x&&typeof x==="object"&&/^[a-zA-Z0-9_-]{1,100}$/.test(String(x.id))));
}
async function syncCloud(){
    if(cloudBusy||cloudConflict||!cloudReady||!cloudDirty)return;
    cloudBusy=true;
    let snapshot;
    try{
        snapshot=JSON.stringify(data);
        cloudStatus("同步中…");
        const r=await fetch("/api/data",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({revision:cloudRevision,data:JSON.parse(snapshot)})});
        if(r.status===409){cloudConflict=true;cloudStatus("版本衝突：本機資料保留，請先備份再載入雲端");return;}
        if(r.status===401){cloudStatus("登入已失效，請重新登入；本機資料保留");return;}
        if(!r.ok)throw Error("sync");
        cloudRevision=(await r.json()).revision;
        cloudDirty=JSON.stringify(data)!==snapshot;
        persistLocal();
        cloudStatus(cloudDirty?"尚有變更待同步":"已同步至雲端");
    }catch{cloudStatus("同步未完成，本機資料保留；可重試");}
    finally{cloudBusy=false;}
    if(cloudDirty&&!cloudConflict&&snapshot!==JSON.stringify(data))syncCloud();
}
async function refreshCloud(force=false){
    if(cloudBusy)return;
    if(!force&&cloudReady&&cloudDirty){await syncCloud();return;}
    cloudBusy=true;
    try{
        const r=await fetch("/api/data",{cache:"no-store"});
        if(!r.ok)throw Error("load");
        const remote=await r.json();
        if(remote.data!==null&&!validDiary(remote.data))throw Error("invalid");
        if(!force&&cloudDirty&&cloudRevision!==remote.revision){cloudConflict=true;cloudReady=true;cloudStatus("版本衝突：本機資料保留，請先備份再載入雲端");return;}
        if(!force&&cloudRevision===null&&remote.data!==null&&["records","futureExpenses","savings","fixedExpenses"].some(k=>data[k]?.length)){
            cloudConflict=true;cloudReady=true;cloudStatus("本機已有資料：請先備份，再選擇載入雲端");return;
        }
        if(force||!cloudDirty){
            if(remote.data!==null)data=remote.data;
            else if(force)data={records:[],futureExpenses:[],savings:[],fixedExpenses:[]};
            cloudRevision=remote.revision;cloudDirty=false;cloudConflict=false;
        }
        cloudReady=true;persistLocal();render();
        cloudStatus(cloudDirty?"本機變更待同步":remote.data===null?"雲端尚無資料，可匯入備份或新增記帳":"已與雲端同步");
    }catch{cloudStatus("無法讀取雲端，本機資料保留");}
    finally{cloudBusy=false;}
    if(cloudReady&&cloudDirty&&!cloudConflict)syncCloud();
}
async function loadCloudExplicit(){
    if(!confirm("將下載雲端版本並取代本機資料。請確認已下載本機備份，是否繼續？"))return;
    await refreshCloud(true);
}
async function logoutCloud(){
    if(cloudDirty||cloudBusy){alert("仍有本機變更未同步，請先同步或備份。");return;}
    const r=await fetch("/api/auth/logout",{method:"POST",redirect:"manual"});
    if(r.type==="opaqueredirect"||r.ok){localStorage.removeItem("weeklyDiaryData");localStorage.removeItem(cloudMetaKey);location.replace("/");}
    else alert("登出失敗");
}

/* =========================================================
   日期與數值工具
========================================================= */
function pad(n){ return String(n).padStart(2,"0"); }
function dateKey(date){ return `${date.getFullYear()}-${pad(date.getMonth()+1)}-${pad(date.getDate())}`; }
function parseDate(str){ const [y,m,d] = str.split("-").map(Number); return new Date(y,m-1,d); }
function formatMoney(value){ return "$" + Math.round(value || 0).toLocaleString(); }
function formatDate(date){ return `${date.getMonth()+1}/${date.getDate()}`; }
function monthKey(){ return `${currentMonth.getFullYear()}-${pad(currentMonth.getMonth()+1)}`; }
function diffDays(a,b){
    const A = new Date(a.getFullYear(),a.getMonth(),a.getDate());
    const B = new Date(b.getFullYear(),b.getMonth(),b.getDate());
    return Math.round((B-A)/86400000);
}

function changeMonth(direction){
    currentMonth.setMonth(currentMonth.getMonth() + direction);
    render();
}

function getMonthDays(){
    const y = currentMonth.getFullYear();
    const m = currentMonth.getMonth();
    const days = new Date(y,m+1,0).getDate();
    const res = [];
    for(let i=1; i<=days; i++) res.push(new Date(y,m,i));
    return res;
}

function getWeeks(){
    const days = getMonthDays();
    const weeks = [];
    for(let i=0; i<days.length; i+=7){
        const weekDays = days.slice(i,i+7);
        weeks.push({
            index: weeks.length + 1,
            start: weekDays[0],
            end: weekDays[weekDays.length-1],
            days: weekDays
        });
    }
    return weeks;
}

function getWeekByDate(date){
    const weeks = getWeeks();
    return weeks.find(w => date >= w.start && date <= w.end) || weeks[0];
}

/* =========================================================
   固定支出 (Fixed Expenses) 相關計算
========================================================= */
function getTotalFixedExpenses(){
    return (data.fixedExpenses || []).reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function getNetMonthlyBudget(){
    return Math.max(0, FIXED_MONTHLY_BUDGET - getTotalFixedExpenses());
}

/* =========================================================
   支出與未來花費統計
========================================================= */
function getRecordsForMonth(){
    const key = monthKey();
    return (data.records || []).filter(r => String(r.date || "").startsWith(key));
}

function getSpentOnDate(date){
    const key = typeof date === "string" ? date : dateKey(date);
    return (data.records || [])
        .filter(r => r.date === key)
        .reduce((sum, r) => sum + Number(r.amount || 0), 0);
}

function getSpentForWeek(week){
    return week.days.reduce((sum, d) => sum + getSpentOnDate(d), 0);
}

function getFutureForMonth(){
    const key = monthKey();
    return (data.futureExpenses || []).filter(item => String(item.date || "").startsWith(key));
}

function v2FutureSpentForItem(item){
    const sameDayItems = getFutureForMonth()
        .filter(x => x.date === item.date)
        .sort((a,b) => String(a.id).localeCompare(String(b.id)));

    let available = getSpentOnDate(item.date);
    for(const x of sameDayItems){
        const total = Number(x.total || 0);
        const used = Math.max(0, Math.min(total, available));
        if(x.id === item.id) return used;
        available = Math.max(0, available - total);
    }
    return 0;
}

function futureRemainingForItem(item){
    const total = Number(item.total || 0);
    const spent = v2FutureSpentForItem(item);
    return Math.max(0, total - spent);
}

function getFutureReservedTotal(){
    return getFutureForMonth().reduce((sum, item) => sum + futureRemainingForItem(item), 0);
}

/* =========================================================
   預算分配核心邏輯 (整合 V2 與固定支出扣減)
========================================================= */
function v2BaseDailyBudget(){
    const days = getMonthDays();
    return days.length ? (getNetMonthlyBudget() / days.length) : 0;
}

function isCurrentViewingMonth(){
    const now = new Date();
    return now.getFullYear() === currentMonth.getFullYear() && now.getMonth() === currentMonth.getMonth();
}

function getCurrentFocusDate(){
    if(isCurrentViewingMonth()) return new Date();
    return getMonthDays()[0];
}

function v2SpentBeforeDate(date){
    const targetKey = dateKey(date);
    return getRecordsForMonth().reduce((sum, r) => {
        return r.date < targetKey ? sum + Number(r.amount || 0) : sum;
    }, 0);
}

function v2SpentThroughDate(date){
    const targetKey = dateKey(date);
    return getRecordsForMonth().reduce((sum, r) => {
        return r.date <= targetKey ? sum + Number(r.amount || 0) : sum;
    }, 0);
}

function v2DailyAllowance(date){
    const days = getMonthDays();
    const dKey = dateKey(date);
    const index = days.findIndex(d => dateKey(d) === dKey);
    if(index < 0) return 0;

    const base = v2BaseDailyBudget();
    const spentBefore = v2SpentBeforeDate(date);
    const baseAllowedBefore = base * index;
    const accumulatedOverage = Math.max(0, spentBefore - baseAllowedBefore);

    if(accumulatedOverage <= 0) return base;

    const remainingBudget = Math.max(0, getNetMonthlyBudget() - spentBefore);
    const remainingDays = days.length - index;
    return remainingDays > 0 ? Math.min(base, remainingBudget / remainingDays) : 0;
}

function futureReserveForDate(date){
    const days = getMonthDays();
    const today = getCurrentFocusDate();
    const todayK = dateKey(today);
    const targetK = dateKey(date);

    const startIdx = days.findIndex(d => dateKey(d) === todayK);
    const idx = days.findIndex(d => dateKey(d) === targetK);
    if(idx < 0 || startIdx < 0 || idx < startIdx) return 0;

    let reserve = 0;
    getFutureForMonth().forEach(item => {
        const eventDate = parseDate(item.date);
        const eventIdx = days.findIndex(d => dateKey(d) === dateKey(eventDate));
        if(eventIdx < startIdx || eventIdx < idx) return;
        const rem = futureRemainingForItem(item);
        const daysToEvent = eventIdx - startIdx + 1;
        if(daysToEvent > 0) reserve += rem / daysToEvent;
    });
    return reserve;
}

function freeDailyAllowanceWithFuture(date){
    const base = v2DailyAllowance(date);
    const days = getMonthDays();
    const today = getCurrentFocusDate();
    const idx = days.findIndex(d => dateKey(d) === dateKey(date));
    const todayIdx = days.findIndex(d => dateKey(d) === dateKey(today));
    if(idx < 0 || todayIdx < 0 || idx < todayIdx) return base;

    const reserve = futureReserveForDate(date);
    return Math.max(0, base - reserve);
}

function v2AutomaticSavings(){
    const today = getCurrentFocusDate();
    return getMonthDays().reduce((sum, day) => {
        if(day > today) return sum;
        const allowance = v2DailyAllowance(day);
        const spent = getSpentOnDate(day);
        return sum + Math.max(0, allowance - spent);
    }, 0);
}

function v2WeekData(week){
    const days = week.days;
    const budget = days.reduce((sum, d) => sum + freeDailyAllowanceWithFuture(d), 0);
    const spent = days.reduce((sum, d) => sum + getSpentOnDate(d), 0);
    const remaining = budget - spent;
    const future = days.reduce((sum, d) => {
        return sum + getFutureForMonth()
            .filter(item => item.date === dateKey(d))
            .reduce((s, item) => s + futureRemainingForItem(item), 0);
    }, 0);

    return {
        days,
        budget,
        spent,
        remaining,
        future,
        dailyAfterReallocation: days.length ? Math.max(0, remaining / days.length) : 0
    };
}

/* =========================================================
   渲染各區塊 UI
========================================================= */
function renderHeader(){
    document.getElementById("monthTitle").textContent = `${currentMonth.getFullYear()} 年 ${currentMonth.getMonth()+1} 月`;
}

function renderSummary(){
    const now = getCurrentFocusDate();
    const week = getWeekByDate(now);
    const weekInfo = v2WeekData(week);

    const todayAllowance = freeDailyAllowanceWithFuture(now);
    const todaySpent = getSpentOnDate(now);
    const todayFree = Math.max(0, todayAllowance - todaySpent);

    const monthSpent = getRecordsForMonth().reduce((sum, r) => sum + Number(r.amount || 0), 0);
    const fixedTotal = getTotalFixedExpenses();

    const savings = v2AutomaticSavings() +
        (data.savings || [])
            .filter(s => s.month === monthKey())
            .reduce((sum, s) => sum + Number(s.amount || 0), 0);

    document.getElementById("summaryWeekRemaining").textContent = formatMoney(Math.max(0, weekInfo.remaining));
    document.getElementById("summaryWeekInfo").textContent = `${formatDate(week.start)}－${formatDate(week.end)}｜本週預算 ${formatMoney(weekInfo.budget)}`;
    document.getElementById("summaryToday").textContent = formatMoney(todayFree);
    document.getElementById("summarySpent").textContent = formatMoney(monthSpent);
    document.getElementById("summarySpentSub").textContent = `可支配預算 ${formatMoney(getNetMonthlyBudget())} (已扣固定 ${formatMoney(fixedTotal)})`;
    document.getElementById("summarySavings").textContent = formatMoney(savings);
}

function renderBudgetCenter(){
    const today = getCurrentFocusDate();
    const todayAllowance = freeDailyAllowanceWithFuture(today);
    const todaySpent = getSpentOnDate(today);
    const todayRemaining = todayAllowance - todaySpent;

    const monthSpent = v2SpentThroughDate(today);
    const netBudget = getNetMonthlyBudget();
    const fixedTotal = getTotalFixedExpenses();
    const overage = Math.max(0, monthSpent - netBudget);
    const savings = v2AutomaticSavings();
    const futureReserved = getFutureReservedTotal();
    const remainingMonth = Math.max(0, netBudget - monthSpent);
    const plannedAfterFuture = Math.max(0, remainingMonth - futureReserved);

    const remainingDays = getMonthDays().filter(day => day >= today).length;
    const reallocatedDaily = remainingDays > 0 ? Math.min(v2BaseDailyBudget(), remainingMonth / remainingDays) : 0;

    document.getElementById("v2StatBudget").textContent = formatMoney(FIXED_MONTHLY_BUDGET);
    document.getElementById("v2StatFixed").textContent = formatMoney(fixedTotal);
    document.getElementById("v2StatDaily").textContent = formatMoney(v2BaseDailyBudget());
    document.getElementById("v2StatSpent").textContent = formatMoney(monthSpent);
    document.getElementById("v2StatOverage").textContent = formatMoney(overage);
    document.getElementById("v2StatSavings").textContent = formatMoney(savings);

    document.getElementById("v2ReallocationBox").innerHTML = `
        <div>📅 今日可用：<strong>${formatMoney(todayAllowance)}</strong></div>
        <div>
            今日已用 ${formatMoney(todaySpent)}
            ${todayRemaining < 0
                ? `<span class="v2-overage-badge">今日超支 ${formatMoney(Math.abs(todayRemaining))}</span>`
                : `｜今日剩餘 ${formatMoney(todayRemaining)}`
            }
        </div>
        <div style="margin-top:4px">
            ${overage > 0
                ? `🔴 已發生超支，剩餘 ${remainingDays} 天重新分配為約 <strong>${formatMoney(reallocatedDaily)} / 日</strong>`
                : `🟢 尚未累積超支，維持每日基準 <strong>${formatMoney(v2BaseDailyBudget())}</strong>`
            }
        </div>
    `;

    document.getElementById("v2BudgetNoteBox").innerHTML = `
        💡 本月總預算為 <strong>${formatMoney(FIXED_MONTHLY_BUDGET)}</strong>，已預先保留固定支出 <strong>${formatMoney(fixedTotal)}</strong>，實質可支配為 <strong>${formatMoney(netBudget)}</strong>。<br>
        每天少花金額自動存入「本月已存」。若有未來行程，系統會提前分攤預留。目前扣除未來支出後的規劃可用餘額為 <strong>${formatMoney(plannedAfterFuture)}</strong>。
    `;
}

function renderHeroAndToday(){
    const today = getCurrentFocusDate();
    const week = getWeekByDate(today);
    const info = v2WeekData(week);

    const percent = info.budget > 0 ? Math.min(100, (info.spent / info.budget) * 100) : 0;

    document.getElementById("currentWeekName").textContent = `第 ${week.index} 週`;
    document.getElementById("currentWeekDate").textContent = `${formatDate(week.start)}－${formatDate(week.end)}`;
    document.getElementById("heroRemaining").textContent = formatMoney(Math.max(0, info.remaining));
    document.getElementById("heroBudget").textContent = formatMoney(info.budget);
    document.getElementById("heroSpent").textContent = `已使用 ${formatMoney(info.spent)}`;
    document.getElementById("heroPercent").textContent = `${Math.round(percent)}%`;
    document.getElementById("heroProgress").style.width = percent + "%";

    const todayAllowance = freeDailyAllowanceWithFuture(today);
    const todaySpent = getSpentOnDate(today);
    const todayRemaining = todayAllowance - todaySpent;

    document.getElementById("todayDateText").textContent = `${today.getFullYear()}/${today.getMonth()+1}/${today.getDate()}`;
    document.getElementById("todayMoney").textContent = formatMoney(Math.max(0, todayRemaining));

    const status = document.getElementById("todayStatus");
    if(todayRemaining >= 0){
        status.className = "today-status good";
        status.textContent = `✓ 今日已用 ${formatMoney(todaySpent)}，扣除未來預留後尚可使用 ${formatMoney(todayRemaining)}`;
    }else{
        status.className = "today-status over";
        status.textContent = `⚠️ 今日已超支 ${formatMoney(Math.abs(todayRemaining))}；後續每日預算將重新分配`;
    }

    const todayFutureBox = document.getElementById("budgetV2TodayFuture");
    const todayFutures = getFutureForMonth().filter(item => item.date === dateKey(today));
    if(!todayFutures.length){
        todayFutureBox.innerHTML = `
            <div class="v2-today-future">
                <strong>📌 今日無大型預計支出</strong>
                <span>今日預算不因前幾天的節省累積而增加，維持規律花費。</span>
            </div>
        `;
    }else{
        todayFutureBox.innerHTML = `
            <div class="v2-today-future has-future">
                <strong>⚠️ 今日已有大型預計支出</strong>
                ${todayFutures.map(item => {
                    const tot = Number(item.total || 0);
                    const sp = v2FutureSpentForItem(item);
                    return `<div class="v2-future-line"><span>${escapeHTML(item.name)}</span><span>${formatMoney(sp)} / ${formatMoney(tot)} · 剩 ${formatMoney(Math.max(0,tot-sp))}</span></div>`;
                }).join("")}
            </div>
        `;
    }
}

function renderWeeks(){
    const container = document.getElementById("weekList");
    container.innerHTML = "";
    const weeks = getWeeks();
    const today = getCurrentFocusDate();

    weeks.forEach(week => {
        const info = v2WeekData(week);
        const isCurrent = isCurrentViewingMonth() && today >= week.start && today <= week.end;
        const percent = info.budget > 0 ? Math.min(100, (info.spent / info.budget) * 100) : 0;
        const over = Math.max(0, info.spent - info.budget);

        const div = document.createElement("div");
        div.className = "week-item" + (isCurrent ? " current" : "");
        div.innerHTML = `
            <div class="week-top">
                <div>
                    <div class="week-name">第 ${week.index} 週 ${isCurrent ? " · 本週" : ""}</div>
                    <div class="week-date">${formatDate(week.start)} － ${formatDate(week.end)}</div>
                </div>
                <div class="week-amount">
                    <strong>${formatMoney(Math.max(0, info.remaining))}</strong>
                    <div style="font-size:11px;color:#6e6e73;">剩餘</div>
                </div>
            </div>
            <div class="week-bar">
                <div class="week-bar-fill" style="width:${percent}%"></div>
            </div>
            <div class="week-bottom">
                <span>預算 ${formatMoney(info.budget)} · 已用 ${formatMoney(info.spent)}</span>
                <span class="${info.remaining>=0?'good':'bad'}">
                    ${info.future > 0 ? `已預留 ${formatMoney(info.future)}` : ""}
                </span>
            </div>
            <div class="v2-week-detail">
                <span>每日可用約 ${formatMoney(info.dailyAfterReallocation)}</span>
                <span class="${over>0 ? 'bad' : 'good'}">
                    ${over>0 ? `超支 ${formatMoney(over)}` : `本週剩餘 ${formatMoney(Math.max(0,info.remaining))}`}
                </span>
            </div>
        `;
        container.appendChild(div);
    });
}

function getAIAdviceForDay(day){
    const events = getFutureForMonth().map(x => ({
        item: x,
        date: parseDate(x.date),
        amount: futureRemainingForItem(x)
    })).filter(x => x.amount > 0);

    if(!events.length) return null;

    const todayEvents = events.filter(e => diffDays(day, e.date) === 0);
    if(todayEvents.length){
        const total = todayEvents.reduce((sum,e) => sum + e.amount, 0);
        return { cls: "ai-warning", text: `🔴 行程預計 ${formatMoney(total)}` };
    }

    const upcoming = events.map(e => ({...e, days: diffDays(day, e.date)}))
        .filter(e => e.days > 0 && e.days <= 7)
        .sort((a,b) => a.days - b.days);

    if(upcoming.length){
        const e = upcoming[0];
        const daily = freeDailyAllowanceWithFuture(day);
        const reserve = e.amount / e.days;
        const recommended = Math.max(200, Math.floor(daily - reserve));
        if(daily - reserve < 200){
            return { cls: "ai-warning", text: `🔴 ${e.days}天後 ${e.item.name}｜需節約` };
        }
        return { cls: "ai-plan", text: `🤖 ${e.days}天後 ${e.item.name}｜建議 ${formatMoney(recommended)}` };
    }

    const justPassed = events.map(e => ({...e, days: diffDays(day, e.date)}))
        .filter(e => e.days < 0 && e.days >= -2)
        .sort((a,b) => b.days - a.days);

    if(justPassed.length){
        return { cls: "ai-after", text: `🤖 行程已過｜恢復日常` };
    }

    return null;
}

function renderCalendar(){
    const container = document.getElementById("calendar");
    container.innerHTML = "";

    const weekdays = ["日","一","二","三","四","五","六"];
    weekdays.forEach(day => {
        const div = document.createElement("div");
        div.className = "calendar-weekday";
        div.textContent = day;
        container.appendChild(div);
    });

    const days = getMonthDays();
    const firstDay = days[0].getDay();
    for(let i=0; i<firstDay; i++){
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        container.appendChild(empty);
    }

    const todayKey = dateKey(new Date());

    days.forEach(day => {
        const key = dateKey(day);
        const spent = getSpentOnDate(day);
        const dailyAllowance = freeDailyAllowanceWithFuture(day);

        const futureItems = getFutureForMonth().filter(item => item.date === key);
        const fixedItems = (data.fixedExpenses || []).filter(item => Number(item.payDay) === day.getDate());

        const div = document.createElement("div");
        div.className = "calendar-day" + (key === todayKey ? " today" : "");

        let eventsHTML = "";
        futureItems.forEach(item => {
            eventsHTML += `<div class="calendar-event">✈️ ${escapeHTML(item.name)} ${formatMoney(item.total)}</div>`;
        });
        fixedItems.forEach(item => {
            eventsHTML += `<div class="calendar-fixed">💳 ${escapeHTML(item.name)} ${formatMoney(item.amount)}</div>`;
        });

        const ai = getAIAdviceForDay(day);
        if(ai){
            eventsHTML += `<div class="calendar-ai ${ai.cls}">${escapeHTML(ai.text)}</div>`;
        }

        div.innerHTML = `
            <div class="calendar-day-number">${day.getDate()}</div>
            <div class="calendar-day-money">可 ${formatMoney(dailyAllowance)}</div>
            ${spent > 0 ? `<div class="calendar-day-expense">花 ${formatMoney(spent)}</div>` : ""}
            ${eventsHTML}
        `;
        container.appendChild(div);
    });
}

function renderFixedExpenses(){
    const container = document.getElementById("fixedList");
    container.innerHTML = "";
    const list = data.fixedExpenses || [];

    if(list.length === 0){
        container.innerHTML = `<div class="empty">目前無固定支出與訂閱</div>`;
        return;
    }

    list.forEach(item => {
        const div = document.createElement("div");
        div.className = "saving-item";
        div.innerHTML = `
            <div>
                <div class="saving-name">${escapeHTML(item.name)}</div>
                <div style="font-size:11px;color:#6e6e73">每月 ${item.payDay || 1} 號自動扣除</div>
            </div>
            <div style="display:flex;align-items:center;gap:9px">
                <div class="fixed-amount">-${formatMoney(item.amount)}</div>
                <button class="small-btn delete" onclick="deleteFixed('${item.id}')">×</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderFuture(){
    const container = document.getElementById("futureList");
    container.innerHTML = "";
    const items = getFutureForMonth().sort((a,b) => a.date.localeCompare(b.date));

    if(items.length === 0){
        container.innerHTML = `<div class="empty">目前沒有未來支出</div>`;
        return;
    }

    items.forEach(item => {
        const spent = v2FutureSpentForItem(item);
        const total = Number(item.total || 0);
        const remaining = Math.max(0, total - spent);
        const percent = total > 0 ? Math.min(100, (spent / total) * 100) : 0;
        const details = Array.isArray(item.details) ? item.details : [];

        const div = document.createElement("div");
        div.className = "future-item";
        div.innerHTML = `
            <div class="future-top" onclick="toggleFutureDetails('${escapeAttribute(item.id)}')">
                <div>
                    <div class="future-name">${escapeHTML(item.name)}</div>
                    <div class="future-date">${item.date} · ${details.length ? details.length+' 項明細' : '未建立明細'}</div>
                </div>
                <div style="text-align:right">
                    <div class="future-total">${formatMoney(total)}</div>
                    <div style="font-size:11px;color:#6e6e73">預計總花費</div>
                </div>
            </div>

            <div class="future-progress">
                <div class="future-progress-bar">
                    <div class="future-progress-fill" style="width:${percent}%"></div>
                </div>
                <div class="future-bottom">
                    <span>已花 ${formatMoney(spent)}</span>
                    <span>剩 ${formatMoney(remaining)}</span>
                </div>
            </div>

            <div class="future-collapse-hint">點擊查看支出明細</div>

            <div class="future-details" id="future-details-${escapeAttribute(item.id)}">
                ${details.length ? details.map((d,idx) => `
                    <div class="future-detail">
                        <div class="future-detail-main">
                            <div class="future-detail-name">${escapeHTML(d.name || "未命名")} ${formatMoney(d.amount)}</div>
                            <div class="future-detail-meta">${escapeHTML(d.category || "其他")} · ${escapeHTML(d.paymentMethod || "未設定")}</div>
                        </div>
                        <div class="future-detail-actions">
                            <button type="button" onclick="editFutureDetail('${escapeAttribute(item.id)}',${idx})">編輯</button>
                            <button type="button" class="danger" onclick="deleteFutureDetail('${escapeAttribute(item.id)}',${idx})">刪除</button>
                        </div>
                    </div>
                `).join("") : `<div class="empty" style="padding:12px 0">尚未建立支出明細</div>`}

                <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:10px;flex-wrap:wrap;">
                    <button class="small-btn" type="button" onclick="addFutureDetail('${escapeAttribute(item.id)}')">＋ 新增明細</button>
                    <button class="small-btn" type="button" onclick="editFuture('${escapeAttribute(item.id)}')">✏️ 編輯行程</button>
                    <button class="small-btn delete" type="button" onclick="deleteFuture('${escapeAttribute(item.id)}')">🗑️ 刪除行程</button>
                </div>
            </div>
            <div class="v2-future-plan">
                ${remaining > 0 ? `📌 已納入本月規劃預留：${formatMoney(remaining)}｜已花 ${formatMoney(spent)}` : `✅ 本筆支出已使用完畢：${formatMoney(total)}`}
            </div>
        `;
        container.appendChild(div);
    });
}

function toggleFutureDetails(id){
    const el = document.getElementById("future-details-" + id);
    if(el) el.classList.toggle("open");
}

function renderRecords(){
    const container = document.getElementById("recordList");
    container.innerHTML = "";
    const records = getRecordsForMonth().sort((a,b) => b.date.localeCompare(a.date));

    if(records.length === 0){
        container.innerHTML = `<div class="empty">本月還沒有記帳</div>`;
        return;
    }

    records.slice(0, 15).forEach(record => {
        const div = document.createElement("div");
        div.className = "record-item";
        div.innerHTML = `
            <div class="record-left">
                <div class="record-title">${escapeHTML(record.name)}</div>
                <div class="record-date">${record.date} ${record.note ? " · " + escapeHTML(record.note) : ""}</div>
            </div>
            <div style="display:flex;align-items:center;gap:10px">
                <div class="record-amount">-${formatMoney(record.amount)}</div>
                <button class="small-btn delete" onclick="deleteRecord('${record.id}')">×</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderSavings(){
    const container = document.getElementById("savingsList");
    container.innerHTML = "";

    const automatic = v2AutomaticSavings();
    const autoDiv = document.createElement("div");
    autoDiv.className = "saving-item";
    autoDiv.innerHTML = `
        <div>
            <div class="saving-name">本月每日省下累積</div>
            <div style="font-size:11px;color:#6e6e73">每日剩餘自動計入</div>
        </div>
        <div class="saving-amount">${formatMoney(automatic)}</div>
    `;
    container.appendChild(autoDiv);

    const manual = (data.savings || []).filter(s => s.month === monthKey());
    manual.forEach(item => {
        const div = document.createElement("div");
        div.className = "saving-item";
        div.innerHTML = `
            <div class="saving-name">${escapeHTML(item.name)}</div>
            <div style="display:flex;align-items:center;gap:9px">
                <div class="saving-amount">${formatMoney(item.amount)}</div>
                <button class="small-btn delete" onclick="deleteSaving('${item.id}')">×</button>
            </div>
        `;
        container.appendChild(div);
    });
}

/* =========================================================
   分頁切換控制
========================================================= */
function activateTab(page){
    if(page!=="record")currentTab = page;
    const pageMap = {
        home: [
            "pageSectionSummary",
            "pageSectionHero",
            "pageSectionToday",
            "pageSectionRecords"
        ],
        budget: [
            "pageSectionHero",
            "pageSectionBudgetPanel",
            "pageSectionWeekList",
            "pageSectionCalendar",
            "pageSectionFixed",
            "pageSectionSavings"
        ],
        future: [
            "pageSectionFuture"
        ],
        settings: [
            "pageSectionSettings"
        ]
    };

    const allSections = [
        "pageSectionSummary",
        "pageSectionBudgetPanel",
        "pageSectionHero",
        "pageSectionToday",
        "pageSectionWeekList",
        "pageSectionCalendar",
        "pageSectionFixed",
        "pageSectionFuture",
        "pageSectionSavings",
        "pageSectionRecords",
        "pageSectionSettings"
    ];

    if(page === "record"){
        openRecordModal();
        return;
    }

    allSections.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.classList.add("line-page-hidden");
    });

    const activeList = pageMap[page] || pageMap.home;
    activeList.forEach(id => {
        const el = document.getElementById(id);
        if(el) el.classList.remove("line-page-hidden");
    });

    document.querySelectorAll(".line-nav-btn").forEach(btn => {
        btn.classList.toggle("active", btn.dataset.page === page);
    });

    window.scrollTo({top:0, behavior:"smooth"});
}

/* =========================================================
   MODAL 動作與事件處理
========================================================= */
function openRecordModal(){
    document.getElementById("recordDate").value = dateKey(new Date());
    document.getElementById("recordName").value = "";
    document.getElementById("recordAmount").value = "";
    document.getElementById("recordNote").value = "";
    document.getElementById("recordModal").classList.add("show");
}

function saveRecord(){
    const date = document.getElementById("recordDate").value;
    const name = document.getElementById("recordName").value.trim();
    const amount = Number(document.getElementById("recordAmount").value);
    const note = document.getElementById("recordNote").value.trim();

    if(!date || !name || amount <= 0){
        alert("請完整填寫日期、項目與金額");
        return;
    }

    data.records.push({ id: Date.now().toString(), date, name, amount, note });
    saveData();
    closeModal("recordModal");
    render();
}

function deleteRecord(id){
    if(!confirm("確定要刪除這筆記帳嗎？")) return;
    data.records = data.records.filter(r => r.id !== id);
    saveData();
    render();
}

function openFixedModal(){
    document.getElementById("fixedName").value = "";
    document.getElementById("fixedAmount").value = "";
    document.getElementById("fixedPayDay").value = "1";
    document.getElementById("fixedModal").classList.add("show");
}

function saveFixed(){
    const name = document.getElementById("fixedName").value.trim();
    const amount = Number(document.getElementById("fixedAmount").value);
    const payDay = Number(document.getElementById("fixedPayDay").value) || 1;

    if(!name || amount <= 0){
        alert("請完整填寫名稱與金額");
        return;
    }

    data.fixedExpenses.push({
        id: Date.now().toString(),
        name,
        amount,
        payDay: Math.min(31, Math.max(1, payDay))
    });

    saveData();
    closeModal("fixedModal");
    render();
}

function deleteFixed(id){
    if(!confirm("確定要刪除這項固定支出嗎？")) return;
    data.fixedExpenses = data.fixedExpenses.filter(x => x.id !== id);
    saveData();
    render();
}

function openFutureModal(){
    editingFutureId = null;
    document.getElementById("futureName").value = "";
    document.getElementById("futureDate").value = dateKey(new Date());
    document.getElementById("futureTotal").value = "";
    document.getElementById("detailRows").innerHTML = "";
    addDetailRow();
    updateDetailTotal();
    document.getElementById("futureModal").classList.add("show");
}

function addDetailRow(name="", amount="", category="其他", paymentMethod="未設定"){
    const container = document.getElementById("detailRows");
    const row = document.createElement("div");
    row.className = "detail-row";

    const categories = ["交通","火車","區間火車","高鐵","公車","捷運","客運","船","電影","餐飲","住宿","門票","購物","其他"];
    const payments = ["未設定","悠遊卡","一卡通","現金","信用卡","LINE Pay","Apple Pay","其他"];

    row.innerHTML = `
        <input class="detail-name" placeholder="名稱" value="${escapeAttribute(name)}" oninput="updateDetailTotal()">
        <input class="detail-amount" type="number" min="0" placeholder="金額" value="${amount}" oninput="updateDetailTotal()">
        <select class="detail-category">
            ${categories.map(v => `<option value="${escapeAttribute(v)}" ${v===category ? "selected" : ""}>${escapeHTML(v)}</option>`).join("")}
        </select>
        <select class="detail-payment">
            ${payments.map(v => `<option value="${escapeAttribute(v)}" ${v===paymentMethod ? "selected" : ""}>${escapeHTML(v)}</option>`).join("")}
        </select>
        <button class="remove-detail" type="button" onclick="this.parentElement.remove();updateDetailTotal()">×</button>
    `;
    container.appendChild(row);
}

function updateDetailTotal(){
    const amounts = document.querySelectorAll("#detailRows .detail-amount");
    let total = 0;
    amounts.forEach(input => total += Number(input.value || 0));
    document.getElementById("detailTotal").textContent = formatMoney(total);
    if(amounts.length > 0) document.getElementById("futureTotal").value = total || "";
}

function collectFutureDetails(){
    const details = [];
    document.querySelectorAll("#detailRows .detail-row").forEach(row => {
        const detailName = row.querySelector(".detail-name").value.trim();
        const detailAmount = Number(row.querySelector(".detail-amount").value || 0);
        const category = row.querySelector(".detail-category").value || "其他";
        const paymentMethod = row.querySelector(".detail-payment").value || "未設定";

        if(detailName && detailAmount > 0){
            details.push({ name: detailName, amount: detailAmount, category, paymentMethod });
        }
    });
    return details;
}

function saveFuture(){
    const name = document.getElementById("futureName").value.trim();
    const date = document.getElementById("futureDate").value;
    const details = collectFutureDetails();
    const manualTotal = Number(document.getElementById("futureTotal").value || 0);
    const detailTotal = details.reduce((sum,d) => sum + Number(d.amount), 0);
    const total = details.length > 0 ? detailTotal : manualTotal;

    if(!name || !date || total <= 0){
        alert("請至少填寫名稱、日期與金額");
        return;
    }

    if(editingFutureId){
        const item = data.futureExpenses.find(x => x.id === editingFutureId);
        if(item){
            item.name = name;
            item.date = date;
            item.total = total;
            item.details = details;
        }
    }else{
        data.futureExpenses.push({
            id: Date.now().toString(),
            name,
            date,
            total,
            spent: 0,
            details
        });
    }

    saveData();
    closeModal("futureModal");
    render();
}

function editFuture(id){
    const item = data.futureExpenses.find(x => x.id === id);
    if(!item) return;

    editingFutureId = id;
    document.getElementById("futureName").value = item.name || "";
    document.getElementById("futureDate").value = item.date || dateKey(new Date());
    document.getElementById("futureTotal").value = item.total || "";
    document.getElementById("detailRows").innerHTML = "";

    if(item.details && item.details.length){
        item.details.forEach(d => addDetailRow(d.name, d.amount, d.category, d.paymentMethod));
    }else{
        addDetailRow();
    }

    updateDetailTotal();
    document.getElementById("futureModal").classList.add("show");
}

function addFutureDetail(id){
    editFuture(id);
    addDetailRow();
}

function editFutureDetail(id, index){
    editFuture(id);
}

function deleteFutureDetail(id, index){
    const item = data.futureExpenses.find(x => x.id === id);
    if(!item || !item.details || !item.details[index]) return;

    if(!confirm(`確定刪除「${item.details[index].name || "這筆明細"}」嗎？`)) return;
    item.details.splice(index,1);
    item.total = item.details.reduce((sum,d) => sum + Number(d.amount || 0), 0);
    saveData();
    render();
}

function deleteFuture(id){
    if(!confirm("確定要刪除這筆未來支出嗎？")) return;
    data.futureExpenses = data.futureExpenses.filter(x => x.id !== id);
    saveData();
    render();
}

function openSavingModal(){
    document.getElementById("savingName").value = "";
    document.getElementById("savingAmount").value = "";
    document.getElementById("savingModal").classList.add("show");
}

function saveSaving(){
    const name = document.getElementById("savingName").value.trim();
    const amount = Number(document.getElementById("savingAmount").value);
    if(!name || amount <= 0){
        alert("請完整填寫存款名稱與金額");
        return;
    }
    data.savings.push({ id: Date.now().toString(), month: monthKey(), name, amount });
    saveData();
    closeModal("savingModal");
    render();
}

function deleteSaving(id){
    if(!confirm("確定要刪除這筆預計存款嗎？")) return;
    data.savings = data.savings.filter(x => x.id !== id);
    saveData();
    render();
}

function closeModal(id){
    document.getElementById(id).classList.remove("show");
}

/* =========================================================
   資料備份與還原
========================================================= */
function backupData(){
    const backup = { version: 2, exportedAt: new Date().toISOString(), data: data };
    const blob = new Blob([JSON.stringify(backup,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const now = new Date();
    a.href = url;
    a.download = `週週記備份_${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

function restoreData(event){
    const file = event.target.files[0];
    if(!file) return;

    const reader = new FileReader();
    reader.onload = function(e){
        try{
            const backup = JSON.parse(e.target.result);
            if(backup.data && !backup.data.fixedExpenses) backup.data.fixedExpenses=[];
            if(!validDiary(backup.data)){
                alert("這不是有效的週週記備份檔");
                return;
            }
            if(!confirm("還原後會覆蓋目前資料，確定要繼續嗎？")) return;
            data = backup.data;
            if(!data.fixedExpenses) data.fixedExpenses = [];
            saveData();
            render();
            alert("資料還原成功！");
        }catch(err){
            alert("備份檔讀取失敗");
        }
    };
    reader.readAsText(file);
    event.target.value = "";
}

function escapeHTML(str){
    return String(str || "")
        .replace(/&/g,"&amp;")
        .replace(/</g,"&lt;")
        .replace(/>/g,"&gt;")
        .replace(/"/g,"&quot;")
        .replace(/'/g,"&#039;");
}
function escapeAttribute(str){ return escapeHTML(str); }

/* =========================================================
   整合 RENDER 主流程 (單一重繪、無重複迴圈)
========================================================= */
function render(){
    renderHeader();
    renderSummary();
    renderBudgetCenter();
    renderHeroAndToday();
    renderWeeks();
    renderCalendar();
    renderFixedExpenses();
    renderFuture();
    renderRecords();
    renderSavings();
    activateTab(currentTab);
}

/* =========================================================
   初始化與事件監聽
========================================================= */
document.querySelectorAll(".line-nav-btn").forEach(btn => {
    btn.addEventListener("click", () => activateTab(btn.dataset.page));
});

document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", function(e){
        if(e.target === modal) modal.classList.remove("show");
    });
});

// 啟動 App
render();

// 每分鐘自動對齊時間狀態
setInterval(()=>{if(!document.querySelector(".modal.show"))render();},60000);
const cloudPanel=document.createElement("div");
cloudPanel.style.cssText="margin:0 0 16px;padding:12px;background:#fff;border-radius:12px;font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap";
cloudPanel.innerHTML='<span id="cloudSyncStatus" role="status">連線中…</span><button class="small-btn" type="button" onclick="refreshCloud()">同步</button><button class="small-btn" type="button" onclick="backupData()">備份本機</button><button class="small-btn" type="button" onclick="loadCloudExplicit()">載入雲端</button><button class="small-btn" type="button" onclick="logoutCloud()">登出</button>';
document.querySelector(".header").after(cloudPanel);
if(location.hostname==="week-save.luc951218.workers.dev"){
    refreshCloud();
    window.addEventListener("online",()=>refreshCloud());
    setInterval(()=>{if(!document.querySelector(".modal.show")&&!document.hidden&&!cloudConflict)refreshCloud();},45000);
}else{cloudPanel.remove();}


/* Version check and safe reload */
const APP_VERSION="3.0.1";
let releaseAvailable=false, checkingRelease=false, applyingRelease=false;
function newerVersion(a,b){
    const x=a.split(".").map(Number),y=b.split(".").map(Number);
    for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}
    return false;
}
async function checkRelease(manual=false){
    if(checkingRelease||applyingRelease)return;
    checkingRelease=true;
    const status=document.getElementById("updateStatus"),button=document.getElementById("checkReleaseBtn"),apply=document.getElementById("applyRelease"),notes=document.getElementById("releaseNotes");
    if(!status||!button||!apply||!notes){checkingRelease=false;return;}
    button.disabled=true;
    if(manual)status.textContent="正在檢查更新…";
    try{
        const r=await fetch("/version.json?t="+Date.now(),{cache:"no-store"});
        if(!r.ok)throw Error("release");
        const v=await r.json();
        if(typeof v.version!=="string"||!/^\d+\.\d+\.\d+$/.test(v.version))throw Error("version");
        releaseAvailable=newerVersion(v.version,APP_VERSION);
        apply.hidden=!releaseAvailable;
        status.textContent=releaseAvailable?"發現新版 V"+v.version+"（目前 V"+APP_VERSION+"）":"目前版本 V"+APP_VERSION+" · 已是最新版本";
        notes.textContent=releaseAvailable?String(v.notes||""):"";
    }catch{
        if(manual||!releaseAvailable)status.textContent="目前 V"+APP_VERSION+" · 暫時無法檢查更新";
    }finally{checkingRelease=false;button.disabled=false;}
}
async function applyRelease(){
    if(!releaseAvailable||applyingRelease)return;
    if(document.querySelector(".modal.show")){alert("請先儲存或關閉正在編輯的表單。");return;}
    if(cloudBusy||cloudDirty||cloudConflict){alert("請先完成雲端同步或處理版本衝突，再更新。");return;}
    if(!confirm("將重新載入最新版本，已儲存的記帳資料及登入狀態會保留。確定更新？"))return;
    applyingRelease=true;
    try{persistLocal();}catch{applyingRelease=false;alert("本機儲存失敗，請先備份資料。");return;}
    const u=new URL(location.href);u.searchParams.set("updated",Date.now());location.replace(u.href);
}
checkRelease();
setInterval(()=>{if(!document.hidden)checkRelease();},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkRelease();});
window.addEventListener("online",()=>checkRelease());
