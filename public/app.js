
/* =========================================================
   核心全域變數與資料初始化
========================================================= */

/* Confirmed account movements, separate from budget expenses */
function paymentLabel(method){return ({unknown:"未分類",credit:data.accountOpening?.creditName||"信用卡",bank:data.accountOpening?.bankName||"銀行帳戶",debit:"中信簽帳金融卡",cash:"現金"})[method]||"未分類";}
function fixedForMonth(key=monthKey()){return (data.fixedExpenses||[]).filter(x=>(!x.startMonth||x.startMonth<=key)&&(!x.endMonth||key<x.endMonth));}
function fixedChargeDate(item,key){const [y,m]=key.split("-").map(Number);return dateKey(new Date(y,m-1,Math.min(new Date(y,m,0).getDate(),Math.max(1,Number(item.payDay)||1))));}
function cardDue(date){const [y,m,d]=date.split("-").map(Number),o=data.accountOpening;if(!o)return "";const cutoff=o.cutoff||12;return dateKey(new Date(y,m+(d>cutoff?1:0),o.payDay||1));}
function validActualDate(date){return /^\d{4}-\d{2}-\d{2}$/.test(date)&&dateKey(parseDate(date))===date&&date<=dateKey(new Date());}
function accountEntries(){return [...(data.records||[]).filter(r=>["bank","cash","credit","debit"].includes(r.method)).map(r=>({...r,type:r.method})),...(data.subscriptionCharges||[]).map(r=>({...r,type:r.method})),...(data.accountMovements||[])];}

const FEATURE_HELP={"pageSectionFunds":["資金總覽","這裡是你所有錢與卡費的總覽。淨資金＝彰銀＋中信銀行＋現金－尚未繳的信用卡費。","例如銀行有 10,000 元，欠卡費 3,000 元，淨資金就是 7,000 元。卡費準備金只是帳本內的預留，不是真的把錢轉走。"],"pageSectionBudgetPanel":["預算重算","每月先設定生活費及預備金，再扣固定訂閱、手動存款與未來支出預留，剩下的錢按天數分配。","例如 15,000 元先保留 1,000 元預備金與 500 元訂閱，才分配生活費。改金額後按儲存並重算。"],"pageSectionToday":["今天的預算","顯示今天建議還能花多少。依本週剩餘預算和天數計算，不代表銀行餘額。","今天買午餐，就從記帳選日常支出，輸入金額及付款方式。"],"pageSectionWeekList":["每週預算","每週日開始、週六結束；跨月只算當月天數。週結束後，剩餘金額列為預計存款。","本週超支先由後續週預算吸收，再動用預備金及本月已結算週結餘，依最早週開始；不會扣個人存款。"],"pageSectionCalendar":["當月日曆","藍色金額為建議每日預算，紅色為一般支出；其他標記顯示訂閱或未來支出。","訂閱標記是預計續訂日，不等於信用卡繳款日。"],"pageSectionFixed":["固定支出／訂閱","每月固定會花的錢，例如音樂、雲端及會員訂閱。每月1日就從生活預算預留，不等實際扣款。","看到銀行或信用卡扣款後，按確認扣款，避免再記一筆一般支出。停用會從選取月份的次月停止預留。"],"pageSectionFuture":["未來支出","先規劃還沒發生的花費，例如旅行。系統會預留預計金額，降低可花的生活費。","實際花錢仍須記帳，可選擇對應規劃。日期過後自動歸檔並釋回未用預留，保留實際記帳。"],"pageSectionSavings":["預計存款","已結束週的剩餘加上手動規劃存款。只是預算上的結餘或用途，不會自動轉入銀行。","真正的月結餘請看每月結算；不要把這裡再加到銀行餘額。"],"pageSectionRecords":["最近記帳","查看所選月份的日常支出，按叉號可刪除誤記。","提款、跨行轉帳和繳卡費不在這裡，請到帳戶流水查看。"],"pageSectionAccounts":["我的帳戶","第一次使用先設定期初餘額，就是開始記帳時原本有多少存款、現金和未繳卡費。這不是要再存入一筆錢。","日期是當日交易之前的餘額；如果填的是今天目前餘額，今天已反映在餘額中的交易不可再納入。點各帳戶可修正原期初金額。中信簽帳卡直接扣中信銀行，信用卡則增加待繳卡費。"],"pageSectionSettlement":["每月結算","從當月生活費預算扣掉一般支出、已確認訂閱及尚未確認的固定預留，算出預估結餘。","次月繳卡費不是新消費。月底核對帳目與固定支出後再確認；歷月結餘不等於銀行存款。"],"pageSectionSettings":["備份與設定","可下載 JSON 備份，還原時會取代目前帳本。自訂支出項目可在此管理。","移除支出項目不會刪除歷史記帳。還原前請先備份現有資料。"],"recordModal":["日常支出","選擇支出項目、金額、日期與付款方式。自訂項目可以新增後重複使用。","現金扣現金錢包；簽帳卡扣銀行；信用卡增加負債。選擇個人存款時只影響實際資金，不扣生活預算。"],"fixedModal":["新增訂閱","輸入名稱、每月金額、續訂日、付款方式與生效月份。","續訂日是商家刷卡或扣款的日期，不是信用卡帳單繳款日。"],"futureModal":["規劃未來支出","填入預計日期、總金額或各項明細，系統會先保留預算。","這不是實際付款。真正消費時仍須新增日常支出。"],"savingModal":["新增預計存款","設定一筆打算留下的錢，會降低可分配生活費。","不會真的從銀行扣款，也不代表已完成轉帳。"],"transactionChooser":["選擇交易","花錢買東西選日常支出；收到生活費選收入入帳；自己的錢在帳戶間移動選資金轉移；付信用卡帳單選信用卡繳款。","支出可選生活預算或個人存款；資金轉移及繳款都不算消費。"],"accountModal":["帳戶流水","收入是資產增加；資金轉移只是在自己的帳戶間搬錢；信用卡繳款同時減少銀行餘額和卡費負債。","例如彰銀轉中信 2,000 元，不算消費。等刷中信簽帳卡才記日常支出。跨行手續費另外記支出。"],"openingModal":["期初餘額設定","請填同一個起算日、當天所有交易發生前的實際金額。信用卡請填全部未清償金額（含未出帳）。","如果用現在的銀行餘額當起點，就不要再把已包含在餘額中的交易算一次。若已有當日交易，請先核對起算日與金額。"]};
const INFO_ICON="<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 11v6m0-10h.01\"/></svg>";
const ACCOUNT_ICON_PATHS={"bank":"<path d=\"m3 9 9-6 9 6H3zm2 2v7m5-7v7m4-7v7m5-7v7M3 21h18M4 18h16\"/>","cash":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"15\" rx=\"3\"/><path d=\"M21 10h-6a3 3 0 0 0 0 6h6m-6-3h.01\"/>","credit":"<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 10h18M7 15h4\"/>"};
function openFeatureHelp(key){
 const h=FEATURE_HELP[key];if(!h)return;
 document.getElementById("featureHelpTitle").textContent=h[0]+"｜使用說明";
 document.getElementById("featureHelpMeaning").textContent=h[1];document.getElementById("featureHelpExample").textContent=h[2];
 document.getElementById("featureHelpModal").classList.add("show");
}
function installFeatureHelp(){
 for(const key of Object.keys(FEATURE_HELP)){
 const panel=document.getElementById(key);if(!panel)continue;
 const title=panel.querySelector(".card-title,.modal-title");if(!title||title.querySelector(".feature-help-btn"))continue;
 const b=document.createElement("button");b.type="button";b.className="feature-help-btn";b.setAttribute("aria-label",FEATURE_HELP[key][0]+"使用說明");b.title="使用說明";b.innerHTML=INFO_ICON;b.onclick=()=>openFeatureHelp(key);title.append(b);
 }
}
function setOpeningBalances(focusKey){
 const o=data.accountOpening||{},values={Date:o.date||dateKey(new Date()),BankName:o.bankName||"銀行帳戶",CreditName:o.creditName||"信用卡",Bank:o.bank??"",Debit:o.debit??"",Cash:o.cash??"",Credit:o.credit??"",Cutoff:o.cutoff??12,PayDay:o.payDay??1};
 for(const [k,val] of Object.entries(values))document.getElementById("opening"+k).value=val;
 document.getElementById("openingModal").classList.add("show");
 if(focusKey){const field=document.getElementById("opening"+focusKey);if(field){field.scrollIntoView({block:"nearest"});field.focus();}}
}
function saveOpeningForm(){
 const value=k=>document.getElementById("opening"+k).value.trim(),date=value("Date"),result={date,bankName:value("BankName"),creditName:value("CreditName")};
 if(!validActualDate(date)||!result.bankName||!result.creditName){alert("請填正確日期及帳戶名稱");return;}
 for(const [k,field] of [["bank","Bank"],["debit","Debit"],["cash","Cash"],["credit","Credit"],["cutoff","Cutoff"],["payDay","PayDay"]]){
 const raw=value(field),n=Number(raw),isDay=k==="cutoff"||k==="payDay";
 if(!raw||!Number.isFinite(n)||n<0||(isDay&&(!Number.isInteger(n)||n<1||n>28))){alert("請完整填寫有效餘額及結帳／繳款日（1～28日）");return;}result[k]=n;
 }
 if(data.accountOpening&&!confirm("修改期初資料會重算帳戶餘額，不會刪除交易。確定儲存？"))return;
 if(accountEntries().some(r=>r.date===date)&&!confirm("起算日已有交易，請確認你填的是當日交易前的金額，否則會重複計算。繼續？"))return;
 data.accountOpening=result;saveData();closeModal("openingModal");render();
}
function editOpeningAccount(k){setOpeningBalances(({bank:"Bank",debit:"Debit",cash:"Cash",credit:"Credit"})[k]);}

function openTransactionChooser(){document.getElementById("transactionChooser").classList.add("show");}
function chooseTransaction(kind){
 closeModal("transactionChooser");
 if(kind==="expense"){openRecordModal();return;}
 openAccountMovement(kind);
}
function movementAccountLabel(k){return k==="debit"?"中信銀行":paymentLabel(k);}

// Current-month earmarked cash is separate from consumption budget and account balances.
const LIFE_ACCOUNTS=["bank","debit","cash"];
function lifeInitial(key){
 const s=data.lifeFunding?.[key],budget=settlementData(key).budget+carriedReturns(key);
 if(s&&typeof s.date==="string"&&s.date.slice(0,7)===key&&LIFE_ACCOUNTS.every(k=>Number.isFinite(s[k])&&s[k]>=0))return {...s,confirmed:true};
 return {date:key+"-01",bank:budget,debit:0,cash:0,confirmed:false};
}
function calculateLifeFunding(entries,initial,today,records){
 const cash=Object.fromEntries(LIFE_ACCOUNTS.map(k=>[k,Number(initial[k])||0]));const issues=[];
 for(const r of entries.filter(r=>r.date>=initial.date&&r.date<=today).sort((a,b)=>a.date.localeCompare(b.date))){
  const n=Number(r.amount)||0;
  if(LIFE_ACCOUNTS.includes(r.type)){if(r.budgetSource!=="savings")cash[r.type]-=n;continue;}
  if(r.type==="unknown"||(r.fixedId&&!["bank","debit","cash","credit"].includes(r.type))){if(r.budgetSource!=="savings")issues.push({kind:r.fixedId?"subscription":"record",row:r});continue;}
  if(["transfer","withdraw","deposit","payment"].includes(r.type)){
   const from=r.type==="withdraw"?"bank":r.type==="deposit"?"cash":r.from||"bank",to=r.type==="withdraw"?"cash":r.type==="deposit"?"bank":r.to;
   if(!["monthly","savings"].includes(r.fundingSource)){issues.push({kind:"movement",row:r});continue;}
   if(r.fundingSource==="monthly"&&LIFE_ACCOUNTS.includes(from)){cash[from]-=n;if(r.type!=="payment"&&LIFE_ACCOUNTS.includes(to))cash[to]+=n;}
  }
  if(r.type==="reimbursement"&&r.allocation==="budget"&&LIFE_ACCOUNTS.includes(r.to)){
   const original=records.find(x=>x.id===r.recordId);
   if(original&&original.budgetSource!=="savings"&&original.date.slice(0,7)===today.slice(0,7))cash[r.to]+=n;
  }
  if(r.type==="adjustment")issues.push({kind:"adjustment",row:r});
 }
 return {cash,unknown:issues.length,issues,initial};
}
function lifeFunding(entries=accountEntries(),records=data.records||[]){
 const today=dateKey(new Date()),initial=lifeInitial(today.slice(0,7));
 const missing=records.filter(r=>!["bank","debit","cash","credit"].includes(r.method)).map(r=>({...r,type:"unknown"}));
 return calculateLifeFunding([...entries,...missing],initial,today,records);
}
function lifeSum(cash){return LIFE_ACCOUNTS.reduce((n,k)=>n+cash[k],0);}
function lifeAllocationKnown(life){return life.initial.confirmed&&life.unknown===0;}
function lifeAllocationNotes(life){
 const notes=[];
 if(!life.initial.confirmed)notes.push("尚未設定各帳戶的生活費起算金額。請點「設定分配」；未設定前仍可正常記帳。");
 if(life.unknown)notes.push("有 "+life.unknown+" 筆資金來源待確認。請查看下方明細。");
 if(lifeAllocationKnown(life)){
  for(const k of LIFE_ACCOUNTS)if(life.cash[k]<0)notes.push(movementAccountLabel(k)+"的已分配生活費少了 "+formatMoney(-life.cash[k])+"，請核對轉帳或起算分配。這不代表銀行透支。");
 }
 return notes;
}
function lifeWarnings(t,life){
 const notes=[];
 if(t){
  for(const k of LIFE_ACCOUNTS){
   if(k==="debit"&&data.accountOpening.debit===undefined)continue;
   if(t[k]<0)notes.push(movementAccountLabel(k)+"帳面餘額不足 "+formatMoney(-t[k])+"。");
   else if(lifeAllocationKnown(life)&&life.cash[k]>t[k])notes.push(movementAccountLabel(k)+"帳面餘額比已分配生活費少 "+formatMoney(life.cash[k]-t[k])+"。");
  }
  if(data.accountOpening.debit!==undefined){const short=Math.max(0,Math.max(0,t.credit)-t.bank-t.debit);if(short>0)notes.push("兩銀行不足以覆蓋帳本待繳卡費 "+formatMoney(short)+"。");}
 }
 const key=dateKey(new Date()).slice(0,7),reserve=data.monthBudgets?.[key]?.reserve??DEFAULT_RESERVE;if(settlementData(key).net<reserve)notes.push("本月生活費結餘已低於預備金 "+formatMoney(reserve)+"。");
 return notes;
}
function focusLifeAdjustment(id){
 activateTab("accounts",false);const fold=document.getElementById("accountMovementsFold");if(fold)fold.open=true;
 const row=[...document.getElementById("accountMovements").children].find(e=>e.dataset.movementId===id);
 if(row){row.classList.add("life-issue-highlight");scrollAppTo(row,"center","smooth");setTimeout(()=>row.classList.remove("life-issue-highlight"),4000);}
}
function renderLifeIssues(life){
 const box=document.getElementById("lifeFundingIssues");box.replaceChildren();box.hidden=!life.issues.length;
 if(!life.issues.length)return;
 const heading=document.createElement("h3");heading.className="account-issue-title";heading.textContent="待確認明細（"+life.issues.length+" 筆）";box.append(heading);
 for(const {kind,row:r} of life.issues.slice().reverse()){
  const names={transfer:"資金轉移",withdraw:"提款",deposit:"現金存入",payment:"信用卡繳款"};
  let title,detail,reason,action,label;
  if(kind==="movement"){
   const from=r.type==="withdraw"?"bank":r.type==="deposit"?"cash":r.from||"bank",to=r.type==="withdraw"?"cash":r.type==="deposit"?"bank":r.to;
   title=names[r.type]||"帳戶流水";detail=movementAccountLabel(from)+(r.type==="payment"?" → 信用卡":to?" → "+movementAccountLabel(to):"");
   reason="這筆未選生活費或個人存款。";label="確認來源";action=()=>editMovement(r.id);
  }else if(kind==="adjustment"){
   title="對帳調整";detail=paymentLabel(r.account);reason="此筆只核對帳面差額，未指定生活費歸屬。請核對原因，必要時重新設定起算金額。";label="查看流水";action=()=>focusLifeAdjustment(r.id);
  }else if(kind==="subscription"){
   title=r.name||"固定支出";detail="固定支出扣款";reason="這筆扣款的付款帳戶未確認，請核對原始扣款紀錄。";
  }else{
   title=r.name||"日常支出";detail="日常記帳";reason="尚未選擇實際付款帳戶。";label="編輯記帳";action=()=>editRecord(r.id);
  }
  const item=document.createElement("div");item.className="life-issue-item";
  const top=document.createElement("div");top.className="life-issue-top";const name=document.createElement("strong"),amount=document.createElement("strong");name.textContent=title;amount.textContent=(kind==="adjustment"&&Number(r.amount)<0?"−":"")+formatMoney(Math.abs(Number(r.amount)||0));top.append(name,amount);
  const meta=document.createElement("p");meta.className="life-issue-meta";meta.textContent=r.date+" · "+detail+(r.note?" · "+r.note:"");
  const why=document.createElement("p");why.className="life-issue-reason";why.textContent=reason;item.append(top,meta,why);
  if(action){const button=document.createElement("button");button.type="button";button.className="text-link life-issue-action";button.textContent=label+" ›";button.onclick=action;item.append(button);}
  box.append(item);
 }
}
function renderLifeFunding(){
 const life=lifeFunding(),t=fundTotals(),today=dateKey(new Date()),key=today.slice(0,7),s=settlementData(key),reserve=data.monthBudgets?.[key]?.reserve??DEFAULT_RESERVE,known=lifeAllocationKnown(life);
 document.getElementById("lifeFundingMonth").textContent=key+" · "+(known?"已設定分配":"資金分配待確認");
 document.getElementById("lifeFundingBudget").textContent=formatMoney(s.net);
 for(const k of LIFE_ACCOUNTS){const el=document.getElementById("lifeFunding-"+k);el.textContent=!known||life.cash[k]<0?"待確認":formatMoney(life.cash[k]);el.classList.toggle("life-pending",!known||life.cash[k]<0);document.getElementById("lifeLabel-"+k).textContent=movementAccountLabel(k);}
 const total=document.getElementById("lifeFundingTotal"),totalKnown=known&&LIFE_ACCOUNTS.every(k=>life.cash[k]>=0);total.textContent=totalKnown?formatMoney(lifeSum(life.cash)):"—";total.classList.toggle("life-pending",!totalKnown);
 document.getElementById("lifeFundingReserve").textContent=formatMoney(reserve);
 const hints=lifeAllocationNotes(life);if(!t)hints.push("尚未設定帳戶期初餘額，無法核對銀行帳面資金。");else if(data.accountOpening.debit===undefined)hints.push("中信期初餘額尚未設定。");
 const info=document.getElementById("lifeFundingInfo");info.textContent=hints.join(" ");info.hidden=!hints.length;renderLifeIssues(life);
 const notes=lifeWarnings(t,life),el=document.getElementById("lifeFundingWarning");el.textContent=notes.join(" ");el.hidden=!notes.length;
}
function openLifeFunding(){
 const x=lifeInitial(dateKey(new Date()).slice(0,7));document.getElementById("lifeStartDate").value=x.date;
 for(const k of LIFE_ACCOUNTS){document.getElementById("lifeStart-"+k).value=x[k];document.getElementById("lifeStartLabel-"+k).textContent=movementAccountLabel(k);}
 document.getElementById("lifeFundingModal").classList.add("show");
}
function saveLifeFunding(){
 const date=document.getElementById("lifeStartDate").value,key=dateKey(new Date()).slice(0,7),x={date};
 if(!validActualDate(date)||date.slice(0,7)!==key){alert("起算日必須是本月已到的日期。");return;}
 for(const k of LIFE_ACCOUNTS){const raw=document.getElementById("lifeStart-"+k).value,n=Number(raw);if(raw===""||!Number.isFinite(n)||n<0){alert("請完整輸入非負金額。");return;}x[k]=n;}
 if(!confirm("確認 "+date+" 當日交易前的生活費資金分配？此設定不會修改預算或帳戶實際餘額。"))return;
 (data.lifeFunding??={})[key]=x;saveData();closeModal("lifeFundingModal");render();
}
function movementProjection(type,from,to,amount,date,source){
 const entries=accountEntries().filter(r=>r.id!==editingMovementId);
 const before=fundTotals(entries),prior=lifeFunding(entries),nextEntries=[...entries,{type,from,to,amount,date,fundingSource:source}];
 return {before,prior,after:fundTotals(nextEntries),life:lifeFunding(nextEntries)};
}
function movementWarning(p,from,amount,source,type,date){
 const notes=[];
 if(!p.before||!p.after)return notes;
 if(data.accountOpening&&date<data.accountOpening.date)notes.push("交易早於帳戶起算日，不會反映於帳面餘額。");
 if(type!=="income"&&(from!=="debit"||data.accountOpening.debit!==undefined)&&p.before[from]<amount)notes.push("轉出帳戶帳面餘額不足。");
 if(lifeAllocationKnown(p.prior)&&date>=p.prior.initial.date&&type!=="income"){
  if(source==="monthly"&&p.prior.cash[from]<amount)notes.push("所選帳戶的本月生活費資金不足。");
  if(source==="savings"&&p.after[from]<Math.max(0,p.life.cash[from]))notes.push("非本月生活費資金不足，可能動用已保留的生活費。");
 }
 notes.push(...lifeWarnings(p.after,p.life));
 return [...new Set(notes)];
}

function renderMovementImpact(){
 const type=document.getElementById("movementType").value,from=document.getElementById("movementFrom").value,to=document.getElementById("movementTo").value;
 document.getElementById("movementFromGroup").hidden=type==="income";
 document.getElementById("movementToGroup").hidden=type==="payment";document.getElementById("movementBillGroup").hidden=type!=="payment";if(type==="payment")refreshBillChoices(editingMovementId?document.getElementById("movementBill").value:null);
 const group=document.getElementById("movementSourceGroup"),source=document.getElementById("movementSource").value,amount=Number(document.getElementById("movementAmount").value),date=document.getElementById("movementDate").value;
 group.hidden=type==="income";
 const message=type==="income"?movementAccountLabel(to)+" 增加；生活預算不變。":type==="payment"?movementAccountLabel(from)+" 減少、信用卡負債減少；生活預算不再扣一次。":movementAccountLabel(from)+" → "+movementAccountLabel(to)+"；總資產及生活預算不變。";
 document.getElementById("movementImpact").textContent=message;
 const preview=document.getElementById("movementPreview"),warning=document.getElementById("movementWarning"),info=document.getElementById("movementFundingInfo");preview.replaceChildren();warning.hidden=true;info.hidden=true;
 if(!validActualDate(date)||!Number.isFinite(amount)||amount<=0||(type==="transfer"&&from===to))return;
 const p=movementProjection(type,from,to,amount,date,source);
 const row=(label,value)=>{const r=document.createElement("div");r.className="account-period";const l=document.createElement("span"),v=document.createElement("strong");l.textContent=label;v.textContent=value;r.append(l,v);preview.append(r);};
 if(p.after)for(const k of LIFE_ACCOUNTS.filter(k=>type==="income"?k===to:type==="payment"?k===from:k===from||k===to)){row(movementAccountLabel(k)+" 帳面餘額",formatMoney(p.before[k])+" → "+formatMoney(p.after[k]));if(date>=p.prior.initial.date&&type!=="income"&&source&&lifeAllocationKnown(p.prior))row("其中本月生活費資金", (p.prior.cash[k]<0?"待確認":formatMoney(p.prior.cash[k]))+" → "+(p.life.cash[k]<0?"待核對":formatMoney(p.life.cash[k])));}
 row("本月生活費預算結餘（不變）",formatMoney(settlementData(dateKey(new Date()).slice(0,7)).net));
 const notes=movementWarning(p,from,amount,source,type,date),hints=[];if(!p.before)hints.push("尚未設定帳戶餘額，無法預覽。");if(type!=="income"&&!source)hints.push("請選擇資金來源。");if(!lifeAllocationKnown(p.prior))hints.push("生活費分配尚待確認，本次仍可記錄資金來源；暫不顯示各帳戶生活費預覽。");info.textContent=hints.join(" ");info.hidden=!hints.length;
 warning.textContent=notes.join(" ");warning.hidden=!notes.length;
}
function openAccountMovement(kind="all"){editingMovementId=null;document.getElementById("movementTitle").textContent="新增帳戶流水";document.getElementById("movementBill").value="";
 const select=document.getElementById("movementType"),allowed=kind==="transfer"?["transfer"]:kind==="income"?["income"]:kind==="payment"?["payment"]:["income","transfer","payment"];
 for(const opt of select.options){opt.hidden=!allowed.includes(opt.value);opt.disabled=!allowed.includes(opt.value);}
 select.value=allowed[0];document.getElementById("movementFrom").value="bank";document.getElementById("movementTo").value=kind==="transfer"?"debit":"bank";document.getElementById("movementSource").value="";
 document.getElementById("movementDate").value=dateKey(new Date());refreshBillChoices();document.getElementById("movementAmount").value="";document.getElementById("movementNote").value="";renderMovementImpact();document.getElementById("accountModal").classList.add("show");
}
function saveAccountMovement(){
 const date=document.getElementById("movementDate").value,type=document.getElementById("movementType").value,amount=Number(document.getElementById("movementAmount").value),note=document.getElementById("movementNote").value.trim(),from=document.getElementById("movementFrom").value,to=document.getElementById("movementTo").value;
 if(!validActualDate(date)||!Number.isFinite(amount)||amount<=0||!["income","transfer","payment"].includes(type)){alert("請輸入有效日期及金額");return;}
 if(type==="transfer"&&from===to){alert("轉出與轉入帳戶不可相同");return;}
 if(type==="payment"&&from==="cash"){alert("請選擇銀行扣款帳戶");return;}
 const fundingSource=type==="income"?"":document.getElementById("movementSource").value;if(type!=="income"&&!["monthly","savings"].includes(fundingSource)){alert("請選擇轉出／繳款資金來源");return;}
 const projection=movementProjection(type,from,to,amount,date,fundingSource),notes=movementWarning(projection,from,amount,fundingSource,type,date);if(notes.length&&!confirm(notes.join("\n")+"\n仍要儲存這筆帳戶流水？"))return;
 const billDue=type==="payment"?document.getElementById("movementBill").value:"";if(billDue&&dateKey(parseDate(billDue))!==billDue){alert("請輸入有效帳期");return;}const rows=data.accountMovements??=[],index=rows.findIndex(r=>r.id===editingMovementId);if(editingMovementId&&index<0){alert("原紀錄已不存在");return;}const r={...(index>=0?rows[index]:{}),id:editingMovementId||crypto.randomUUID(),date,type,amount,note,from,to,billDue,fundingSource};if(index>=0)rows[index]=r;else rows.push(r);editingMovementId=null;saveData();closeModal("accountModal");render();
}
function deleteMovement(id){if(!confirm("刪除這筆帳戶流水？"))return;data.accountMovements=(data.accountMovements||[]).filter(x=>x.id!==id);saveData();render();}
function confirmFixedCharge(id){
 const item=fixedForMonth().find(x=>x.id===id);if(!item)return;
 const key=monthKey(),list=data.subscriptionCharges||[],existing=list.find(x=>x.fixedId===id&&x.month===key);
 if(existing){if(!confirm("取消已確認扣款？本月預留不變。"))return;data.subscriptionCharges=list.filter(x=>x.id!==existing.id);}
 else{
 const date=prompt("實際刷卡／扣款日期",fixedChargeDate(item,key));if(date===null)return;
 if(!validActualDate(date)||date.slice(0,7)!==key){alert("請輸入本月已發生的日期");return;}
 let method=item.method;if(!["credit","bank","cash","debit"].includes(method)){method=prompt("付款方式：credit 信用卡、bank 銀行、cash 現金、debit 中信簽帳卡","credit");if(!["credit","bank","cash","debit"].includes(method))return;}
 data.subscriptionCharges=[...list,{id:crypto.randomUUID(),fixedId:id,month:key,date,name:item.name,amount:Number(item.amount),method}];}
 saveData();render();
}

/* Virtual card reserve is derived, never a second expense or a bank transfer. */

let editingMovementId=null;
function openReconcile(){if(!data.accountOpening){setOpeningBalances();return;}document.getElementById("reconcileActual").value="";document.getElementById("reconcileNote").value="";renderReconcile();document.getElementById("reconcileModal").classList.add("show");}
function renderReconcile(){const k=document.getElementById("reconcileAccount").value,t=fundTotals(),raw=document.getElementById("reconcileActual").value;document.getElementById("reconcileBook").textContent=t?formatMoney(t[k]):"未設定";document.getElementById("reconcileDiff").textContent=t&&raw!==""?formatMoney(Number(raw)-t[k]):"—";}
function saveReconcile(){const k=document.getElementById("reconcileAccount").value,t=fundTotals(),raw=document.getElementById("reconcileActual").value,n=Number(raw),note=document.getElementById("reconcileNote").value.trim();if(!t||!["bank","debit","cash","credit"].includes(k)||!raw||!Number.isFinite(n)||n<0||!note){alert("請填實際餘額及原因");return;}if(k==="debit"&&data.accountOpening.debit===undefined){alert("請先設定期初餘額");return;}const amount=n-t[k];if(!confirm("確認調整 "+formatMoney(amount)+"？已知漏記支出請補登原交易。"))return;(data.accountMovements??=[]).push({id:crypto.randomUUID(),date:dateKey(new Date()),type:"adjustment",account:k,amount,note,observed:n,previousBalance:t[k]});saveData();closeModal("reconcileModal");render();}
function editMovement(id){const r=(data.accountMovements||[]).find(x=>x.id===id);if(!r||r.type==="adjustment")return;openAccountMovement("all");editingMovementId=id;document.getElementById("movementTitle").textContent="編輯帳戶流水";document.getElementById("movementType").value=["withdraw","deposit"].includes(r.type)?"transfer":r.type;document.getElementById("movementDate").value=r.date;document.getElementById("movementAmount").value=r.amount;document.getElementById("movementNote").value=r.note||"";document.getElementById("movementFrom").value=r.type==="deposit"?"cash":r.from||"bank";document.getElementById("movementTo").value=r.type==="withdraw"?"cash":r.to||"bank";document.getElementById("movementSource").value=r.fundingSource||"";refreshBillChoices(r.billDue||"");renderMovementImpact();}
function calculateCardPeriods(entries,opening,today,dueFor){const periods={};const get=k=>periods[k]??={due:k,charges:0,paid:0};let unallocated=Number(opening.credit)||0;for(const r of entries.filter(x=>x.date>=opening.date&&x.date<=today)){const n=Number(r.amount)||0;if(r.type==="credit")get(dueFor(r.date)).charges+=n;if(r.type==="payment"){if(r.billDue)get(r.billDue).paid+=n;else unallocated-=n;}if(r.type==="adjustment"&&r.account==="credit")unallocated+=n;}return {periods:Object.values(periods).sort((a,b)=>a.due.localeCompare(b.due)),unallocated};}

function billClosingDate(due,opening){const d=parseDate(due);return dateKey(new Date(d.getFullYear(),d.getMonth()-1,opening.cutoff||12));}
function billRows(asOf,excludeId=null){
 const o=data.accountOpening;if(!o)return [];
 const p=calculateCardPeriods(accountEntries().filter(r=>r.id!==excludeId),o,asOf,cardDue),map=new Map(p.periods.map(x=>[x.due,x]));
 for(const [due,statement] of Object.entries(data.cardStatements||{})){if(statement&&billClosingDate(due,o)<=asOf&&!map.has(due))map.set(due,{due,charges:0,paid:0});}
 return [...map.values()].sort((a,b)=>a.due.localeCompare(b.due)).map(b=>{const statement=data.cardStatements?.[b.due],closed=billClosingDate(b.due,o)<=asOf,official=closed&&statement&&Number.isFinite(statement.amount)?statement.amount:null;return {...b,closed,official,remaining:(official??b.charges)-b.paid};});
}
function recommendBill(rows){return rows.find(b=>b.closed&&b.remaining>0.005)?.due||"";}
function refreshBillChoices(preferred=null){
 const date=document.getElementById("movementDate").value||dateKey(new Date()),select=document.getElementById("movementBill"),old=preferred===null?select.value:preferred,rows=billRows(date,editingMovementId);
 select.replaceChildren(new Option("不指定帳期／預繳",""));
 const suggested=recommendBill(rows);
 for(const b of rows){const d=parseDate(b.due),m=new Date(d.getFullYear(),d.getMonth()-1,1),label=m.getFullYear()+"/"+(m.getMonth()+1)+" 帳單 · "+b.due+" 到期 · "+(b.closed?"待繳 ":"未出帳 ")+formatMoney(Math.max(0,b.remaining))+(b.due===suggested?"（推薦）":"");select.append(new Option(label,b.due));}
 if(old&&!rows.some(b=>b.due===old))select.append(new Option(cardDueLabel(old)+" · "+old+" 到期（尚未分配金額）",old));
 select.value=preferred!==null?preferred:old||suggested;
 updateBillHint();
}
function updateBillHint(){const select=document.getElementById("movementBill"),row=billRows(document.getElementById("movementDate").value||dateKey(new Date()),editingMovementId).find(b=>b.due===select.value);document.getElementById("movementBillHint").textContent=row?"對應帳單尚待繳 "+formatMoney(Math.max(0,row.remaining))+"；"+(row.official!==null?"正式帳單":"依記帳估算")+"。":"未指定帳期；只減少總信用卡負債。";}
function fillBillAmount(){const row=billRows(document.getElementById("movementDate").value||dateKey(new Date()),editingMovementId).find(b=>b.due===document.getElementById("movementBill").value);if(row&&row.remaining>0){document.getElementById("movementAmount").value=row.remaining;renderMovementImpact();}}
function openStatement(due=""){
 if(!data.accountOpening){setOpeningBalances();return;}
 const o=data.accountOpening,today=dateKey(new Date()),now=parseDate(today),last=new Date(now.getFullYear(),now.getMonth()-(now.getDate()<(o.cutoff||12)?1:0)+1,o.payDay||1);
 document.getElementById("statementDue").value=due||dateKey(last);loadStatement();document.getElementById("statementModal").classList.add("show");
}
function loadStatement(){const due=document.getElementById("statementDue").value,old=data.cardStatements?.[due];document.getElementById("statementAmount").value=old?.amount??"";document.getElementById("statementNote").value=old?.note||"";const row=billRows(dateKey(new Date())).find(b=>b.due===due);document.getElementById("statementEstimate").textContent="帳本刷卡 "+formatMoney(row?.charges||0)+"；已指定繳款 "+formatMoney(row?.paid||0)+"。";}
function saveStatement(){const due=document.getElementById("statementDue").value,raw=document.getElementById("statementAmount").value,amount=Number(raw),o=data.accountOpening,note=document.getElementById("statementNote").value.trim();if(!o||!due||dateKey(parseDate(due))!==due||parseDate(due).getDate()!==(o.payDay||1)||billClosingDate(due,o)>dateKey(new Date())||!raw||!Number.isFinite(amount)||amount<0){alert("請輸入已結帳帳期的繳款日與正式帳單金額");return;}data.cardStatements={...(data.cardStatements||{}),[due]:{amount,note,updatedAt:new Date().toISOString()}};saveData();closeModal("statementModal");render();}
function deleteStatement(){const due=document.getElementById("statementDue").value;if(!data.cardStatements?.[due])return;if(!confirm("移除正式帳單金額？刷卡及繳款紀錄仍保留。"))return;delete data.cardStatements[due];saveData();closeModal("statementModal");render();}


function cardSourceBreakdown(entries,opening,asOf,due,dueFor){
 const groups=new Map();
 for(const r of entries){
 if(r.type!=="credit"||r.date<opening.date||r.date>asOf||dueFor(r.date)!==due)continue;
 const month=r.budgetSource==="savings"?r.date.slice(0,7):r.fixedId&&r.month?r.month:r.date.slice(0,7);
 const source=r.budgetSource==="savings"?"savings":"monthly",key=month+"|"+source;
 const g=groups.get(key)||{month,source,amount:0,count:0};g.amount+=Number(r.amount)||0;g.count++;groups.set(key,g);
 }
 return [...groups.values()].sort((a,b)=>a.month.localeCompare(b.month)||a.source.localeCompare(b.source));
}
function paintCardSources(parent,b,asOf){
 const groups=cardSourceBreakdown(accountEntries(),data.accountOpening,asOf,b.due,cardDue);
 const details=document.createElement("details");details.className="card-source-details";
 const heading=document.createElement("summary");heading.textContent="查看消費月份與預算來源";details.append(heading);
 const line=(label,value)=>{const row=document.createElement("div");row.className="card-source-line";const a=document.createElement("span"),n=document.createElement("strong");a.textContent=label;n.textContent=formatMoney(value);row.append(a,n);details.append(row);};
 for(const g of groups)line(g.month+" "+(g.source==="savings"?"個人存款（預算外）":"生活預算")+" · "+g.count+" 筆",g.amount);
 line("已記錄刷卡合計",b.charges);
 if(b.official!==null){line("正式帳單與記帳差額（來源未確認）",b.official-b.charges);line("正式帳單總額",b.official);}
 line("已指定繳款",b.paid);line("帳期剩餘淨額",b.remaining);
 const note=document.createElement("p");note.className="fund-note";note.textContent="來源為原始刷卡消費的預算歸屬；繳款不再次扣生活預算。部分繳款僅沖銷帳單總額，不推定已支付哪個月份。期初卡費及未指定帳期款項另列。";details.append(note);parent.append(details);
}

function renderCardManagement(){const box=document.getElementById("cardCycles");box.replaceChildren();const o=data.accountOpening;if(!o){box.textContent="設定期初餘額後即可查看帳期。";return;}const today=dateKey(new Date()),p=calculateCardPeriods(accountEntries(),o,today,cardDue),rows=billRows(today);const row=(label,amount,sub,due)=>{const el=document.createElement("div");el.className="account-period";const a=document.createElement("div"),b=document.createElement("strong"),c=document.createElement("small"),n=document.createElement("strong");b.textContent=label;c.textContent=sub;n.textContent=formatMoney(amount);a.append(b,c);if(due){const pay=document.createElement("button");pay.type="button";pay.className="text-link due-pay-link";pay.textContent=due+" 繳款 ›";pay.onclick=()=>openPaymentForDue(due);a.append(pay);const button=document.createElement("button");button.type="button";button.className="text-link";button.textContent="確認正式帳單";button.onclick=()=>openStatement(due);a.append(button);}el.append(a,n);box.append(el);};row("未分配帳期淨額",p.unallocated,"期初卡費、未指定繳款與對帳差額");for(const b of rows){const d=parseDate(b.due),m=new Date(d.getFullYear(),d.getMonth()-1,1);row(m.getFullYear()+"/"+(m.getMonth()+1)+" 帳單 · "+b.due+" 到期",b.remaining,(b.official!==null?(b.remaining<=0?"已結清／溢繳":"正式帳單待繳"):b.closed?"估算已出帳":"估算未出帳")+" · 已繳 "+formatMoney(b.paid)+(b.official!==null?" · 帳單與記帳差額 "+formatMoney(b.official-b.charges):""),b.closed?b.due:null);paintCardSources(box,b,today);}const note=document.createElement("p");note.className="fund-note";note.textContent="正式帳單只供核對及繳款配對，不會自動增加負債或消費；若有差額請補登漏記或調整帳期。未指定繳款仍獨立列示。";box.append(note);}

function fundTotals(entries=accountEntries()){
 const o=data.accountOpening;if(!o)return null;
 const t={bank:Number(o.bank)||0,cash:Number(o.cash)||0,debit:Number(o.debit)||0,credit:Number(o.credit)||0},today=dateKey(new Date());
 for(const r of entries.filter(x=>x.date>=o.date&&x.date<=today)){
 const n=Number(r.amount)||0;
 switch(r.type){case "reimbursement":if(["bank","debit","cash"].includes(r.to))t[r.to]+=n;break;case "adjustment":if(["bank","debit","cash","credit"].includes(r.account))t[r.account]+=n;break;case "bank":t.bank-=n;break;case "debit":t.debit-=n;break;case "cash":t.cash-=n;break;case "credit":t.credit+=n;break;case "income":t[r.to||"bank"]+=n;break;case "transfer":if(["bank","debit","cash"].includes(r.from)&&["bank","debit","cash"].includes(r.to)){t[r.from]-=n;t[r.to]+=n;}break;case "withdraw":t.bank-=n;t.cash+=n;break;case "deposit":t.bank+=n;t.cash-=n;break;case "payment":t[r.from||"bank"]-=n;t.credit-=n;break;}
 }return t;
}

function creditReserveParts(periods,unallocated,closedFor){
 let closed=0,open=0,unknown=Number(unallocated)||0;
 for(const p of periods){const n=p.charges-p.paid;if(n<0)unknown+=n;else if(closedFor(p.due))closed+=n;else open+=n;}
 return {closed,open,unknown,total:Math.max(0,closed+open+unknown)};
}

function renderAccountingIssues(t,o,today){
 const box=document.getElementById("homeAccountingIssues");box.replaceChildren();
 if(!t)return;
 const unknown=(data.records||[]).filter(r=>r.date>=o.date&&r.date<=today&&!["bank","cash","credit","debit"].includes(r.method)).sort((a,b)=>b.date.localeCompare(a.date));
 const gaps=billRows(today).filter(b=>b.official!==null&&Math.abs(b.official-b.charges)>0.005);
 if(!unknown.length&&!gaps.length)return;
 const title=document.createElement("h3");title.className="account-issue-title";title.textContent="待處理帳務";box.append(title);
 function item(label,sub,action){const b=document.createElement("button");b.type="button";b.className="account-issue-row";const left=document.createElement("span"),strong=document.createElement("strong"),small=document.createElement("small"),arrow=document.createElement("span");strong.textContent=label;small.textContent=sub;arrow.textContent="›";left.append(strong,small);b.append(left,arrow);b.onclick=action;box.append(b);}
 if(unknown.length){const h=document.createElement("p");h.className="fund-note";h.textContent="未分類支出 "+unknown.length+" 筆，合計 "+formatMoney(unknown.reduce((n,r)=>n+(Number(r.amount)||0),0))+"。請確認實際付款方式；勿重複補登。";box.append(h);for(const r of unknown)item(r.name+" · "+formatMoney(r.amount),r.date+" · 指定付款帳戶",()=>editRecord(r.id));}
 if(gaps.length){const h=document.createElement("p");h.className="fund-note";h.textContent="正式帳單與已記錄刷卡有差額。可能包含期初卡費或入帳跨期；不要為消除警告而重複記帳。";box.append(h);for(const b of gaps)item(cardDueLabel(b.due)+" · 差額 "+formatMoney(b.official-b.charges),"正式 "+formatMoney(b.official)+" ／ 已記錄 "+formatMoney(b.charges)+" · 點擊核對",()=>openStatement(b.due));}
}

function renderNetOverview(t){
 const set=(id,n)=>{document.getElementById(id).textContent=t?formatMoney(n):"未設定";};
 const today=dateKey(new Date()),o=data.accountOpening;
 const assets=t?t.bank+t.debit+t.cash:0,credit=t?Math.max(0,t.credit):0;
 const p=o?calculateCardPeriods(accountEntries(),o,today,cardDue):{periods:[],unallocated:0};
 const parts=creditReserveParts(p.periods,p.unallocated,due=>billClosingDate(due,o)<=today);
 for(const [id,n] of [["homeNet",assets-credit],["homeGross",assets],["homeCreditReserve",credit],["creditPageTotal",credit],["creditPageBilled",parts.closed],["creditPageUnbilled",parts.open],["creditPageUnknown",parts.unknown],["fundGross",assets],["fundBilled",parts.closed],["fundUnbilled",parts.open],["fundUnallocated",parts.unknown]])set(id,n);
 document.getElementById("creditPageName").textContent=paymentLabel("credit");document.getElementById("creditPageCycle").textContent=o?"每月 "+o.cutoff+" 日結帳・次月 "+o.payDay+" 日繳款（估算）":"尚未設定信用卡期初資料";
 const status=document.getElementById("homeNetWarning"),warnings=[];
 if(!t)warnings.push("請先設定期初餘額。");
 if(t&&o.debit===undefined)warnings.push("中信期初餘額未設定，金額暫估。");
 if(t&&t.bank+t.debit<credit)warnings.push("兩銀行卡費準備金不足 "+formatMoney(credit-t.bank-t.debit)+"。");
 if(t&&t.credit<0)warnings.push("信用卡有溢繳或差額；未計入可用現金。");
 if(t&&accountEntries().some(r=>r.date>=o.date&&r.date<=today&&r.type==="unknown")||(t&&(data.records||[]).some(r=>r.date>=o.date&&r.date<=today&&!["bank","cash","credit","debit"].includes(r.method))))warnings.push("有未分類支出，帳面資金可能高估。");
 if(t&&billRows(today).some(b=>b.official!==null&&Math.abs(b.official-b.charges)>0.005))warnings.push("正式帳單有未核對差額，淨資金仍依帳本計算。");
 status.textContent=warnings.join(" ");status.hidden=!warnings.length;renderAccountingIssues(t,o,today);
}

function renderFunds(){
 const t=fundTotals(),set=(id,n)=>document.getElementById(id).textContent=t?formatMoney(n):"未設定";
 renderNetOverview(t);renderLifeFunding();set("fundNet",t?t.bank+t.debit+t.cash-Math.max(0,t.credit):0);set("fundBank",t?.bank);set("fundCash",t?.cash);set("fundDebit",t?.debit);set("fundCredit",t?Math.max(0,t.credit):0);set("fundFree",t?t.bank+t.debit-Math.max(0,t.credit):0);
 const warning=document.getElementById("fundWarning");
 warning.textContent=!t?"請先設定帳戶期初餘額。":t.credit<0?"信用卡出現溢繳或帳務差額，請核對帳單。":t.bank+t.debit<t.credit?"銀行餘額不足以覆蓋已記錄待繳卡費，尚差 "+formatMoney(t.credit-t.bank-t.debit)+"。":"";
 if(t&&data.accountOpening.debit===undefined){document.getElementById("fundDebit").textContent="待設定";warning.textContent+=" 中信期初餘額尚未設定，目前淨資金僅為暫估。";}
 if(t&&(data.records||[]).some(r=>r.date>=data.accountOpening.date&&r.date<=dateKey(new Date())&&!["bank","cash","credit","debit"].includes(r.method)))warning.textContent+=" 有未分類支出未納入帳戶餘額，請核對。";
}
function settlementData(key){
 const x=data.monthBudgets?.[key],budget=Number.isSafeInteger(x?.budget)&&x.budget>=0?x.budget:DEFAULT_MONTHLY_BUDGET;
 const records=(data.records||[]).filter(r=>String(r.date).slice(0,7)===key),charges=(data.subscriptionCharges||[]).filter(r=>r.month===key);
 const fixed=fixedForMonth(key),ids=new Set(charges.map(r=>r.fixedId));
 const regular=budgetExpenseTotal(records),outside=savingsExpenseTotal(records),confirmed=charges.reduce((n,r)=>n+(Number(r.amount)||0),0);
 const pending=fixed.filter(r=>!ids.has(r.id)).reduce((n,r)=>n+(Number(r.amount)||0),0);
 const credit=[...records,...charges].filter(r=>r.method==="credit").reduce((n,r)=>n+(Number(r.amount)||0),0);
 const refunds=records.filter(r=>!isSavingsSpend(r)).reduce((n,r)=>n+advanceReceived(r.id),0),carry=carriedReturns(key);
 const unknown=records.filter(r=>!["bank","cash","credit","debit"].includes(r.method)).length;
 return {budget,regular,confirmed,pending,credit,unknown,net:budget+carry-regular-confirmed-pending,...(refunds?{refunds}:{}),...(carry?{carry}:{}),...(outside?{outside}: {})};
}
function settlementSignature(x){return JSON.stringify(x);}
function confirmSettlement(){
 const key=monthKey(),now=dateKey(new Date()).slice(0,7),x=settlementData(key);
 if(key>=now){alert("月份結束後才能確認結算");return;}
 if(x.pending>0){alert("仍有未確認的固定支出，請先核對扣款");return;}
 if(!confirm("確認 "+key+" 生活費結餘 "+formatMoney(x.net)+"？請先確認當月支出及帳單完整。此操作不會轉帳。"))return;
 data.monthSettlements={...(data.monthSettlements||{}),[key]:{signature:settlementSignature(x),net:x.net,confirmedAt:new Date().toISOString()}};saveData();render();
}
function renderSettlement(){
 const key=monthKey(),x=settlementData(key),now=dateKey(new Date()).slice(0,7),saved=data.monthSettlements?.[key],valid=saved?.signature===settlementSignature(x),box=document.getElementById("settlementRows");
 const row=(parent,label,value)=>{const div=document.createElement("div");div.className="settlement-row";const a=document.createElement("span"),b=document.createElement("strong");a.textContent=label;b.textContent=value;div.append(a,b);parent.append(div);};
 box.replaceChildren();document.getElementById("settlementMonth").textContent=key+" · 依消費月份計算";
 for(const [label,n] of [["每月生活費預算",x.budget],...(x.carry?[["上月回沖轉入",x.carry]]:[]),...(x.refunds?[["原消費月份已回沖（已反映淨支出）",x.refunds]]:[]),["預算內支出（含活動）",-x.regular],["已確認固定支出",-x.confirmed],["尚未確認固定支出預留",-x.pending],["另用個人存款（不扣結餘）",-(x.outside||0)],["實際總消費",x.regular+(x.outside||0)+x.confirmed],["其中已記錄信用卡消費",x.credit]])row(box,label,formatMoney(n));
 const reserve=monthlyOverviewValues(key);row(box,"未動用預備金（結餘內含）",formatMoney(reserve.reserveUse.remaining));row(box,"週結餘抵扣（已反映在結餘）",formatMoney(reserve.weeklyUse.used));
 document.getElementById("settlementNet").textContent=formatMoney(x.net);
 document.getElementById("settlementLabel").textContent=valid?"本月已確認結餘":"本月預估結餘";
 document.getElementById("settlementNote").textContent="已扣刷卡消費，繳款不重複扣除。結餘非銀行餘額。"+(x.unknown?" 有 "+x.unknown+" 筆支出未分類付款方式。":"")+(saved&&!valid?" 舊帳已變更，請重新確認。":"");
 const btn=document.getElementById("settlementConfirm");btn.disabled=key>=now||x.pending>0||valid;btn.textContent=valid?"已確認結算":key>=now?"月底後開放結算":x.pending>0?"請先確認固定支出":"確認月底結算";
 const hist=document.getElementById("settlementHistory");hist.replaceChildren();let total=0,count=0;
 for(const [m,r] of Object.entries(data.monthSettlements||{}).sort((a,b)=>b[0].localeCompare(a[0]))){const ok=m<now&&r.signature===settlementSignature(settlementData(m));row(hist,m,ok?formatMoney(r.net):"待重新確認");if(ok){total+=Number(r.net)||0;count++;}}
 row(hist,"已確認結餘合計（"+count+" 個月）",formatMoney(total));
}

function renderAccounts(){
 const o=data.accountOpening,today=dateKey(new Date()),entries=accountEntries().filter(r=>r.date<=today),totals=fundTotals();
 const put=(box,str,action)=>{const row=document.createElement("div");row.className="saving-item";const span=document.createElement("span");span.textContent=str;row.append(span);if(action){const b=document.createElement("button");b.className="small-btn delete";b.textContent="×";b.onclick=action;row.append(b);}box.append(row);};
 const balances=document.getElementById("accountBalances");balances.replaceChildren();
 for(const [k,label,desc,icon] of [["bank",paymentLabel("bank"),"主要存款帳戶","bank"],["debit","中信銀行","簽帳金融卡帳戶","bank"],["cash","現金錢包","隨身現金","cash"],["credit",paymentLabel("credit"),"尚未清償卡費","credit"]]){
 const b=document.createElement("button");b.type="button";b.className="account-list-row"+(k==="credit"?" credit-row":"");b.onclick=()=>k==="credit"?activateTab("credit"):editOpeningAccount(k);
 const symbol=document.createElement("span");symbol.className="account-list-icon";symbol.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ACCOUNT_ICON_PATHS[icon]+'</svg>';
 const text=document.createElement("span");text.className="account-list-text";const name=document.createElement("strong"),sub=document.createElement("small");name.textContent=label;sub.textContent=desc;text.append(name,sub);
 const amount=document.createElement("span");amount.className="account-list-value";amount.textContent=o&&(k!=="debit"||o.debit!==undefined)?formatMoney(totals[k]):"未設定";
 const arrow=document.createElement("span");arrow.className="account-list-chevron";arrow.textContent="›";arrow.setAttribute("aria-hidden","true");b.append(symbol,text,amount,arrow);balances.append(b);
 }
 renderCardManagement();
 const mov=document.getElementById("accountMovements");mov.replaceChildren();const names={income:"銀行入帳",withdraw:"提款",deposit:"現金存入",payment:"繳卡費",transfer:"資金轉移",adjustment:"對帳調整",reimbursement:"代墊回沖"};
 for(const r of (data.accountMovements||[]).slice().sort((a,b)=>b.date.localeCompare(a.date))){
 const row=document.createElement("div");row.className="account-period";row.dataset.movementId=r.id;const left=document.createElement("div"),name=document.createElement("strong"),sub=document.createElement("small"),actions=document.createElement("div");actions.className="movement-row-actions";
 name.textContent=(names[r.type]||"流水")+" "+formatMoney(r.amount);sub.textContent=r.date+(r.type==="adjustment"?" · "+paymentLabel(r.account):r.type==="transfer"?" · "+movementAccountLabel(r.from)+" → "+movementAccountLabel(r.to):r.type==="payment"?" · "+movementAccountLabel(r.from||"bank")+(r.billDue?" · 帳期 "+r.billDue:" · 未指定帳期"):r.type==="income"||r.type==="reimbursement"?" · "+movementAccountLabel(r.to||"bank"):"")+(["transfer","withdraw","deposit","payment"].includes(r.type)?" · "+({monthly:"本月生活費資金",savings:"非本月生活費資金"}[r.fundingSource]||"資金來源待確認"):"")+(r.note?" · "+r.note:"");left.append(name,sub);
 if(r.type!=="adjustment"&&r.type!=="reimbursement"){const edit=document.createElement("button");edit.type="button";edit.className="small-btn record-edit";edit.textContent="編輯";edit.onclick=()=>editMovement(r.id);actions.append(edit);}
 const del=document.createElement("button");del.type="button";del.className="small-btn delete";del.textContent="刪除";del.onclick=()=>deleteMovement(r.id);actions.append(del);row.append(left,actions);mov.append(row);}
 for(const id of ["recordMethod","fixedMethod"]){const sel=document.getElementById(id);for(const opt of sel.options)opt.textContent=paymentLabel(opt.value);}
}


/* Reusable expense names, stored in the existing private diary payload */
const DEFAULT_EXPENSE_ITEMS=["早餐","午餐","晚餐","宵夜","飲料","交通","加油","日用品","購物","娛樂","學習","醫療","其他"];
function expenseItems(){
 const list=Array.isArray(data.expenseItems)?data.expenseItems:DEFAULT_EXPENSE_ITEMS;
 return [...new Set(list.filter(x=>typeof x==="string"&&x.trim()).map(x=>x.trim().slice(0,40)))].slice(0,100);
}
function renderExpenseOptions(){
 const box=document.getElementById("expenseOptions"),hidden=document.getElementById("recordName");if(!box||!hidden)return;
 const selected=hidden.value;box.replaceChildren();
 for(const name of [...new Set([...expenseItems(),...(editingRecordId&&selected?[selected]:[])])]){
 const b=document.createElement("button");b.type="button";b.className="expense-option";b.textContent=name;b.setAttribute("aria-pressed",String(name===selected));
 b.onclick=()=>{hidden.value=name;for(const el of box.children)el.setAttribute("aria-pressed",String(el===b));};box.append(b);
 }
 if(selected&&!editingRecordId&&!expenseItems().includes(selected))hidden.value="";
}
function addExpenseItem(inputId,selectNow){
 const input=document.getElementById(inputId),name=input.value.trim().slice(0,40);if(!name){input.focus();return;}
 const list=expenseItems();if(!list.includes(name)){if(list.length>=100){alert("最多可設定100個項目");return;}data.expenseItems=[...list,name];saveData();}
 input.value="";if(selectNow)document.getElementById("recordName").value=name;renderExpenseOptions();renderExpenseManager();
}
function renderExpenseManager(){
 const box=document.getElementById("expenseItemManager");if(!box)return;box.replaceChildren();
 for(const name of expenseItems()){
 const row=document.createElement("div");row.className="saving-item";const label=document.createElement("span");label.textContent=name;
 const b=document.createElement("button");b.type="button";b.className="small-btn delete";b.textContent="移除";b.onclick=()=>{const list=expenseItems();if(list.length===1){alert("至少保留一個項目");return;}if(!confirm("從選單移除「"+name+"」？歷史記帳不受影響。"))return;data.expenseItems=list.filter(x=>x!==name);saveData();renderExpenseManager();renderExpenseOptions();};row.append(label,b);box.append(row);
 }
}

const DEFAULT_MONTHLY_BUDGET=15000, DEFAULT_RESERVE=1000;
function budgetSettings(){const x=data.monthBudgets?.[monthKey()];return {budget:Number.isSafeInteger(x?.budget)&&x.budget>=0?x.budget:DEFAULT_MONTHLY_BUDGET,reserve:Number.isSafeInteger(x?.reserve)&&x.reserve>=0?x.reserve:DEFAULT_RESERVE};}
function manualSavings(){return (data.savings||[]).filter(s=>s.month===monthKey()).reduce((sum,s)=>sum+Math.max(0,Number(s.amount)||0),0);}
function saveBudgetSettings(){
 const b=document.getElementById("monthlyBudgetInput"),r=document.getElementById("reserveInput");
 if(!b.value.trim()||!r.value.trim()){alert("請填寫預算及預備金");return;}
 const budget=Number(b.value),reserve=Number(r.value);
 if(!Number.isSafeInteger(budget)||!Number.isSafeInteger(reserve)||budget<0||reserve<0||reserve>budget){alert("請輸入有效的整數金額，預備金不可超過月預算");return;}
 const before=monthlyOverviewValues(monthKey()),original=data.monthBudgets;
 data.monthBudgets={...(data.monthBudgets||{}),[monthKey()]:{budget,reserve}};
 if(!confirmBudgetRecalculation(before,"調整預算")){data.monthBudgets=original;return;}
 saveData();render();alert("本月預算已重新計算");
}
function renderBudgetSettings(){
 const b=document.getElementById("monthlyBudgetInput"),r=document.getElementById("reserveInput");
 if(!b||!r)return;const x=budgetSettings();
 if(document.activeElement!==b&&document.activeElement!==r){b.value=x.budget;r.value=x.reserve;}
 document.getElementById("budgetMonthLabel").textContent=monthKey();
 document.getElementById("reserveSummary").textContent=formatMoney(x.reserve);
}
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

let cloudRevision = null, cloudDirty = false, cloudBusy = false, cloudConflict = false, cloudReady = false, cloudAuthExpired = false;
const cloudMetaKey = "weeklyDiaryCloudMetaV3";
try {
    const meta=JSON.parse(localStorage.getItem(cloudMetaKey)||"null");
    if(meta){if(Number.isSafeInteger(meta.revision)&&meta.revision>=0)cloudRevision=meta.revision;cloudDirty=!!meta.dirty;}
} catch {}
function persistLocal(){
    localStorage.setItem("weeklyDiaryData", JSON.stringify(data));
    localStorage.setItem(cloudMetaKey, JSON.stringify({revision:cloudRevision,dirty:cloudDirty}));
}
function cloudStatus(message){
    if(cloudAuthExpired)message="登入已失效；本機資料已保留"+(cloudDirty?"（尚未同步）":"");
    const el=document.getElementById("cloudSyncStatus");if(el)el.textContent=message;
    const panel=document.getElementById("cloudSyncPanel");
    if(panel){panel.classList.toggle("auth-expired",cloudAuthExpired);for(const b of panel.querySelectorAll("[data-auth-required]"))b.hidden=cloudAuthExpired;const login=document.getElementById("cloudLoginBtn");if(login)login.hidden=!cloudAuthExpired;}
    const shortcut=document.getElementById("syncShortcut"),label=document.getElementById("syncShortcutText");
    if(shortcut&&label){const problem=cloudAuthExpired||/衝突|未完成|無法|失效|尚未同步|待同步/.test(message);shortcut.hidden=!problem;label.textContent=cloudAuthExpired?"登入已失效 · 重新登入 ›":message+" · 同步設定 ›";label.onclick=cloudAuthExpired?reloginCloud:()=>activateTab("settings");}
}
function expireCloudSession(){cloudAuthExpired=true;cloudReady=false;cloudStatus("");if(document.getElementById("monthlyHomeStatus")){renderMonthlyOverview();}}
function reloginCloud(){
    if(cloudBusy){alert("請等候同步作業完成。");return;}
    try{persistLocal();}catch{alert("無法保存本機資料，請先下載備份。");return;}
    location.assign("/api/auth/login");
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
    if(cloudBusy||cloudConflict||cloudAuthExpired||!cloudReady||!cloudDirty)return;
    cloudBusy=true;
    let snapshot;
    try{
        snapshot=JSON.stringify(data);
        cloudStatus("同步中…");
        const r=await fetch("/api/data",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({revision:cloudRevision,data:JSON.parse(snapshot)})});
        if(r.status===409){cloudConflict=true;cloudStatus("版本衝突：本機資料保留，請先備份再載入雲端");return;}
        if(r.status===401){expireCloudSession();return;}
        if(!r.ok)throw Error("sync");
        cloudRevision=(await r.json()).revision;
        cloudDirty=JSON.stringify(data)!==snapshot;
        persistLocal();
        cloudStatus(cloudDirty?"尚有變更待同步":"已同步至雲端");
    }catch{cloudStatus("同步未完成，本機資料保留；可重試");}
    finally{cloudBusy=false;}
    if(cloudDirty&&!cloudConflict&&!cloudAuthExpired&&snapshot!==JSON.stringify(data))syncCloud();
}
async function refreshCloud(force=false){
    if(cloudBusy)return;
    if(!force&&cloudReady&&cloudDirty){await syncCloud();return;}
    cloudBusy=true;
    try{
        const r=await fetch("/api/data",{cache:"no-store"});
        if(r.status===401){expireCloudSession();return;}
        if(!r.ok)throw Error("load");
        const remote=await r.json();
        if(!Number.isSafeInteger(remote.revision)||remote.revision<0||(remote.data!==null&&!validDiary(remote.data)))throw Error("invalid");
        cloudAuthExpired=false;
        if(!force&&cloudDirty&&cloudRevision===null&&remote.revision===0&&remote.data===null)cloudRevision=0;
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
    if(cloudReady&&cloudDirty&&!cloudConflict&&!cloudAuthExpired)syncCloud();
}
async function loadCloudExplicit(){
    if(cloudAuthExpired){reloginCloud();return;}
    if(!confirm("將下載雲端版本並取代本機資料。請確認已下載本機備份，是否繼續？"))return;
    await refreshCloud(true);
}
async function logoutCloud(){
    if(cloudAuthExpired){reloginCloud();return;}
    if(cloudDirty||cloudBusy){alert("仍有本機變更未同步，請先同步或備份。");return;}
    const r=await fetch("/api/auth/logout",{method:"POST",redirect:"manual"});
    if(r.type==="opaqueredirect"||r.ok){localStorage.removeItem("weeklyDiaryData");localStorage.removeItem(cloudMetaKey);location.replace("/");}
    else if(r.status===401){expireCloudSession();}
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
 const weeks=[];for(const day of getMonthDays()){
 if(!weeks.length||day.getDay()===0)weeks.push({index:weeks.length+1,start:day,end:day,days:[]});
 const w=weeks[weeks.length-1];w.days.push(day);w.end=day;
 }return weeks;
}

function getWeekByDate(date){const k=dateKey(date);return getWeeks().find(w=>k>=dateKey(w.start)&&k<=dateKey(w.end))||getWeeks()[0];}

/* =========================================================
   固定支出 (Fixed Expenses) 相關計算
========================================================= */
function getTotalFixedExpenses(){
    return fixedForMonth().reduce((sum, item) => sum + Number(item.amount || 0), 0);
}

function getNetMonthlyBudget(){const x=budgetSettings();return Math.max(0,x.budget+carriedReturns(monthKey())-getTotalFixedExpenses()-x.reserve-manualSavings());}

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

function isSavingsSpend(r){return r.budgetSource==="savings";}

function advanceReceipts(id){return (data.accountMovements||[]).filter(r=>r.type==="reimbursement"&&r.recordId===id&&r.date<=dateKey(new Date()));}
function advanceReceived(id){return advanceReceipts(id).reduce((n,r)=>n+(Number(r.amount)||0),0);}
function advanceOutstanding(r){return Math.max(0,Number(r.advanceAmount||0)-advanceReceived(r.id));}
function netPersonalExpense(r){return Math.max(0,Number(r.amount||0)-advanceReceived(r.id));}
function returnedBudgetOn(key){return (data.accountMovements||[]).filter(m=>m.type==="reimbursement"&&m.allocation==="budget"&&m.date===key&&m.date<=dateKey(new Date())).reduce((n,m)=>{const r=(data.records||[]).find(x=>x.id===m.recordId);return n+(r&&!isSavingsSpend(r)&&r.date.slice(0,7)===key.slice(0,7)?Number(m.amount)||0:0);},0);}
function nextMonthKey(key){const d=parseDate(key.slice(0,7)+"-01");return dateKey(new Date(d.getFullYear(),d.getMonth()+1,1)).slice(0,7);}
function carriedReturns(key){return (data.accountMovements||[]).filter(m=>m.type==="reimbursement"&&m.allocation==="next"&&m.date<=dateKey(new Date())&&nextMonthKey(m.date)===key).reduce((n,m)=>{const r=(data.records||[]).find(x=>x.id===m.recordId);return n+(r&&!isSavingsSpend(r)?Number(m.amount)||0:0);},0);}
function openAdvance(id){const r=(data.records||[]).find(x=>x.id===id);if(!r)return;if(!["bank","cash","credit","debit"].includes(r.method)||!validActualDate(r.date)){alert("請先確認原交易日期與付款方式");return;}document.getElementById("advanceRecord").value=id;document.getElementById("advanceTitle").textContent=r.name+" · "+formatMoney(r.amount);document.getElementById("advanceAmount").value=r.advanceAmount??"";document.getElementById("advancePerson").value=r.advancePerson||"";document.getElementById("advanceModal").classList.add("show");}
function saveAdvance(){const r=(data.records||[]).find(x=>x.id===document.getElementById("advanceRecord").value),raw=document.getElementById("advanceAmount").value,n=Number(raw);if(!r||!raw||!Number.isFinite(n)||n<advanceReceived(r.id)||n<0||n>Number(r.amount)){alert("代墊金額不可超過原交易或低於已收款");return;}r.advanceAmount=n;r.advancePerson=document.getElementById("advancePerson").value.trim();saveData();closeModal("advanceModal");render();}
function refundAllocationFor(record,date){return record&&!isSavingsSpend(record)&&String(record.date).slice(0,7)===String(date).slice(0,7)?"budget":"save";}
function renderRefundRule(){
 const r=(data.records||[]).find(x=>x.id===document.getElementById("refundRecord").value),date=document.getElementById("refundDate").value,amount=Number(document.getElementById("refundAmount").value),line=document.getElementById("refundRule");
 if(!r||!validActualDate(date)||date<r.date){line.textContent="請確認收款日期";return;}
 if(isSavingsSpend(r)){line.textContent="回到個人存款，不增加生活費預算";return;}
 if(refundAllocationFor(r,date)==="budget"){line.textContent="自動回補 "+date.slice(0,7).replace("-"," 年 ")+" 月生活費"+(amount>0?" ＋"+formatMoney(amount):"");return;}
 line.textContent="跨月還款：回沖原月份結餘，不增加收款月生活費。";
}
function openReimbursement(id){const r=(data.records||[]).find(x=>x.id===id);if(!r||advanceOutstanding(r)<=0)return;document.getElementById("refundRecord").value=id;document.getElementById("refundTitle").textContent=r.name+" · 待收 "+formatMoney(advanceOutstanding(r));document.getElementById("refundDate").value=dateKey(new Date());document.getElementById("refundAmount").value=advanceOutstanding(r);document.getElementById("refundTo").value="bank";document.getElementById("refundNote").value="";renderRefundRule();document.getElementById("refundModal").classList.add("show");}
function saveReimbursement(){
 const r=(data.records||[]).find(x=>x.id===document.getElementById("refundRecord").value),date=document.getElementById("refundDate").value,amount=Number(document.getElementById("refundAmount").value),to=document.getElementById("refundTo").value;
 if(!r||!validActualDate(date)||date<r.date||!Number.isFinite(amount)||amount<=0||amount>advanceOutstanding(r)||!["bank","debit","cash"].includes(to)){alert("請確認收款日期、金額及帳戶");return;}
 if(data.accountOpening&&date<data.accountOpening.date){alert("收款日期早於帳戶起算日，請核對期初資料");return;}
 const allocation=refundAllocationFor(r,date);
 (data.accountMovements??=[]).push({id:crypto.randomUUID(),type:"reimbursement",recordId:r.id,date,amount,to,allocation,note:document.getElementById("refundNote").value.trim()});
 saveData();closeModal("refundModal");render();
}
function renderAdvances(){
 const box=document.getElementById("advanceList"),expanded=new Set([...box.querySelectorAll("details[open][data-advance-id]")].map(x=>x.dataset.advanceId)),settledOpen=!!document.getElementById("settledAdvancesFold")?.open;
 box.replaceChildren();
 const rows=(data.records||[]).filter(r=>Number(r.advanceAmount)>0).sort((a,b)=>b.date.localeCompare(a.date)),pending=rows.filter(r=>advanceOutstanding(r)>0),settled=rows.filter(r=>advanceOutstanding(r)<=0);
 document.getElementById("advanceOutstanding").textContent=formatMoney(pending.reduce((n,r)=>n+advanceOutstanding(r),0));
 const rowFor=r=>{
  const remaining=advanceOutstanding(r),received=advanceReceived(r.id),card=makeDisclosure(r.name||"代墊",{className:"advance-disclosure",open:expanded.has(r.id)});
  card.details.dataset.advanceId=r.id;const label=card.summary.querySelector(".disclosure-label"),date=document.createElement("small");date.textContent=r.date;label.append(date);
  card.value.hidden=false;card.value.textContent=remaining>0?formatMoney(remaining):"已結清";card.value.classList.toggle("advance-unpaid",remaining>0);card.value.classList.toggle("advance-settled",remaining<=0);
  const meta=document.createElement("p");meta.className="fund-note";meta.textContent=(r.advancePerson?r.advancePerson+" · ":"")+"原付 "+formatMoney(r.amount)+" · 代墊 "+formatMoney(r.advanceAmount)+" · 已收 "+formatMoney(received);card.body.append(meta);
  const actions=document.createElement("div");actions.className="advance-actions";
  const button=(label,action,primary=false)=>{const b=document.createElement("button");b.type="button";b.className=primary?"add-btn":"secondary-btn";b.textContent=label;b.onclick=action;return b;};
  if(remaining>0)actions.append(button("登錄還款",()=>openReimbursement(r.id),true));
  actions.append(button("編輯代墊",()=>openAdvance(r.id)));card.body.append(actions);
  const receipts=advanceReceipts(r.id);
  if(receipts.length){
   const title=document.createElement("p");title.className="advance-receipts-title";title.textContent="還款紀錄";card.body.append(title);
   for(const m of receipts){const line=document.createElement("div");line.className="advance-receipt";const left=document.createElement("div"),main=document.createElement("strong"),sub=document.createElement("small");main.textContent=formatMoney(m.amount);sub.textContent=m.date+" · "+movementAccountLabel(m.to)+" · "+({save:"保留結餘",budget:"回補同月生活費",next:"下月使用"}[m.allocation]||"保留結餘")+(m.note?" · "+m.note:"");left.append(main,sub);const undo=button("撤銷",()=>deleteMovement(m.id));undo.classList.add("advance-undo");undo.setAttribute("aria-label","撤銷 "+m.date+" 的還款 "+formatMoney(m.amount));line.append(left,undo);card.body.append(line);}
  }
  return card.details;
 };
 if(pending.length){const heading=document.createElement("h3");heading.className="advance-group-title";heading.textContent="待收款（"+pending.length+"）";box.append(heading);pending.forEach(r=>box.append(rowFor(r)));}
 else{const empty=document.createElement("p");empty.className="empty advance-empty";empty.textContent=rows.length?"沒有待收款":"尚無代墊款，從記帳紀錄設定代墊。";box.append(empty);}
 if(settled.length){const group=makeDisclosure("已結清（"+settled.length+"）",{id:"settledAdvancesFold",className:"inner-disclosure settled-advance-group",open:settledOpen});group.value.hidden=false;group.value.textContent=formatMoney(settled.reduce((n,r)=>n+advanceReceived(r.id),0));settled.forEach(r=>group.body.append(rowFor(r)));box.append(group.details);}
}

function budgetExpenseTotal(records){return records.filter(r=>!isSavingsSpend(r)).reduce((n,r)=>n+netPersonalExpense(r),0);}
function savingsExpenseTotal(records){return records.filter(isSavingsSpend).reduce((n,r)=>n+netPersonalExpense(r),0);}
function updateRecordBudgetSource(){const outside=document.getElementById("recordBudgetSource").value==="savings",group=document.getElementById("recordFutureGroup"),select=document.getElementById("recordFutureId");group.hidden=outside;select.disabled=outside;if(outside)select.value="";document.getElementById("recordSourceHint").textContent=outside?"只扣實際付款帳戶／增加信用卡負債，不扣每日、每週、每月生活費，也不沖銷活動。":"計入每月生活預算；如有活動規劃，儲存時可確認沖銷。";}
function linkedFuture(r){if(isSavingsSpend(r))return undefined;return (data.futureExpenses||[]).find(x=>x.id===r.futureId&&String(x.date).slice(0,7)===String(r.date).slice(0,7));}
function ordinarySpentOnDate(date){const k=typeof date==="string"?date:dateKey(date);return (data.records||[]).filter(r=>r.date===k&&!isSavingsSpend(r)&&!linkedFuture(r)).reduce((n,r)=>n+Number(r.amount||0),0)-returnedBudgetOn(k);}
function v2FutureSpentForItem(item){return (data.records||[]).filter(r=>!isSavingsSpend(r)&&r.futureId===item.id&&String(r.date).slice(0,7)===String(item.date).slice(0,7)).reduce((n,r)=>n+Number(r.amount||0),0);}
// Expire plans without deleting their accounting links.
function futureExpired(item,today=dateKey(new Date())){return /^\d{4}-\d{2}-\d{2}$/.test(String(item?.date||""))&&item.date<today;}
function futureAvailable(item){return !item.closed&&!futureExpired(item);}
function futureRemainingForItem(item){return futureAvailable(item)?Math.max(0,Number(item.total||0)-v2FutureSpentForItem(item)):0;}
function futureRecordEligible(item,recordDate,explicit=false){return !item.closed&&String(item.date).slice(0,7)===recordDate.slice(0,7)&&(futureAvailable(item)||(explicit&&futureExpired(item)&&recordDate<=item.date));}
function getFutureReservedTotal(){return getFutureForMonth().reduce((n,x)=>n+futureRemainingForItem(x),0);}
function allocateFutureSchedule(keys,net,items){
 const base=Math.max(0,net)/keys.length,daily=keys.map(()=>base),reserved=keys.map(()=>0),plans={};let shortage=0;
 for(const item of items.slice().sort((a,b)=>a.date.localeCompare(b.date))){
 const target=item.target,end=keys.indexOf(item.date);if(end<0)continue;
 let start=keys.findIndex(k=>k>=(item.reserveStart||keys[0]));if(start<0||start>end)start=end;
 let left=target;
 const distribute=indices=>{for(let j=0;j<indices.length;j++){const i=indices[j],capacity=indices.slice(j).reduce((n,k)=>n+daily[k],0),amount=capacity>0?Math.min(daily[i],left*daily[i]/capacity):0;daily[i]-=amount;reserved[i]+=amount;left=Math.max(0,left-amount);}};
 distribute(Array.from({length:end-start+1},(_,i)=>start+i));const beforeShortfall=left;
 distribute(Array.from({length:keys.length-end-1},(_,i)=>end+1+i));
 shortage+=left;plans[item.id]={target,beforeShortfall,shortage:left,start:keys[start],end:keys[end]};
 }return {keys,daily,reserved,plans,shortage};
}
function futureSchedule(){return allocateFutureSchedule(getMonthDays().map(dateKey),getNetMonthlyBudget(),getFutureForMonth().map(x=>({...x,target:v2FutureSpentForItem(x)+futureRemainingForItem(x)})));}
function renderRecordFutureOptions(){
 const select=document.getElementById("recordFutureId"),key=document.getElementById("recordDate").value.slice(0,7),old=select.value;
 select.replaceChildren(new Option("一般日常支出",""));
  const recordDate=document.getElementById("recordDate").value,existing=(data.records||[]).find(r=>r.id===editingRecordId)?.futureId;
  for(const item of (data.futureExpenses||[]).filter(x=>String(x.date).slice(0,7)===key&&(futureRecordEligible(x,recordDate,true)||existing===x.id)))select.append(new Option(item.name+"｜"+item.date+(futureExpired(item)?"（已歸檔）":item.closed?"（已完成）":""),item.id));
 if([...select.options].some(x=>x.value===old))select.value=old;
}
function closeFuturePlan(id){const item=data.futureExpenses.find(x=>x.id===id);if(!item)return;if(futureExpired(item)){alert("此規劃已自動歸檔。如需重新規劃，請先修改日期。");return;}if(!confirm(item.closed?"重新開啟規劃？":"確認已登錄實際支出？未使用預留將釋回本月預算。"))return;item.closed=!item.closed;saveData();render();}

/* =========================================================
   預算分配核心邏輯 (整合 V2 與固定支出扣減)
========================================================= */
function v2BaseDailyBudget(){return Math.max(0,getNetMonthlyBudget()-getFutureReservedTotal())/getMonthDays().length;}

function isCurrentViewingMonth(){
    const now = new Date();
    return now.getFullYear() === currentMonth.getFullYear() && now.getMonth() === currentMonth.getMonth();
}

function getCurrentFocusDate(){const days=getMonthDays(),now=new Date();now.setHours(0,0,0,0);return now<days[0]?days[0]:now>days[days.length-1]?days[days.length-1]:now;}

function v2SpentBeforeDate(date){
    const targetKey = dateKey(date);
    return getRecordsForMonth().reduce((sum, r) => {
        return !isSavingsSpend(r)&&r.date < targetKey ? sum + Number(r.amount || 0) : sum;
    }, 0);
}

function v2SpentThroughDate(date){
    const targetKey = dateKey(date);
    return getRecordsForMonth().reduce((sum, r) => {
        return !isSavingsSpend(r)&&r.date <= targetKey ? sum + Number(r.amount || 0) : sum;
    }, 0);
}

function v2DailyAllowance(date){return freeDailyAllowanceWithFuture(date);}

function futureReserveForDate(date){const p=futureSchedule();return p.reserved[p.keys.indexOf(dateKey(date))]||0;}

function freeDailyAllowanceWithFuture(date){
 const w=getWeekByDate(date),info=v2WeekData(w),k=dateKey(date),p=futureSchedule(),remainingDays=w.days.filter(d=>dateKey(d)>=k),before=w.days.filter(d=>dateKey(d)<k).reduce((n,d)=>n+ordinarySpentOnDate(d),0);
 const weight=d=>p.daily[p.keys.indexOf(dateKey(d))]||0,den=remainingDays.reduce((n,d)=>n+weight(d),0);
 return den>0?Math.max(0,info.budget-before)*weight(date)/den:0;
}
function v2AutomaticSavings(){return monthlyOverviewValues(monthKey()).automatic;}
function budgetPlan(){
 const p=futureSchedule(),weeks=getWeeks(),today=dateKey(new Date());let pool=p.daily.reduce((a,b)=>a+b,0),weightLeft=pool,savings=0;const list=[];
 for(const w of weeks){
 const weight=w.days.reduce((n,d)=>n+(p.daily[p.keys.indexOf(dateKey(d))]||0),0),budget=Math.max(0,Math.min(weight,pool,weightLeft>0?pool*weight/weightLeft:0));
 const spent=w.days.reduce((n,d)=>n+ordinarySpentOnDate(d),0),closed=dateKey(w.end)<today,remaining=budget-spent,saved=closed?Math.max(0,remaining):0;
 savings+=saved;pool-=closed?spent+saved:Math.max(budget,spent);weightLeft=Math.max(0,weightLeft-weight);
 const daysRemaining=w.days.filter(d=>dateKey(d)>=today).length;
 list.push({...w,budget,spent,remaining:closed?Math.min(0,remaining):remaining,future:w.days.reduce((n,d)=>n+(p.reserved[p.keys.indexOf(dateKey(d))]||0),0),dailyAfterReallocation:daysRemaining?Math.max(0,remaining)/daysRemaining:0,saved,closed});
 }return {list,savings};
}
function v2WeekData(week){return budgetPlan().list.find(w=>w.index===week.index);}

/* =========================================================
   渲染各區塊 UI
========================================================= */
function renderHeader(){
    document.getElementById("monthTitle").textContent = `${currentMonth.getFullYear()} 年 ${currentMonth.getMonth()+1} 月`;
}


/* Monthly budget snapshot and spending breakdown; no ledger mutations. */
function monthlyCategory(name){
 const n=String(name||"其他").trim()||"其他";
 if(["早餐","午餐","晚餐","宵夜","飲料","餐飲","點心","零食","咖啡"].includes(n))return "餐飲";
 if(["交通","加油","停車","車資"].includes(n))return "交通";
 return n;
}
function monthlySpendingGroups(records,charges){
 const groups=new Map();
 const add=(category,name,amount)=>{
  if(!Number.isFinite(amount)||amount<=0)return;
  if(!groups.has(category))groups.set(category,{category,amount:0,items:new Map()});
  const group=groups.get(category);group.amount+=amount;group.items.set(name,(group.items.get(name)||0)+amount);
 };
 for(const r of records){if(!isSavingsSpend(r)){const name=String(r.name||"其他").trim()||"其他";add(monthlyCategory(name),name,netPersonalExpense(r));}}
 for(const r of charges)add("固定支出／訂閱",String(r.name||"固定支出"),Number(r.amount)||0);
 return [...groups.values()].sort((a,b)=>b.amount-a.amount||a.category.localeCompare(b.category,"zh-Hant")).map(g=>({category:g.category,amount:g.amount,items:[...g.items.entries()].sort((a,b)=>b[1]-a[1])}));
}
function calculateReserveUse(reserve,raw,entries){
 const cap=Math.max(0,Number(reserve)||0),usage=n=>Math.min(cap,Math.max(0,-n)),ordered=entries.filter(e=>e.amount>0).slice().sort((a,b)=>a.date.localeCompare(b.date));
 let balance=raw+ordered.reduce((n,e)=>n+e.amount,0),planned=usage(balance);const history=[];
 for(const e of ordered){const before=usage(balance);balance-=e.amount;const increase=usage(balance)-before;if(increase>0.005)history.push({...e,reserveAmount:increase});}
 const used=usage(raw),remaining=Math.max(0,cap-used),spent=Math.max(0,used-planned);
 return {used,remaining,spent,planned,extra:Math.max(0,-raw-cap),history};
}
function reserveEntries(records,charges){
 return [...records.filter(r=>!isSavingsSpend(r)).map(r=>({id:r.id,name:r.name||"日常支出",date:r.date,amount:netPersonalExpense(r),kind:"record"})),...charges.map(r=>({id:r.id,name:r.name||"固定支出",date:r.date||r.month+"-01",amount:Math.max(0,Number(r.amount)||0),kind:"fixed"}))];
}
// Reclaim only untransferred, completed-week savings within the selected month.
function reclaimWeeklySavings(weeks,shortage){
 let left=Math.max(0,shortage),used=0,total=0;const rows=[];
 for(const w of weeks.filter(w=>w.closed).slice().sort((a,b)=>a.index-b.index)){
  const original=Math.max(0,w.saved||0),amount=Math.min(original,left);
  total+=original;used+=amount;left=Math.max(0,left-amount);
  if(original>0.005)rows.push({index:w.index,start:w.start,end:w.end,original,used:amount,remaining:Math.max(0,original-amount)});
 }
 return {total,used,remaining:Math.max(0,total-used),uncovered:left,rows};
}
function reserveChangeMessage(before,after,name){
 const increment=after.reserveUse.used-before.reserveUse.used,extra=after.reserveUse.extra-before.reserveUse.extra,weekly=after.weeklyUse.used-before.weeklyUse.used;
 const changed=after.weeklyUse.rows.map(w=>({...w,delta:w.used-(before.weeklyUse.rows.find(b=>b.index===w.index)?.used||0)})).filter(w=>w.delta>0.005);
 if(increment<=0.005&&extra<=0.005&&weekly<=0.005&&!changed.length)return "";
 const lines=[name+"將增加本月資金需求。"];
 if(increment>0.005)lines.push("需要額外動用／占用預備金 "+formatMoney(increment));
 lines.push("動用後預備金剩餘 "+formatMoney(after.reserveUse.remaining));
 if(weekly>0.005||changed.length){
  lines.push("預備金不足，將改用本月已結算週結餘。");
  for(const w of changed)lines.push("第 "+w.index+" 週 "+formatDate(w.start)+"–"+formatDate(w.end)+"：再抵扣 "+formatMoney(w.delta)+"，剩 "+formatMoney(w.remaining));
  lines.push("本月已結算週的預計存款剩 "+formatMoney(after.weeklyUse.remaining)+"（非實際轉帳）");
 }
 if(extra>0.005)lines.push("抵扣後仍新增超支 "+formatMoney(extra)+"（生活費預算不足）");
 lines.push("依目前預算及預留計算，確定繼續？");
 return lines.join("\n");
}
function confirmBudgetRecalculation(before,name){
 const message=reserveChangeMessage(before,monthlyOverviewValues(before.key),name);
 return !message||confirm(message);
}
function confirmReserveForRecord(record){
 if(isSavingsSpend(record))return true;
 const key=record.date.slice(0,7),before=monthlyOverviewValues(key),original=data.records;
 let after;
 try{data.records=[...original.filter(r=>r.id!==record.id),record];after=monthlyOverviewValues(key);}finally{data.records=original;}
 const message=reserveChangeMessage(before,after,"此筆記帳");
 return !message||confirm(message);
}
function renderReserveSnapshot(prefix,v,status){
 const box=document.getElementById(prefix+"Reserve"),historyOpen=!!box.querySelector(".reserve-history:not(.weekly-history)[open]"),weeklyOpen=!!box.querySelector(".weekly-history[open]");box.replaceChildren();
 if(!status.ready)return;
 const r=v.reserveUse;
 const heading=document.createElement("div");heading.className="reserve-title";
 const label=document.createElement("strong"),value=document.createElement("strong");label.textContent="預備金剩餘";value.textContent=formatMoney(r.remaining);heading.append(label,value);box.append(heading);
 const track=document.createElement("div"),bar=document.createElement("span");track.className="reserve-track";bar.style.width=(v.reserve>0?Math.max(0,Math.min(100,r.remaining/v.reserve*100)):0)+"%";bar.className=r.extra>0?"reserve-danger":r.used>0?"reserve-warning":"reserve-normal";track.append(bar);box.append(track);
 const sub=document.createElement("p");sub.className="reserve-sub";sub.textContent="共 "+formatMoney(v.reserve)+(r.spent>0?" · 已用 "+formatMoney(r.spent):"")+(r.planned>0?" · 規劃占用 "+formatMoney(r.planned):"");box.append(sub);
 const state=document.createElement("p");state.className=r.extra>0?"reserve-state reserve-state-danger":r.used>0?"reserve-state reserve-state-warning":"reserve-state";state.textContent=r.extra>0?"抵扣後仍不足 "+formatMoney(r.extra):v.weeklyUse.used>0?"已抵扣週結餘 "+formatMoney(v.weeklyUse.used):r.used>0?"已動用／占用預備金":"";if(state.textContent)box.append(state);
 const w=v.weeklyUse,weekly=document.createElement("div");weekly.className="weekly-reclaim";
 const line=(label,value)=>{const row=document.createElement("div");row.className="monthly-value-row";const l=document.createElement("span"),n=document.createElement("strong");l.textContent=label;n.textContent=formatMoney(value);row.append(l,n);weekly.append(row);};
 line("剩餘週結餘（預計存款）",w.remaining);
 if(w.used>0.005){const details=document.createElement("details");details.className="reserve-history weekly-history";details.open=weeklyOpen;const summary=document.createElement("summary");summary.textContent="週結餘抵扣明細";details.append(summary);
 const totals=document.createElement("p");totals.className="reserve-sub";totals.textContent="原結餘 "+formatMoney(w.total)+" · 已抵扣 "+formatMoney(w.used);details.append(totals);
 for(const item of w.rows.filter(x=>x.used>0.005)){const row=document.createElement("div");row.className="reserve-history-row";const l=document.createElement("div"),name=document.createElement("strong"),note=document.createElement("small"),amount=document.createElement("strong");name.textContent="第 "+item.index+" 週 · "+formatDate(item.start)+"–"+formatDate(item.end);note.textContent="原結餘 "+formatMoney(item.original)+" · 剩餘 "+formatMoney(item.remaining);amount.textContent="−"+formatMoney(item.used);l.append(name,note);row.append(l,amount);details.append(row);}const note=document.createElement("p");note.className="reserve-sub";note.textContent="只抵扣本月已結算週，由最早一週開始；不會轉帳或扣個人存款。依目前帳本試算。";details.append(note);weekly.append(details);}
 box.append(weekly);
 if(v.reserveSaved>0){const p=document.createElement("p");p.className="reserve-sub";p.textContent="月份已結束，未動用 "+formatMoney(v.reserveSaved)+" 已列入預計存款（非實際轉帳）。";box.append(p);}
 if(r.history.length){const details=document.createElement("details");details.className="reserve-history";details.open=historyOpen;
 const summary=document.createElement("summary");summary.textContent="查看造成動用的記帳（"+r.history.length+" 筆）";details.append(summary);
 for(const entry of r.history){const row=document.createElement("div");row.className="reserve-history-row";const left=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("small"),amount=document.createElement("strong");name.textContent=entry.name;meta.textContent=entry.date+" · 原支出 "+formatMoney(entry.amount);left.append(name,meta);amount.textContent=formatMoney(entry.reserveAmount);row.append(left,amount);if(entry.kind==="record"){const button=document.createElement("button");button.type="button";button.className="text-link";button.textContent="查看記帳 ›";button.onclick=()=>{closeModal("monthlyOpeningModal");editRecord(entry.id);};left.append(button);}details.append(row);}
 const note=document.createElement("p");note.className="reserve-sub";note.textContent="依現在的預算、預留及回沖重新計算，修改規劃後明細可能改變。";details.append(note);box.append(details);}
}

function monthlyOverviewValues(key){
 const x=settlementData(key),records=(data.records||[]).filter(r=>String(r.date).slice(0,7)===key),charges=(data.subscriptionCharges||[]).filter(r=>r.month===key);
 const original=currentMonth;
 let reserve,manual,future,weekPlan;
 try{
  if(monthKey()!==key)currentMonth=parseDate(key+"-01");
  reserve=budgetSettings().reserve;manual=manualSavings();future=getFutureReservedTotal();weekPlan=budgetPlan();
 }finally{currentMonth=original;}
 const retained=records.filter(r=>!isSavingsSpend(r)).reduce((n,r)=>n+Math.min(Math.max(0,Number(r.amount)||0),advanceReceipts(r.id).filter(m=>m.allocation!=="budget").reduce((q,m)=>q+Math.max(0,Number(m.amount)||0),0)),0);
 const rawBefore=x.net-reserve-manual-future-weekPlan.savings-retained;
 const weeklyUse=reclaimWeeklySavings(weekPlan.list,Math.max(0,-rawBefore-reserve));
 const automatic=weeklyUse.remaining,raw=rawBefore+weeklyUse.used;
 const groups=monthlySpendingGroups(records,charges),spent=x.regular+x.confirmed,reserveUse=calculateReserveUse(reserve,raw,reserveEntries(records,charges)),reserveSaved=key<dateKey(new Date()).slice(0,7)?reserveUse.remaining:0;
 return {key,budget:x.budget,carry:x.carry||0,net:x.net,spent,outside:x.outside||0,pending:x.pending,reserve,manual,future,automatic,retained,available:Math.max(0,raw),short:Math.max(0,-raw),groups,reserveUse,reserveSaved,weeklyUse};
}
function monthlyDataStatus(){
 if(location.hostname!=="week-save.luc951218.workers.dev")return {ready:true,note:"本機帳本"};
 if(cloudReady&&!cloudConflict)return {ready:true,note:cloudDirty?"有變更待同步":""};
 const cached=!!localStorage.getItem("weeklyDiaryData");
 if(cloudAuthExpired)return {ready:cached,note:cached?"登入失效 · 顯示本機資料":"登入失效 · 請重新登入"};
 return {ready:cached,note:cloudConflict?"雲端與本機資料有衝突，目前僅顯示本機帳本":cloudBusy?"正在同步雲端帳本"+(cached?"・暫顯示本機資料":""):(cached?"依本機帳本計算・尚未與雲端核對":"尚未取得帳本，請先同步")};
}
function paintMonthlySnapshot(prefix,v,status){
 const set=(key,value)=>document.getElementById(prefix+key).textContent=value;
 set("Month",v.key.replace("-"," 年 ")+" 月");
 set("Amount",status.ready?formatMoney(v.available):"—");
 set("Status",status.note);
 const box=document.getElementById(prefix+"Rows");box.replaceChildren();
 renderReserveSnapshot(prefix,v,status);
 if(!status.ready)return;
 const lines=[["生活費結餘（扣預留前）",v.net],["原設定預備金",v.reserve],["未來支出預留",v.future],["手動預計存款",v.manual],["週結餘（抵扣後）",v.automatic],["保留代墊回沖",v.retained]];
 for(const [name,amount] of lines){if(name!=="生活費結餘（扣預留前）"&&amount<=0)continue;const row=document.createElement("div");row.className="monthly-value-row";const label=document.createElement("span"),value=document.createElement("strong");label.textContent=name;value.textContent=formatMoney(amount);row.append(label,value);box.append(row);}

}
function renderMonthlySpending(v,status){
 const box=document.getElementById("monthlyCategoryRows"),opened=new Set([...box.querySelectorAll("details[open]")].map(x=>x.dataset.category));box.replaceChildren();
 document.getElementById("monthlySpendingMonth").textContent=v.key.replace("-"," 年 ")+" 月";
 document.getElementById("monthlySpendingTotal").textContent=status.ready?formatMoney(v.spent):"—";
 document.getElementById("monthlySpendingOutside").textContent=status.ready&&v.outside>0?"另用個人存款 "+formatMoney(v.outside)+"（不扣生活費）":"";
 document.getElementById("monthlySpendingPending").textContent=status.ready&&v.pending>0?"未扣款預留 "+formatMoney(v.pending)+"（未計入支出）":"";
 if(!status.ready||!v.groups.length){const empty=document.createElement("p");empty.className="fund-note";empty.textContent=status.ready?"這個月還沒有已記錄的生活費支出。":status.note;box.append(empty);return;}
 for(const g of v.groups){
  const details=document.createElement("details");details.className="monthly-category";details.dataset.category=g.category;details.open=opened.has(g.category);
  const summary=document.createElement("summary"),line=document.createElement("div");line.className="monthly-category-top";
  const label=document.createElement("span"),value=document.createElement("strong");label.textContent=g.category;const share=v.spent>0?100*g.amount/v.spent:0;value.textContent=formatMoney(g.amount)+" · "+share.toFixed(1)+"%";line.append(label,value);
  const track=document.createElement("div"),bar=document.createElement("span");track.className="monthly-category-track";bar.style.width=Math.min(100,Math.max(0,share))+"%";track.append(bar);
  summary.append(line,track);details.append(summary);
  const items=document.createElement("div");items.className="monthly-category-items";for(const [name,amount] of g.items){const row=document.createElement("div");row.className="monthly-value-row";const label=document.createElement("span"),value=document.createElement("strong");label.textContent=name;value.textContent=formatMoney(amount);row.append(label,value);items.append(row);}details.append(items);box.append(details);
 }
}
function renderMonthlyOverview(){
 const status=monthlyDataStatus(),selected=monthlyOverviewValues(monthKey()),todayKey=dateKey(new Date()).slice(0,7),current=todayKey===selected.key?selected:monthlyOverviewValues(todayKey);
 paintMonthlySnapshot("monthlyHome",selected,status);paintMonthlySnapshot("monthlyOpening",current,status);renderMonthlySpending(selected,status);updateCompactSummaries();
}
function showMonthlyOpening(){
 if(document.hidden||document.querySelector(".modal.show"))return;
 renderMonthlyOverview();document.getElementById("monthlyOpeningModal").classList.add("show");
}
function openMonthlySpending(){
 closeModal("monthlyOpeningModal");
 const now=new Date();currentMonth=new Date(now.getFullYear(),now.getMonth(),1);render();activateTab("home",false);
 document.getElementById("monthlySpendingOverviewFold").open=true;scrollAppTo(document.getElementById("monthlySpendingOverview"),"start","smooth");
}

function renderSummary(){
    const now = getCurrentFocusDate();
    const week = getWeekByDate(now);
    const weekInfo = v2WeekData(week);

    const todayAllowance = freeDailyAllowanceWithFuture(now);
    const todaySpent = ordinarySpentOnDate(now);
    const todayFree = Math.max(0, Math.min(weekInfo.remaining,todayAllowance - todaySpent));

    const monthSpent = budgetExpenseTotal(getRecordsForMonth()),outside=savingsExpenseTotal(getRecordsForMonth());
    const fixedTotal = getTotalFixedExpenses();

    const savings = v2AutomaticSavings() + monthlyOverviewValues(monthKey()).reserveSaved +
        (data.savings || [])
            .filter(s => s.month === monthKey())
            .reduce((sum, s) => sum + Number(s.amount || 0), 0);

    document.getElementById("summaryWeekRemaining").textContent = formatMoney(Math.max(0, weekInfo.remaining));
    document.getElementById("summaryWeekInfo").textContent = `${formatDate(week.start)}－${formatDate(week.end)}｜本週預算 ${formatMoney(weekInfo.budget)}`;
    document.getElementById("summaryToday").textContent = formatMoney(todayFree);
    document.getElementById("summarySpent").textContent = formatMoney(monthSpent);
    document.getElementById("summarySpentSub").textContent = `另用存款 ${formatMoney(outside)}｜含已確認訂閱的實際總消費 ${formatMoney(monthSpent+outside+(data.subscriptionCharges||[]).filter(r=>r.month===monthKey()).reduce((n,r)=>n+Number(r.amount||0),0))}`;
    document.getElementById("summarySavings").textContent = formatMoney(savings);
    document.getElementById("homeBudgetBalance").textContent=formatMoney(settlementData(monthKey()).net);
}

function renderBudgetCenter(){
 const x=budgetSettings(),today=getCurrentFocusDate(),allow=freeDailyAllowanceWithFuture(today),spentToday=ordinarySpentOnDate(today),spent=budgetExpenseTotal(getRecordsForMonth()),fixed=getTotalFixedExpenses(),future=getFutureReservedTotal(),manual=manualSavings(),saved=v2AutomaticSavings(),monthly=monthlyOverviewValues(monthKey()),available=monthly.available-monthly.short;
 const values={v2StatBudget:x.budget,v2StatFixed:fixed,v2StatDaily:v2BaseDailyBudget(),v2StatSpent:spent,v2StatOverage:monthly.reserveUse.extra,v2StatSavings:saved+manual+monthly.reserveSaved};
 for(const [id,value] of Object.entries(values))document.getElementById(id).textContent=formatMoney(value);
 document.getElementById("v2ReallocationBox").textContent="本週剩餘 "+formatMoney(Math.max(0,v2WeekData(getWeekByDate(today)).remaining))+"｜當日剩餘 "+formatMoney(Math.max(0,allow-spentToday))+"｜本月尚可分配 "+formatMoney(Math.max(0,available));
 document.getElementById("v2BudgetNoteBox").textContent="預備金剩餘 "+formatMoney(monthly.reserveUse.remaining)+"｜未來預留 "+formatMoney(future)+(manual>0?"｜手動存款 "+formatMoney(manual):"")+(monthly.weeklyUse.used>0?"｜週結餘抵扣 "+formatMoney(monthly.weeklyUse.used):"");
 renderBudgetSettings();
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
    const todaySpent = ordinarySpentOnDate(today);
    const todayRemaining = todayAllowance - todaySpent;

    document.getElementById("todayDateText").textContent = `${today.getFullYear()}/${today.getMonth()+1}/${today.getDate()}`;
    document.getElementById("todayMoney").textContent = formatMoney(Math.max(0, Math.min(info.remaining,todayRemaining)));

    const status = document.getElementById("todayStatus");
    if(todayRemaining >= 0){
        status.className = "today-status good";
        status.textContent = `✓ 今日已用 ${formatMoney(todaySpent)}，扣除未來預留後尚可使用 ${formatMoney(todayRemaining)}`;
    }else{
        status.className = "today-status over";
        status.textContent = `今日已超支 ${formatMoney(Math.abs(todayRemaining))}；後續每日預算將重新分配`;
    }

    const todayFutureBox = document.getElementById("budgetV2TodayFuture");
    const todayFutures = getFutureForMonth().filter(item => item.date === dateKey(today));
    if(!todayFutures.length){
        todayFutureBox.innerHTML = `
            <div class="v2-today-future">
                <strong><svg class="ww-icon ww-icon-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21v-7M6 14h12l-3-4V4H9v6l-3 4Z"/></svg> 今日無大型預計支出</strong>
                <span>依本週餘額與活動預留調整每日預算。</span>
            </div>
        `;
    }else{
        todayFutureBox.innerHTML = `
            <div class="v2-today-future has-future">
                <strong><svg class="ww-icon ww-icon-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m12 3 10 18H2L12 3Zm0 6v5m0 3h.01"/></svg> 今日已有大型預計支出</strong>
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
    const expanded=new Set([...container.querySelectorAll("details[open]")].map(x=>x.dataset.week));container.innerHTML = "";
    const weeks = getWeeks();
    const today = getCurrentFocusDate();
    const weeklyUse=monthlyOverviewValues(monthKey()).weeklyUse;

    weeks.forEach(week => {
        const info = v2WeekData(week);
        const reclaimed=weeklyUse.rows.find(w=>w.index===week.index);
        const isCurrent = isCurrentViewingMonth() && dateKey(today) >= dateKey(week.start) && dateKey(today) <= dateKey(week.end);
        const percent = info.budget > 0 ? Math.min(100, (info.spent / info.budget) * 100) : 0;
        const over = Math.max(0, info.spent - info.budget);

        const div = document.createElement("details");
        div.className = "week-item week-disclosure" + (isCurrent ? " current" : "");div.dataset.week=monthKey()+"-"+week.index;div.open=expanded.has(div.dataset.week);
        div.innerHTML = `
            <summary class="week-top">
                <div>
                    <div class="week-name">第 ${week.index} 週 ${isCurrent ? " · 本週" : ""}</div>
                    <div class="week-date">${formatDate(week.start)} － ${formatDate(week.end)}</div>
                </div>
                <div class="week-amount">
                    <strong>${formatMoney(info.closed?(reclaimed?.remaining??info.saved):Math.max(0,info.remaining))}</strong>
                    <div class="${over>0?'bad':''}" style="font-size:11px;">${over>0?"超支 "+formatMoney(over):reclaimed?.used>0.005?"已抵扣 "+formatMoney(reclaimed.used):info.closed?"結餘":"剩餘"}</div>
                </div><span class="disclosure-chevron" aria-hidden="true"></span>
            </summary>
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
                    ${over>0 ? `超支 ${formatMoney(over)}` : info.closed ? `已結算 ${formatMoney(reclaimed?.remaining??info.saved)}` : `本週剩餘 ${formatMoney(Math.max(0,info.remaining))}`}
                </span>
            </div>
        `;
        if(reclaimed?.used>0.005){const note=document.createElement("p");note.className="reserve-state reserve-state-warning";note.textContent="原結餘 "+formatMoney(reclaimed.original)+"｜已抵扣 "+formatMoney(reclaimed.used)+"｜剩 "+formatMoney(reclaimed.remaining);div.append(note);}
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
        return { cls: "ai-warning", text: `行程預計 ${formatMoney(total)}` };
    }

    const upcoming = events.map(e => ({...e, days: diffDays(day, e.date)}))
        .filter(e => e.days > 0 && e.days <= 7)
        .sort((a,b) => a.days - b.days);

    if(upcoming.length){
        const e = upcoming[0];
        const daily = freeDailyAllowanceWithFuture(day);
        const recommended = Math.max(0, Math.floor(daily));
        if(daily < 200){
            return { cls: "ai-warning", text: `${e.days}天後 ${e.item.name}｜需節約` };
        }
        return { cls: "ai-plan", text: `${e.days}天後 ${e.item.name}｜建議 ${formatMoney(recommended)}` };
    }

    const justPassed = events.map(e => ({...e, days: diffDays(day, e.date)}))
        .filter(e => e.days < 0 && e.days >= -2)
        .sort((a,b) => b.days - a.days);

    if(justPassed.length){
        return { cls: "ai-after", text: `行程已過｜查看剩餘預留` };
    }

    return null;
}



const REVIEW_LABELS=["現金消費","信用卡消費","簽帳金融卡消費","銀行及其他交易"];
function reviewSignature(key){
 const groups=["records","subscriptionCharges","accountMovements"];
 return JSON.stringify(groups.map(g=>(data[g]||[]).filter(r=>r.date===key).map(r=>JSON.stringify(r)).sort()));
}
function reviewState(key){
 const r=data.dailyReviews?.[key],signature=reviewSignature(key);
 const checks=r&&r.signature===signature&&Array.isArray(r.checks)?REVIEW_LABELS.map((_,i)=>r.checks[i]===true):[false,false,false,false];
 return {checks,done:checks.every(Boolean),changed:!!r&&r.signature!==signature};
}
function setReviewCheck(key,index,checked){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||key>dateKey(new Date())||!Number.isInteger(index)||index<0||index>3)return;
 const state=reviewState(key);state.checks[index]=!!checked;
 data.dailyReviews={...(data.dailyReviews||{}),[key]:{checks:state.checks,signature:reviewSignature(key),updatedAt:new Date().toISOString()}};
 saveData();renderDailyReview();renderCalendar();updateCompactSummaries();
}
function reviewStart(){
 const keys=[data.accountOpening?.date,...(data.records||[]).map(r=>r.date),...(data.subscriptionCharges||[]).map(r=>r.date),...(data.accountMovements||[]).map(r=>r.date),...Object.keys(data.dailyReviews||{})].filter(k=>typeof k==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&k<=dateKey(new Date())).sort();
 return keys[0]||dateKey(new Date());
}
function openReviewDate(key){
 const d=parseDate(key);currentMonth=new Date(d.getFullYear(),d.getMonth(),1);calendarSelectedKey=key;render();activateTab("calendar");
}
function paintReview(container,key){
 container.replaceChildren();if(key>dateKey(new Date())){container.hidden=true;return;}container.hidden=false;
 const state=reviewState(key),count=state.checks.filter(Boolean).length;
 const header=document.createElement("div");header.className="review-heading";
 const title=document.createElement("strong"),status=document.createElement("span");title.textContent="帳務核對";status.textContent=state.done?"已核對":count+"/4";status.className=state.done?"review-complete":"";
 header.append(title,status);container.append(header);
 const progress=document.createElement("div");progress.className="review-progress";const fill=document.createElement("div");fill.style.width=count*25+"%";progress.append(fill);container.append(progress);
 REVIEW_LABELS.forEach((name,i)=>{const label=document.createElement("label");label.className="review-check";const input=document.createElement("input");input.type="checkbox";input.checked=state.checks[i];input.onchange=()=>setReviewCheck(key,i,input.checked);label.append(input,document.createTextNode(name));container.append(label);});
 const note=document.createElement("p");note.className="chart-caption";note.textContent=state.changed?"交易已變更，請重新核對。":state.done?"當日帳務核對完成。":"即使沒有消費，也可核對完成。請先檢查實際交易。";container.append(note);
}
function renderDailyReview(){
 const today=dateKey(new Date());paintReview(document.getElementById("homeReviewChecks"),today);
 const missing=document.getElementById("homeReviewMissing");missing.replaceChildren();
 const start=reviewStart(),dates=[];const d=parseDate(today);d.setDate(d.getDate()-1);
 for(let i=0;i<30&&dateKey(d)>=start;i++,d.setDate(d.getDate()-1)){const k=dateKey(d);if(!reviewState(k).done)dates.push(k);}
 if(dates.length){const p=document.createElement("p");p.className="chart-caption";p.textContent="近30天尚有 "+dates.length+" 日未核對（不代表一定漏記）。";missing.append(p);
 const row=document.createElement("div");row.className="review-missing-days";for(const k of dates.slice(0,5)){const b=document.createElement("button");b.className="secondary-btn";b.type="button";b.textContent=k.slice(5).replace("-","/");b.onclick=()=>openReviewDate(k);row.append(b);}missing.append(row);}
}

let calendarSelectedKey="",calendarMode="budget";
function calendarDayData(day){
 const key=dateKey(day),records=(data.records||[]).filter(r=>r.date===key),charges=(data.subscriptionCharges||[]).filter(r=>r.date===key);
 const plans=getFutureForMonth().filter(x=>x.date===key&&!futureExpired(x)),fixed=fixedForMonth().filter(x=>fixedChargeDate(x,monthKey())===key&&!(data.subscriptionCharges||[]).some(r=>r.fixedId===x.id&&r.month===monthKey()));
 const allowance=freeDailyAllowanceWithFuture(day),ordinary=ordinarySpentOnDate(day),spent=records.reduce((n,r)=>n+Number(r.amount||0),0)+charges.reduce((n,r)=>n+Number(r.amount||0),0);
 return {key,records,charges,plans,fixed,allowance,ordinary,spent,reserve:futureReserveForDate(day),remaining:Math.max(0,allowance-ordinary),over:Math.max(0,ordinary-allowance)};
}
function setCalendarMode(mode){calendarMode=mode==="spent"?"spent":"budget";renderCalendar();}
function selectCalendarDate(key){calendarSelectedKey=key;renderCalendar();document.querySelector(".calendar-day.selected")?.focus({preventScroll:true});}
function calendarToday(){const now=new Date();currentMonth=new Date(now.getFullYear(),now.getMonth(),1);calendarSelectedKey=dateKey(now);render();}
function recordCalendarDate(){openRecordModal();document.getElementById("recordDate").value=calendarSelectedKey;renderRecordFutureOptions();}

function scheduledCardDue(key){const o=data.accountOpening;return !!o&&key>=o.date&&parseDate(key).getDate()===(o.payDay||1);}
function cardDueLabel(key){const d=parseDate(key),m=new Date(d.getFullYear(),d.getMonth()-1,1);return m.getFullYear()+"年"+(m.getMonth()+1)+"月帳單";}
function openPaymentForDue(due){
 if(!data.accountOpening){setOpeningBalances();return;}
 openAccountMovement("payment");
 refreshBillChoices(due);
 fillBillAmount();
}
function paintDueShortcut(parent,key){
 if(!scheduledCardDue(key))return;
 const today=dateKey(new Date()),b=billRows(today).find(x=>x.due===key);
 const wrap=document.createElement("div");wrap.className="card-due-shortcut";
 const title=document.createElement("strong");title.textContent=cardDueLabel(key)+"・信用卡繳款日";
 const note=document.createElement("p");note.className="fund-note";
 note.textContent=b?(b.official!==null?"正式帳單":"帳本估算")+"：剩餘 "+formatMoney(Math.max(0,b.remaining))+"。":"尚無已分配帳單金額，請核對正式帳單或期初卡費。";
 const btn=document.createElement("button");btn.type="button";btn.className="add-btn";btn.textContent="記錄本期繳款";btn.onclick=()=>openPaymentForDue(key);
 const statement=document.createElement("button");statement.type="button";statement.className="secondary-btn";statement.textContent="核對正式帳單";statement.onclick=()=>openStatement(key);
 wrap.append(title,note,btn,statement);parent.append(wrap);
}

function renderCalendar(){
 const container=document.getElementById("calendar"),days=getMonthDays(),today=dateKey(new Date()),keys=days.map(dateKey);
 if(!keys.includes(calendarSelectedKey))calendarSelectedKey=dateKey(getCurrentFocusDate());
 container.replaceChildren();
 document.querySelectorAll("[data-calendar-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.calendarMode===calendarMode)));
 for(const name of ["日","一","二","三","四","五","六"]){const el=document.createElement("div");el.className="calendar-weekday";el.textContent=name;container.append(el);}
 for(let i=0;i<days[0].getDay();i++){const el=document.createElement("div");el.className="calendar-blank";el.setAttribute("aria-hidden","true");container.append(el);}
 const entries=days.map(calendarDayData);
 entries.forEach((d,i)=>{
 const btn=document.createElement("button");btn.type="button";btn.className="calendar-day"+(d.key===today?" today":"")+(d.key===calendarSelectedKey?" selected":"")+(d.over>0.01?" over-budget":"");
 btn.setAttribute("aria-pressed",String(d.key===calendarSelectedKey));if(d.key===today)btn.setAttribute("aria-current","date");
 btn.setAttribute("aria-label",d.key+"，日常預算 "+formatMoney(d.allowance)+"，實際支出 "+formatMoney(d.spent));
 const val=calendarMode==="spent"?d.spent:d.remaining,display=calendarMode==="spent"&&val===0?"—":formatMoney(val);
 btn.innerHTML='<span class="calendar-day-number">'+days[i].getDate()+'</span><span class="calendar-cell-amount">'+display+'</span><span class="calendar-dots">'+(d.plans.length?'<i class="dot-plan"></i>':'')+(d.fixed.length||d.charges.length?'<i class="dot-fixed"></i>':'')+(d.records.length?'<i class="dot-record"></i>':'')+'</span>';
 if(d.key<=today&&d.key>=reviewStart()){const state=reviewState(d.key),mark=document.createElement("span");mark.className="calendar-review-mark "+(state.done?"complete":"pending");mark.textContent=state.done?"✓":"·";mark.title=state.done?"已核對":"未核對";btn.append(mark);btn.setAttribute("aria-label",btn.getAttribute("aria-label")+"，"+mark.title);}
 if(scheduledCardDue(d.key)){const mark=document.createElement("span");mark.className="calendar-card-due";mark.textContent="卡費";btn.append(mark);btn.setAttribute("aria-label",btn.getAttribute("aria-label")+"，信用卡繳款日");}
 btn.onclick=()=>selectCalendarDate(d.key);container.append(btn);
 });
 const d=entries.find(x=>x.key===calendarSelectedKey),day=days[keys.indexOf(calendarSelectedKey)];
 document.getElementById("calendarSelectedTitle").textContent=(day.getMonth()+1)+"月"+day.getDate()+"日・星期"+["日","一","二","三","四","五","六"][day.getDay()];
 for(const [id,n] of [["calendarAllowance",d.allowance],["calendarActual",d.spent],["calendarRemaining",d.remaining],["calendarReserve",d.reserve]])document.getElementById(id).textContent=formatMoney(n);
 const status=document.getElementById("calendarStatus");status.textContent=d.over>0.01?"日常支出超出建議預算 "+formatMoney(d.over):d.key>today?"未來日期金額依目前規劃試算":"日常已用 "+formatMoney(d.ordinary)+"；另用存款 "+formatMoney(savingsExpenseTotal(d.records))+"。活動與存款支出不重複扣日常預算。";status.classList.toggle("calendar-over",d.over>0.01);
 paintReview(document.getElementById("calendarReviewChecks"),d.key);
 const list=document.getElementById("calendarDayList");list.replaceChildren();paintDueShortcut(list,d.key);
 function row(name,meta,amount,type){const el=document.createElement("div");el.className="calendar-detail-row";const marker=document.createElement("i");marker.className="dot-"+type;const left=document.createElement("div"),title=document.createElement("strong"),sub=document.createElement("small"),right=document.createElement("span");title.textContent=name;sub.textContent=meta;right.textContent=formatMoney(amount);left.append(title,sub);el.append(marker,left,right);list.append(el);}
 for(const r of d.records)row(r.name,(isSavingsSpend(r)?"個人存款（預算外）":linkedFuture(r)?"活動沖銷 · "+linkedFuture(r).name:"日常支出")+" · "+paymentLabel(r.method)+(r.note?" · "+r.note:""),r.amount,"record");
 for(const r of d.charges)row(r.name,"訂閱 · 已確認扣款",r.amount,"fixed");
 for(const r of d.fixed)row(r.name,"訂閱 · 預計扣款",r.amount,"fixed");
 for(const r of d.plans)row(r.name,r.closed?"活動已完成":"活動 · 尚未使用預留",futureRemainingForItem(r),"plan");
 if(!list.children.length){const p=document.createElement("p");p.className="chart-caption";p.textContent="當日沒有記帳或預定支出。";list.append(p);}
}

function renderFixedExpenses(){
    const container = document.getElementById("fixedList");
    container.innerHTML = "";
    const list = fixedForMonth();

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
                <div style="font-size:11px;color:#6e6e73">每月1日預留 · ${item.payDay || 1} 號續訂 · ${escapeHTML(paymentLabel(item.method))} · ${(data.subscriptionCharges||[]).some(x=>x.fixedId===item.id&&x.month===monthKey())?"已確認扣款":"尚未確認扣款"}</div>
            </div>
            <div style="display:flex;align-items:center;gap:9px">
                <div class="fixed-amount">-${formatMoney(item.amount)}</div>
                <button class="small-btn" onclick="editFixed('${escapeAttribute(item.id)}')">編輯</button><button class="small-btn" onclick="confirmFixedCharge('${item.id}')">${(data.subscriptionCharges||[]).some(x=>x.fixedId===item.id&&x.month===monthKey())?"取消確認":"確認扣款"}</button><button class="small-btn delete" onclick="deleteFixed('${item.id}')">停用</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderFuture(){
    const container = document.getElementById("futureList");
    const archiveOpen=!!document.getElementById("archivedFutureDetails")?.open;
    container.innerHTML = "";
    const monthItems=getFutureForMonth(),items=monthItems.filter(x=>!futureExpired(x)).sort((a,b)=>a.date.localeCompare(b.date));
    if(items.length===0)container.innerHTML='<div class="empty">目前沒有未來支出</div>';

    items.forEach(item => {
        const spent = v2FutureSpentForItem(item);
        const total = Number(item.total || 0);
        const remaining = futureRemainingForItem(item);
        const funding=futureSchedule().plans[item.id];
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

            <div class="plan-funding"><span>預留期間：${escapeHTML(funding?.start||item.date)} ～ ${escapeHTML(item.date)}</span><span>規劃金額（含已花）：<strong>${formatMoney(funding?.target||0)}</strong></span>${funding?.beforeShortfall>0.01?`<span class="plan-alert">活動前預留不足 ${formatMoney(funding.beforeShortfall)}，由後續預算吸收。</span>`:""}${funding?.shortage>0.01?`<span class="plan-alert">本月仍不足 ${formatMoney(funding.shortage)}。</span>`:""}<button class="small-btn" type="button" onclick="closeFuturePlan('${escapeAttribute(item.id)}')">${item.closed?"重新開啟規劃":"完成規劃・釋回餘額"}</button></div><div class="future-collapse-hint">點擊查看支出明細</div>

            <div class="future-details" id="future-details-${escapeAttribute(item.id)}">
                ${details.length ? details.map((d,idx) => `
                    <div class="future-detail">
                        <div class="future-detail-main">
                            <div class="future-detail-name">${escapeHTML(d.name || "未命名")} ${formatMoney(d.amount)}</div>
                            <div class="future-detail-meta">${escapeHTML(d.category || "其他")} · ${escapeHTML(d.paymentMethod || "未設定")}<br>已執行 ${formatMoney(detailSpent(item,d))} / ${formatMoney(d.amount)} · 剩 ${formatMoney(Math.max(0,Number(d.amount)-detailSpent(item,d)))}</div><div class="detail-execution"><div style="width:${Math.min(100,detailSpent(item,d)/Math.max(1,Number(d.amount))*100)}%"></div></div>
                        </div>
                        <div class="future-detail-actions">
                            <button type="button" onclick="editFutureDetail('${escapeAttribute(item.id)}',${idx})">編輯</button>
                            <button type="button" class="danger" onclick="deleteFutureDetail('${escapeAttribute(item.id)}',${idx})">刪除</button>
                        </div>
                    </div>
                `).join("") : `<div class="empty" style="padding:12px 0">尚未建立支出明細</div>`}

                <div style="display:flex;justify-content:flex-end;gap:7px;margin-top:10px;flex-wrap:wrap;">
                    <button class="small-btn" type="button" onclick="addFutureDetail('${escapeAttribute(item.id)}')">＋ 新增明細</button>
                    <button class="small-btn" type="button" onclick="editFuture('${escapeAttribute(item.id)}')"><svg class="ww-icon ww-icon-edit" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m4 16 12-12 4 4L8 20H4v-4zm9-9 4 4"/></svg> 編輯行程</button>
                    <button class="small-btn delete" type="button" onclick="deleteFuture('${escapeAttribute(item.id)}')"><svg class="ww-icon ww-icon-trash" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg> 刪除行程</button>
                </div>
            </div>
            <div class="v2-future-plan">
                ${remaining > 0 ? `<svg class="ww-icon ww-icon-pin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 21v-7M6 14h12l-3-4V4H9v6l-3 4Z"/></svg> 已納入本月規劃預留：${formatMoney(remaining)}｜已花 ${formatMoney(spent)}` : `<svg class="ww-icon ww-icon-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg> 目前無待預留款項｜已花 ${formatMoney(spent)}`}
            </div>
        `;
        container.appendChild(div);
    });
    const archived=monthItems.filter(x=>futureExpired(x)).sort((a,b)=>b.date.localeCompare(a.date));
    if(archived.length){
      const details=document.createElement("details");details.id="archivedFutureDetails";details.className="compact-details archived-future";details.open=archiveOpen;
      const summary=document.createElement("summary");summary.textContent="已歸檔（"+archived.length+"）";details.append(summary);
      const note=document.createElement("p");note.className="compact-note";note.textContent="日期已過，未用預留已釋回；實際記帳保留。";details.append(note);
      for(const item of archived){
        const row=document.createElement("div");row.className="archived-future-row";
        const left=document.createElement("div"),name=document.createElement("strong"),meta=document.createElement("small");
        const spent=v2FutureSpentForItem(item),unused=Math.max(0,Number(item.total||0)-spent);
        name.textContent=item.name;meta.textContent=item.date+" · 已花 "+formatMoney(spent)+" · 釋回 "+formatMoney(unused);left.append(name,meta);
        const edit=document.createElement("button");edit.type="button";edit.className="small-btn";edit.textContent="改期";edit.onclick=()=>editFuture(item.id);row.append(left,edit);details.append(row);
      }
      container.append(details);
    }
}

function toggleFutureDetails(id){
    const el = document.getElementById("future-details-" + id);
    if(el) el.classList.toggle("open");
}

function renderRecords(){
    const container = document.getElementById("recordList");
    const expanded=new Set([...container.querySelectorAll("details[open]")].map(x=>x.dataset.record));container.innerHTML = "";
    const records = getRecordsForMonth().sort((a,b) => b.date.localeCompare(a.date));

    if(records.length === 0){
        container.innerHTML = `<div class="empty">本月還沒有記帳</div>`;
        return;
    }

    records.forEach(record => {
        const div = document.createElement("details");
        div.className = "record-item record-disclosure";div.dataset.record=record.id;div.open=expanded.has(record.id);
        div.innerHTML = `
            <summary class="record-summary"><div class="record-left">
                <div class="record-title">${escapeHTML(record.name)}</div>
                <div class="record-date">${escapeHTML(record.date)} · ${escapeHTML(paymentLabel(record.method))} ${record.note ? " · " + escapeHTML(record.note) : ""}${isSavingsSpend(record)?" · 個人存款（預算外）":linkedFuture(record)?" · "+escapeHTML(linkedFuture(record).name)+" 預算沖銷":""}</div>
            </div>
            <div class="record-amount">-${formatMoney(record.amount)}</div><span class="disclosure-chevron" aria-hidden="true"></span></summary>
            <div class="record-actions-row">
                <button type="button" class="small-btn record-edit" onclick="openAdvance('${escapeAttribute(record.id)}')" aria-label="設定代墊">代墊</button><button type="button" class="small-btn record-edit" onclick="editRecord('${escapeAttribute(record.id)}')" aria-label="編輯記帳">編輯</button><button type="button" class="small-btn delete" onclick="deleteRecord('${escapeAttribute(record.id)}')" aria-label="刪除記帳">刪除</button>
            </div>
        `;
        container.appendChild(div);
    });
}

function renderSavings(){
    const container = document.getElementById("savingsList");
    container.innerHTML = "";

    const snapshot=monthlyOverviewValues(monthKey()),automatic=snapshot.automatic;
    const autoDiv = document.createElement("div");
    autoDiv.className = "saving-item";
    autoDiv.innerHTML = `
        <div>
            <div class="saving-name">本月已結算週結餘</div>
            <div style="font-size:11px;color:#6e6e73">已結束的週結餘（預計存款）${snapshot.weeklyUse.used>0.005?" · 已抵扣 "+formatMoney(snapshot.weeklyUse.used):""}</div>
        </div>
        <div class="saving-amount">${formatMoney(automatic)}</div>
    `;
    container.appendChild(autoDiv);
    const reserve=monthlyOverviewValues(monthKey()),reserveDiv=document.createElement("div");reserveDiv.className="saving-item";const reserveText=document.createElement("div"),reserveTitle=document.createElement("div"),reserveNote=document.createElement("small"),reserveAmount=document.createElement("div");reserveTitle.className="saving-name";reserveTitle.textContent=reserve.key<dateKey(new Date()).slice(0,7)?"月底未動用預備金":"本月預備金尚未動用／占用";reserveNote.className="fund-note";reserveNote.textContent=reserve.key<dateKey(new Date()).slice(0,7)?"已列入預計存款，未實際轉帳":"月份結束後才列入預計存款";reserveAmount.className="saving-amount";reserveAmount.textContent=formatMoney(reserve.reserveUse.remaining);reserveText.append(reserveTitle,reserveNote);reserveDiv.append(reserveText,reserveAmount);container.append(reserveDiv);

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

const PAGE_MAP={
 home:["monthlyBudgetOverview","pageSectionSummary","monthlySpendingOverview","homeNetOverview","lifeFundingOverview","homeUpcoming","homeDailyReview","homeWeek"],
 budget:["pageSectionHero","pageSectionToday","pageSectionWeekList","budgetTrendCard"],
 calendar:["pageSectionCalendar"],
 budgetSetup:["pageSectionBudgetPanel"],
 accounts:["pageSectionAccounts","pageSectionFunds"],
 credit:["pageSectionCredit"],
 records:["pageSectionRecords"],
 advances:["pageSectionAdvances"],
 fixed:["pageSectionFixed"],
 future:["pageSectionFuture"],
 settlement:["pageSectionSettlement"],
 savings:["pageSectionSavings"],
 more:["moreMenu"],
 settings:["pageSectionSettings"]
};
const PAGE_META={advances:["代墊與回沖","朋友還款、待收與結餘"],credit:["信用卡","帳單、繳款與預算來源"],
 home:["首頁","掌握今天與本月的預算"],budget:["預算","查看每週與每日可用金額"],calendar:["預算","查看當月日曆"],budgetSetup:["預算","設定月預算與預備金"],accounts:["帳戶","銀行、現金與信用卡"],records:["記帳紀錄","依消費月份查看支出"],fixed:["固定支出／訂閱","每月預先保留"],future:["未來支出","規劃尚未發生的花費"],settlement:["每月結算","依消費月份核對結餘"],savings:["預計存款","查看週結餘與存款規劃"],more:["更多","依用途找到功能"],settings:["設定與備份","管理資料、同步及更新"]
};
// Native disclosure panels keep the original controls, IDs and ledger calculations intact.
function makeDisclosure(title,{id="",mirror="",className="",open=false}={}){
 const details=document.createElement("details");details.className="app-disclosure "+className;if(id)details.id=id;details.open=open;
 const summary=document.createElement("summary"),label=document.createElement("span"),value=document.createElement("strong"),arrow=document.createElement("span");
 label.className="disclosure-label";label.textContent=title;value.className="disclosure-value";if(mirror)value.dataset.mirror=mirror;else value.hidden=true;arrow.className="disclosure-chevron";arrow.setAttribute("aria-hidden","true");summary.append(label,value,arrow);
 const body=document.createElement("div");body.className="disclosure-body";details.append(summary,body);return {details,summary,body,value};
}
function foldDashboardCard(id,title,mirror="",visible=[]){
 const card=document.getElementById(id);if(!card)return;
 const nodes=[...card.childNodes],panel=makeDisclosure(title,{id:id+"Fold",mirror,className:"dashboard-disclosure"});
 card.classList.add("dashboard-section");
 for(const node of nodes){if(node.nodeType===1&&visible.includes(node.id))continue;panel.body.append(node);}
 card.prepend(panel.details);
 // Headings already appear on the disclosure; retain buttons and contextual metadata.
 for(const heading of panel.body.querySelectorAll(":scope > .card-header .card-title"))if(id!=="pageSectionFunds")heading.hidden=true;
 return panel;
}
function wrapExisting(id,title,foldId,{open=false,mirror=""}={}){
 const node=document.getElementById(id);if(!node)return;
 const panel=makeDisclosure(title,{id:foldId,open,mirror,className:"inner-disclosure"});node.before(panel.details);panel.body.append(node);return panel;
}
function installCompactLayout(){
 const summary=document.getElementById("pageSectionSummary"),hero=document.querySelector("#monthlyBudgetOverview .monthly-budget-top"),cards=[...summary.children],stats=document.createElement("div");stats.className="home-key-stats";
 for(const card of cards.slice(0,2)){
  const metric=document.createElement("div");metric.className="home-key-stat";metric.append(card.querySelector(".summary-label"),card.querySelector(".summary-value"));stats.append(metric);
  card.classList.remove("main");card.classList.add("summary-detail-card");const label=document.createElement("div");label.className="summary-detail-label";label.textContent=card===cards[0]?"今日使用狀況":"本週預算";card.prepend(label);
 }
 hero.append(stats);
 summary.classList.remove("summary-grid");summary.classList.add("card");foldDashboardCard("pageSectionSummary","預計存款與預算明細","summarySavings");
 foldDashboardCard("monthlySpendingOverview","本月消費分析","monthlySpendingTotal");
 foldDashboardCard("homeNetOverview","帳戶淨資金","homeNet",["homeNetWarning"]);
 foldDashboardCard("lifeFundingOverview","生活費分配","lifeFundingBudget",["lifeFundingWarning"]);
 foldDashboardCard("homeUpcoming","近期支出");
 foldDashboardCard("homeDailyReview","今日記帳確認");
 foldDashboardCard("homeWeek","本週消費圖表","homeWeekRange");
 foldDashboardCard("budgetTrendCard","每日預算趨勢");
 foldDashboardCard("pageSectionFunds","資金與卡費明細","fundNet",["fundWarning"]);
 document.getElementById("pageSectionSummary").classList.add("dashboard-first");document.getElementById("homeWeek").classList.add("dashboard-last");
 const old=document.getElementById("homeShortcuts");if(old)old.remove();
 // Condense secondary controls inside the relevant page, not a separate navigation level.
 const movement=wrapExisting("accountMovements","帳戶流水","accountMovementsFold");
 const movementHeading=document.querySelector("#pageSectionAccounts .account-section-heading");if(movementHeading)movementHeading.remove();
 const cycle=wrapExisting("cardCycles","帳單及預算來源","cardCyclesFold");
 const cycleHeading=document.querySelector("#pageSectionCredit .account-section-heading");if(cycleHeading)cycleHeading.remove();
 const manager=document.querySelector("#pageSectionSettings #expenseItemManager")?.closest(".v2-budget-note");
 if(manager){const panel=makeDisclosure("支出項目管理",{id:"expenseManagerFold",className:"inner-disclosure"});manager.before(panel.details);manager.querySelector(":scope > strong")?.remove();panel.body.append(manager);}
 const budgetGrid=document.querySelector("#pageSectionBudgetPanel .v2-budget-grid"),budgetNote=document.getElementById("v2BudgetNoteBox"),reallocation=document.getElementById("v2ReallocationBox");
 if(budgetGrid){const panel=makeDisclosure("預算試算明細",{id:"budgetCalcFold",className:"inner-disclosure"});budgetGrid.before(panel.details);panel.body.append(budgetGrid,reallocation,budgetNote);}
 const settlementRows=document.getElementById("settlementRows"),settlementTotal=document.querySelector(".settlement-total");if(settlementRows&&settlementTotal){settlementRows.before(settlementTotal);wrapExisting("settlementRows","本月結算明細","settlementRowsFold");}
 const history=document.getElementById("settlementHistory"),historyHeading=history?.previousElementSibling;if(historyHeading?.classList.contains("card-title"))historyHeading.remove();wrapExisting("settlementHistory","歷月已確認結餘","settlementHistoryFold");
 const opening=document.querySelector("#pageSectionAccounts .account-actions button[onclick='setOpeningBalances()']");
 if(opening){const panel=makeDisclosure("帳戶設定",{id:"accountSettingsFold",className:"inner-disclosure"});opening.parentElement.after(panel.details);panel.body.append(opening);}
 const actions=document.querySelector("#pageSectionAccounts .account-actions"),newTransaction=actions?.querySelector("button[onclick='openTransactionChooser()']");if(newTransaction)actions.prepend(newTransaction);
 const creditLink=document.querySelector("#pageSectionAccounts > button[onclick=\"activateTab('credit')\"]");if(creditLink)creditLink.remove(); // credit row and bottom tab already provide access.
}
function updateCompactSummaries(){
 for(const el of document.querySelectorAll(".disclosure-value[data-mirror]")){const source=document.getElementById(el.dataset.mirror);el.textContent=source?.textContent?.trim()||"—";}
 const set=(id,value,attention=false)=>{const el=document.querySelector("#"+id+" > summary .disclosure-value");if(el){el.hidden=!value;el.textContent=value;el.classList.toggle("disclosure-attention",attention);}};
 const state=reviewState(dateKey(new Date()));set("homeDailyReviewFold",state.done?"已核對":state.checks.filter(Boolean).length+"/4",!state.done);
 const count=document.querySelectorAll("#homeUpcomingList .home-plan-row").length;set("homeUpcomingFold",count?count+" 筆":"無");
 const movementCount=(data.accountMovements||[]).length;set("accountMovementsFold",movementCount?movementCount+" 筆":"無");
 const over=document.getElementById("v2StatOverage").textContent.trim();set("budgetCalcFold",over&&over!=="$0"?"超支 "+over:"",true);
 const cardGap=!!data.accountOpening&&billRows(dateKey(new Date())).some(b=>b.official!==null&&Math.abs(b.official-b.charges)>0.005);set("cardCyclesFold",cardGap?"待核對":"",cardGap);
 const needsLife=!document.getElementById("lifeFundingInfo").hidden||!document.getElementById("lifeFundingIssues").hidden||!document.getElementById("lifeFundingWarning").hidden;
 if(needsLife)set("lifeFundingOverviewFold","待確認",true);else document.querySelector("#lifeFundingOverviewFold > summary .disclosure-value")?.classList.remove("disclosure-attention");
 if(!document.getElementById("homeNetWarning").hidden){const value=document.querySelector("#homeNetOverviewFold > summary .disclosure-value");if(value)value.classList.add("disclosure-attention");}else document.querySelector("#homeNetOverviewFold > summary .disclosure-value")?.classList.remove("disclosure-attention");
}
function setupPages(){
 const content=document.getElementById("pageContent");
 for(const id of new Set(Object.values(PAGE_MAP).flat())){const el=document.getElementById(id);if(el)content.append(el);}
 const old=document.querySelector(".main-grid");if(old)old.hidden=true;
 const release=document.querySelector(".release-panel");content.before(release);release.classList.remove("line-page-hidden");
}
function scrollAppTo(target,align="start",behavior="auto"){
 const app=document.querySelector("body > .app");if(!app)return;
 if(!target){app.scrollTo({top:0,behavior});return;}
 const box=app.getBoundingClientRect(),rect=target.getBoundingClientRect(),offset=align==="center"?Math.max(0,(app.clientHeight-rect.height)/2):12;
 app.scrollTo({top:Math.max(0,app.scrollTop+rect.top-box.top-offset),behavior});
}
function activateTab(page,scroll=true){
 if(page==="record"){openTransactionChooser();return;}
 if(!PAGE_MAP[page])page="home";currentTab=page;
 const content=document.getElementById("pageContent"),active=PAGE_MAP[page];content.dataset.page=page;
 for(const el of content.children)el.classList.toggle("line-page-hidden",!active.includes(el.id));
 const present=[...content.children].filter(el=>active.includes(el.id)).map(el=>el.id);
 if(present.join("|")!==active.join("|"))for(const id of active){const el=document.getElementById(id);if(el)content.append(el);}
 const group=["budget","calendar","budgetSetup"].includes(page)?"budget":["home","accounts","credit"].includes(page)?page:"more";
 document.querySelectorAll(".line-nav-btn").forEach(btn=>{const selected=btn.dataset.page===group;btn.classList.toggle("active",selected);if(selected)btn.setAttribute("aria-current","page");else btn.removeAttribute("aria-current");});
 document.getElementById("pageHeading").hidden=page==="home";document.getElementById("pageTitle").textContent=PAGE_META[page][0];
 document.getElementById("pageSubtitle").textContent=PAGE_META[page][1];document.getElementById("pageSubtitle").hidden=true;
 document.getElementById("pageBack").hidden=group!=="more"||page==="more";
 document.getElementById("budgetTabs").hidden=group!=="budget";
 document.querySelectorAll("#budgetTabs button").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===page)));
 document.querySelector(".header-actions").hidden=["accounts","credit","more","settings"].includes(page);
 const release=document.querySelector(".release-panel");release.classList.remove("line-page-hidden");release.hidden=page!=="settings";
 const cloud=document.getElementById("cloudSyncPanel");if(cloud)cloud.hidden=page!=="settings";
 document.getElementById("releaseShortcut").hidden=page==="settings"||!document.getElementById("applyRelease")||document.getElementById("applyRelease").hidden;
 if(scroll)scrollAppTo(null);
}

/* =========================================================
   MODAL 動作與事件處理
========================================================= */
let editingRecordId=null;
function editRecord(id){
 const r=(data.records||[]).find(x=>x.id===id);if(!r)return;
 openRecordModal();editingRecordId=id;
 document.getElementById("recordDialogTitle").textContent="編輯記帳";
 document.getElementById("recordSaveBtn").textContent="儲存修改";
 document.getElementById("recordDate").value=r.date;
 document.getElementById("recordName").value=r.name;renderExpenseOptions();
 document.getElementById("recordAmount").value=r.amount;
 document.getElementById("recordNote").value=r.note||"";
 document.getElementById("recordMethod").value=["bank","debit","credit","cash"].includes(r.method)?r.method:"unknown";
 document.getElementById("recordBudgetSource").value=isSavingsSpend(r)?"savings":"monthly";
 renderRecordFutureOptions();
 document.getElementById("recordFutureId").value=linkedFuture(r)?r.futureId:"";
 updateRecordBudgetSource();
}
function openRecordModal(){
 editingRecordId=null;
 document.getElementById("recordDialogTitle").textContent="快速記帳";
 document.getElementById("recordSaveBtn").textContent="儲存記帳";
    document.getElementById("recordDate").value = dateKey(new Date());
    document.getElementById("recordName").value = "";
    document.getElementById("newExpenseItem").value="";renderExpenseOptions();
    document.getElementById("recordAmount").value = "";
    document.getElementById("recordNote").value = "";
    document.getElementById("recordMethod").value="unknown";
    document.getElementById("recordBudgetSource").value="monthly";document.getElementById("recordFutureId").value="";renderRecordFutureOptions();updateRecordBudgetSource();
    document.getElementById("recordModal").classList.add("show");
}


function detailKey(d){return d.id||JSON.stringify([d.name,d.category||"其他"]);}
function detailSpent(item,d){return (data.records||[]).filter(r=>!isSavingsSpend(r)&&r.futureId===item.id&&r.futureDetailId===detailKey(d)&&String(r.date).slice(0,7)===String(item.date).slice(0,7)).reduce((n,r)=>n+Number(r.amount||0),0);}
function matchFutureCandidates(items,date,name,amount,selected=""){
 const norm=s=>String(s||"").trim().replace(/\s/g,"").toLowerCase();
 const groups=[["交通","火車","區間火車","高鐵","公車","捷運","客運","船","車票","計程車","油錢"],["餐飲","早餐","午餐","晚餐","宵夜","飲料","餐費","食物"],["購物","衣服","服飾","日用品"],["住宿","飯店","旅館"],["門票","電影","娛樂"]];
 const category=s=>groups.findIndex(g=>g.some(x=>norm(s).includes(x)));
 const result=[];
 for(const item of items){
 if(!futureRecordEligible(item,date,!!selected)||(selected&&item.id!==selected))continue;
 const days=Math.round((Date.parse(item.date)-Date.parse(date))/86400000),same=days===0;
 const details=Array.isArray(item.details)?item.details:[];
 for(const d of details){
 const exact=norm(d.name)===norm(name),cat=category(name)>=0&&category(name)===category(d.category||d.name),literal=norm(d.category)===norm(name)&&norm(name)!=="其他";
 if(selected||((exact||cat||literal)&&days>=-2&&days<=14)){
 const score=(exact?100:cat||literal?60:0)+(same?25:0)+(Math.abs(Number(d.amount)-amount)<0.01?5:0);
 result.push({item,detail:d,score});
 }}
 if(selected||same||(norm(item.name)===norm(name)&&days>=-2&&days<=14))result.push({item,detail:null,score:same?20:10});
 }
 return result.sort((a,b)=>b.score-a.score||a.item.date.localeCompare(b.item.date));
}
let pendingBudgetRecord=null,budgetMatchChoices=[];
function matchRemaining(item,detail=null){const old=(data.records||[]).find(r=>r.id===pendingBudgetRecord?.id&&r.futureId===item.id&&String(r.date).slice(0,7)===String(item.date).slice(0,7)&&!isSavingsSpend(r));const plan=Math.max(0,Number(item.total||0)-v2FutureSpentForItem(item)+(old?Number(old.amount):0));return detail?Math.min(plan,Math.max(0,Number(detail.amount)-detailSpent(item,detail)+(old?.futureDetailId===detailKey(detail)?Number(old.amount):0))):plan;}
function showBudgetMatch(record){
 const candidates=matchFutureCandidates(data.futureExpenses||[],record.date,record.name,record.amount,record.futureId);
 if(!candidates.length)return false;
 pendingBudgetRecord=record;budgetMatchChoices=candidates;
 const container=document.getElementById("budgetMatchList");container.replaceChildren();
 document.getElementById("budgetMatchAmount").textContent=record.name+" · "+formatMoney(record.amount);
 candidates.forEach(({item,detail},i)=>{
 const label=document.createElement("label");label.className="budget-match-choice";
 const input=document.createElement("input");input.type="radio";input.name="budgetMatch";input.value=String(i);input.checked=i===0;input.onchange=renderBudgetMatchPreview;
 const text=document.createElement("span"),title=document.createElement("strong"),sub=document.createElement("small");
 title.textContent=item.name+(detail?" / "+detail.name:" / 不指定細項");sub.textContent=item.date+(futureExpired(item)?" · 已歸檔":" · 尚可沖銷 "+formatMoney(matchRemaining(item,detail)));
 text.append(title,sub);label.append(input,text);container.append(label);
 });
 renderBudgetMatchPreview();document.getElementById("budgetMatchModal").classList.add("show");return true;
}
function renderBudgetMatchPreview(){
 const choice=document.querySelector('input[name="budgetMatch"]:checked'),c=choice&&budgetMatchChoices[Number(choice.value)],r=pendingBudgetRecord;
 if(!c||!r)return;
 if(futureExpired(c.item)){document.getElementById("budgetMatchPreview").textContent="已歸檔：記入實際支出，不再保留未用預算。";return;}
 const remaining=matchRemaining(c.item),detailRemaining=c.detail?matchRemaining(c.item,c.detail):remaining;
 const applied=Math.min(r.amount,remaining),detailOver=Math.max(0,r.amount-detailRemaining),planOver=Math.max(0,r.amount-remaining);
 document.getElementById("budgetMatchPreview").textContent="活動預留沖銷 "+formatMoney(applied)+"；活動剩餘 "+formatMoney(Math.max(0,remaining-r.amount))+(detailOver&&c.detail?"。細項超出 "+formatMoney(detailOver)+"，優先由活動其他預留吸收":"")+(planOver?"。活動總額超支 "+formatMoney(planOver)+"，重新分配生活預算":"")+"。";
}
function commitBudgetRecord(record){const index=data.records.findIndex(r=>r.id===record.id);if(editingRecordId&&index<0){alert("原紀錄已不存在，請重新開啟");return;}if(!confirmReserveForRecord(record))return;if(index>=0)data.records[index]=record;else data.records.push(record);editingRecordId=null;pendingBudgetRecord=null;budgetMatchChoices=[];saveData();closeModal("budgetMatchModal");closeModal("recordModal");render();}
function confirmBudgetMatch(usePlan){
 const r=pendingBudgetRecord;if(!r)return;
 if(usePlan){const choice=document.querySelector('input[name="budgetMatch"]:checked'),c=choice&&budgetMatchChoices[Number(choice.value)];if(!c)return;const current=(data.futureExpenses||[]).find(x=>x.id===c.item.id&&futureRecordEligible(x,r.date,!!r.futureId));if(!current){alert("規劃已變更，請重新確認");closeModal("budgetMatchModal");return;}r.futureId=current.id;r.futureDetailId=c.detail?detailKey(c.detail):"";}
 else{r.futureId="";r.futureDetailId="";}
 commitBudgetRecord(r);
}

function saveRecord(){
    const date = document.getElementById("recordDate").value;
    const name = document.getElementById("recordName").value.trim();
    const amount = Number(document.getElementById("recordAmount").value);
    const note = document.getElementById("recordNote").value.trim();

    if(!date || !name || !Number.isFinite(amount) || amount <= 0){
        alert("請完整填寫日期、項目與金額");
        return;
    }

    const original=editingRecordId?(data.records||[]).find(r=>r.id===editingRecordId):null;if(editingRecordId&&!original){alert("原紀錄已不存在");return;}
    const record={...(original||{}),id:original?.id||crypto.randomUUID(),date,name,amount,note,method:document.getElementById("recordMethod").value,futureId:document.getElementById("recordFutureId").value,futureDetailId:""};
    record.budgetSource=document.getElementById("recordBudgetSource").value==="savings"?"savings":"monthly";if(original&&Number(original.advanceAmount||0)>0&&(amount<Number(original.advanceAmount)||date!==original.date||record.method!==original.method||record.budgetSource!==(isSavingsSpend(original)?"savings":"monthly"))){alert("已有代墊設定，請先撤銷回沖及清除代墊，再修改原交易日期、付款方式、預算來源或降低至代墊金額以下");return;}
    if(isSavingsSpend(record)){if(!["bank","debit","cash","credit"].includes(record.method)){alert("請選擇實際付款帳戶，才能正確扣除資金");return;}record.futureId="";record.futureDetailId="";
        if(LIFE_ACCOUNTS.includes(record.method)&&validActualDate(record.date)){
         const entries=accountEntries().filter(r=>r.id!==record.id),t=fundTotals([...entries,{...record,type:record.method}]),life=lifeFunding(entries,(data.records||[]).filter(r=>r.id!==record.id));
         if(t&&lifeAllocationKnown(life)&&t[record.method]<Math.max(0,life.cash[record.method])&&!confirm("個人存款支出仍然不扣生活費預算，但此帳戶扣款後可能不足以保留已歸屬的生活費資金。確定儲存？"))return;
        }
    }else if(original){if(record.futureId&&record.futureId===original.futureId&&date.slice(0,7)===original.date.slice(0,7)){record.futureDetailId=original.futureDetailId||"";}else if(record.futureId&&showBudgetMatch(record))return;}else if(showBudgetMatch(record))return;
    commitBudgetRecord(record);
}

function deleteRecord(id){
    if(advanceReceived(id)>0){alert("請先撤銷此交易的代墊回沖");return;}
    if(!confirm("確定要刪除這筆記帳嗎？")) return;
    data.records = data.records.filter(r => r.id !== id);
    saveData();
    render();
}

let editingFixedId=null;
function editFixed(id){
 const r=(data.fixedExpenses||[]).find(x=>x.id===id);if(!r)return;
 openFixedModal();editingFixedId=id;
 document.getElementById("fixedDialogTitle").textContent="編輯固定支出 / 訂閱";
 document.getElementById("fixedName").value=r.name;
 document.getElementById("fixedAmount").value=r.amount;
 document.getElementById("fixedPayDay").value=r.payDay||1;
 document.getElementById("fixedMethod").value=["bank","cash","credit","debit"].includes(r.method)?r.method:"unknown";
 document.getElementById("fixedStart").value=monthKey();
 document.getElementById("fixedEditNote").hidden=false;
}
function openFixedModal(){
    editingFixedId=null;
    document.getElementById("fixedDialogTitle").textContent="新增固定支出 / 訂閱";
    document.getElementById("fixedEditNote").hidden=true;
    document.getElementById("fixedName").value = "";
    document.getElementById("fixedAmount").value = "";
    document.getElementById("fixedPayDay").value = "1";
    document.getElementById("fixedMethod").value="credit";document.getElementById("fixedStart").value=monthKey();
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

    const start=document.getElementById("fixedStart").value||monthKey(),method=document.getElementById("fixedMethod").value;
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(start)||!Number.isFinite(amount)||!Number.isInteger(payDay)||payDay<1||payDay>31){alert("請確認金額、扣款日及生效月份");return;}
    const fields={name,amount,payDay,method,startMonth:start};
    const before=monthlyOverviewValues(dateKey(new Date()).slice(0,7)),originalFixed=data.fixedExpenses.map(x=>({...x}));
    if(editingFixedId){
      const original=data.fixedExpenses.find(x=>x.id===editingFixedId);if(!original){alert("原項目不存在");return;}
      if((original.startMonth&&start<original.startMonth)||(original.endMonth&&start>=original.endMonth)){alert("生效月份須在原訂閱有效期間內");return;}
      const charges=(data.subscriptionCharges||[]).filter(x=>x.fixedId===original.id);
      if(charges.some(x=>x.month>=start)){
        alert("此月份或後續月份已有確認扣款。請選擇最後一筆已確認扣款之後的生效月份，或先核對並取消錯誤扣款。");return;
      }
      if(original.startMonth===start){Object.assign(original,fields);}
      else{const end=original.endMonth;original.endMonth=start;data.fixedExpenses.push({...fields,id:crypto.randomUUID(),...(end?{endMonth:end}:{})});}
    }else data.fixedExpenses.push({...fields,id:crypto.randomUUID()});
    if(!confirmBudgetRecalculation(before,"調整固定支出")){data.fixedExpenses=originalFixed;return;}
    editingFixedId=null;

    saveData();
    closeModal("fixedModal");
    render();
}

function deleteFixed(id){
    const item=data.fixedExpenses.find(x=>x.id===id);if(!item)return;
    const next=new Date(currentMonth.getFullYear(),currentMonth.getMonth()+1,1);const end=dateKey(next).slice(0,7);
    if(!confirm("從 "+end+" 起停止預留？本月及歷史資料保留。"))return;item.endMonth=end;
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

function addDetailRow(name="", amount="", category="其他", paymentMethod="未設定", detailId=""){
    const container = document.getElementById("detailRows");
    const row = document.createElement("div");
    row.className = "detail-row";
    row.dataset.detailId=detailId||crypto.randomUUID();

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
            details.push({ id:row.dataset.detailId||crypto.randomUUID(), name: detailName, amount: detailAmount, category, paymentMethod });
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

    if(!name || !date || !Number.isFinite(total) || total <= 0){
        alert("請至少填寫名稱、日期與金額");
        return;
    }

    const before=monthlyOverviewValues(date.slice(0,7)),originalFuture=data.futureExpenses.map(x=>({...x}));
    if(editingFutureId){
        const item = data.futureExpenses.find(x => x.id === editingFutureId);
        if(item){
            if(String(item.date).slice(0,7)!==date.slice(0,7)&&(data.records||[]).some(r=>r.futureId===item.id)){alert("已有連結支出，不可跨月移動規劃");return;}
            if((data.records||[]).some(r=>r.futureId===item.id&&r.futureDetailId&&!details.some(d=>detailKey(d)===r.futureDetailId))){alert("已有沖銷紀錄的細項不可刪除，請保留細項");return;}
            item.name=name;item.date=date;item.total=total;item.details=details;
        }
    }else{
        data.futureExpenses.push({
            id: Date.now().toString(),
            name,
            date,
            total,
            spent: 0,
            reserveStart:date.slice(0,7)===dateKey(new Date()).slice(0,7)?dateKey(new Date()):date.slice(0,7)+"-01",
            details
        });
    }
    if(!confirmBudgetRecalculation(before,"調整未來支出")){data.futureExpenses=originalFuture;return;}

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
        item.details.forEach(d => addDetailRow(d.name, d.amount, d.category, d.paymentMethod, detailKey(d)));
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
    if((data.records||[]).some(r=>r.futureId===id&&r.futureDetailId===detailKey(item.details[index]))){alert("此細項已有沖銷紀錄，不可直接刪除");return;}
    item.details.splice(index,1);
    item.total = item.details.reduce((sum,d) => sum + Number(d.amount || 0), 0);
    saveData();
    render();
}

function deleteFuture(id){
    const item=data.futureExpenses.find(x=>x.id===id);if(!item)return;
    if((data.records||[]).some(r=>r.futureId===id)){alert("已有連結記帳，不可直接刪除。請完成規劃或等日期過後自動歸檔。");return;}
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
    const before=monthlyOverviewValues(monthKey()),originalSavings=data.savings;
    data.savings=[...originalSavings,{ id: Date.now().toString(), month: monthKey(), name, amount }];
    if(!confirmBudgetRecalculation(before,"新增手動預計存款")){data.savings=originalSavings;return;}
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

function renderDesignCharts(){
 const ns="http://www.w3.org/2000/svg";
 const make=(name,attrs={},label)=>{const el=document.createElementNS(ns,name);for(const [k,val] of Object.entries(attrs))el.setAttribute(k,String(val));if(label!==undefined)el.textContent=label;return el;};
 const create=(id,h,label)=>{const el=document.getElementById(id);el.replaceChildren();const svg=make("svg",{viewBox:"0 0 320 "+h,role:"img","aria-label":label});el.append(svg);return svg;};
 const focus=getCurrentFocusDate(),week=getWeekByDate(focus),spent=week.days.map(d=>getSpentOnDate(d)),max=Math.max(1,...spent),weekSvg=create("homeWeekChart",104,"本週每日實際支出");
 week.days.forEach((d,i)=>{const x=12+i*44,y=75,h=65*spent[i]/max;weekSvg.append(make("rect",{x,y:10,width:24,height:65,rx:3,fill:"#edf1f5"}));if(h>0)weekSvg.append(make("rect",{x,y:y-h,width:24,height:h,rx:3,fill:dateKey(d)===dateKey(focus)?"#255887":"#9eb6cd"}));weekSvg.append(make("text",{x:x+12,y:92,"text-anchor":"middle","font-size":11,fill:"#647184"},["日","一","二","三","四","五","六"][d.getDay()]));weekSvg.append(make("title",{},dateKey(d)+" "+formatMoney(spent[i])));});
 document.getElementById("homeWeekRange").textContent=formatDate(week.start)+"－"+formatDate(week.end);
 document.getElementById("homeWeekActual").textContent="本週實際消費 "+formatMoney(spent.reduce((a,b)=>a+b,0))+"（含活動及個人存款支出）";
 const allowance=freeDailyAllowanceWithFuture(focus),used=ordinarySpentOnDate(focus);
 document.getElementById("homeProgressFill").style.width=(allowance>0?Math.min(100,used/allowance*100):used>0?100:0)+"%";
 document.getElementById("homeUsed").textContent="日常已用 "+formatMoney(used);
 document.getElementById("homeAllowance").textContent="日常預算 "+formatMoney(allowance);
 const plans=document.getElementById("homeUpcomingList");plans.replaceChildren();
 const upcoming=getFutureForMonth().filter(x=>futureAvailable(x)&&x.date>=dateKey(focus)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,2);
 if(!upcoming.length){const p=document.createElement("p");p.className="chart-caption";p.textContent="目前沒有近期支出規劃。";plans.append(p);}
 for(const item of upcoming){const row=document.createElement("div");row.className="home-plan-row";const left=document.createElement("div"),name=document.createElement("strong"),sub=document.createElement("small"),amount=document.createElement("span");name.textContent=item.name;sub.textContent=item.date+" · 尚未使用預留";amount.textContent=formatMoney(futureRemainingForItem(item));left.append(name,sub);row.append(left,amount);plans.append(row);}
 const days=getMonthDays(),vals=days.map(d=>freeDailyAllowanceWithFuture(d)),top=Math.max(1,...vals),trend=create("budgetTrend",132,"本月每日建議日常預算");
 const x=i=>26+i*282/Math.max(1,days.length-1),y=n=>98-82*n/top;
 for(const f of [0,.5,1]){trend.append(make("line",{x1:26,x2:308,y1:y(top*f),y2:y(top*f),stroke:"#e3e8ed","stroke-dasharray":"3 3"}),make("text",{x:22,y:y(top*f)+3,"text-anchor":"end","font-size":9,fill:"#647184"},Math.round(top*f)));}
 const pts=vals.map((n,i)=>x(i)+","+y(n)).join(" ");
 trend.append(make("polygon",{points:x(0)+",98 "+pts+" "+x(days.length-1)+",98",fill:"#eaf1f8"}),make("polyline",{points:pts,fill:"none",stroke:"#255887","stroke-width":2,"stroke-linejoin":"round"}));
 const eventDates=new Set(getFutureForMonth().filter(futureAvailable).map(i=>i.date));
 days.forEach((d,i)=>{if(eventDates.has(dateKey(d)))trend.append(make("circle",{cx:x(i),cy:y(vals[i]),r:3,fill:"#93672f"}));if(i===0||i===days.length-1||(i+1)%7===0)trend.append(make("text",{x:x(i),y:115,"text-anchor":"middle","font-size":10,fill:"#647184"},d.getDate()+"日"));});
}

let lastRenderDay="";
function render(){
    lastRenderDay=dateKey(new Date());
    renderHeader();
    renderExpenseManager();
    if(!document.getElementById("recordModal").classList.contains("show"))renderExpenseOptions();
    renderAccounts();
    renderFunds();
    renderSettlement();
    renderBudgetSettings();
    renderSummary();
    renderMonthlyOverview();
    renderBudgetCenter();
    renderHeroAndToday();
    renderWeeks();
    renderCalendar();
    renderFixedExpenses();
    renderFuture();
    renderRecords();
    renderSavings();
    renderAdvances();
    renderDesignCharts();
    renderDailyReview();
    updateCompactSummaries();
    activateTab(currentTab,false);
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
setupPages();
installCompactLayout();
installFeatureHelp();
render();

// 每分鐘自動對齊時間狀態
setInterval(()=>{if(!document.querySelector(".modal.show"))render();},60000);
const cloudPanel=document.createElement("div");cloudPanel.id="cloudSyncPanel";
cloudPanel.style.cssText="margin:0 0 16px;padding:12px;background:#fff;border-radius:12px;font-size:13px;display:flex;gap:10px;align-items:center;flex-wrap:wrap";
cloudPanel.innerHTML='<span id="cloudSyncStatus" role="status" aria-live="polite">連線中…</span><button id="cloudLoginBtn" class="add-btn" type="button" onclick="reloginCloud()" hidden>使用 Google 重新登入</button><button class="small-btn" data-auth-required type="button" onclick="refreshCloud()">同步</button><button class="small-btn" type="button" onclick="backupData()">備份本機</button><button class="small-btn" data-auth-required type="button" onclick="loadCloudExplicit()">載入雲端</button><button class="small-btn" data-auth-required type="button" onclick="logoutCloud()">登出</button>';
document.querySelector(".release-panel").after(cloudPanel);cloudPanel.hidden=currentTab!=="settings";
if(location.hostname==="week-save.luc951218.workers.dev"){
    refreshCloud().finally(renderMonthlyOverview);
    window.addEventListener("online",()=>refreshCloud());
    setInterval(()=>{if(!document.querySelector(".modal.show")&&!document.hidden&&!cloudConflict&&!cloudAuthExpired)refreshCloud();},45000);
}else{cloudPanel.remove();}
showMonthlyOpening();
let monthlyHiddenAt=0;
document.addEventListener("visibilitychange",()=>{if(document.hidden){monthlyHiddenAt=Date.now();return;}if(lastRenderDay!==dateKey(new Date())&&!document.querySelector(".modal.show"))render();if(monthlyHiddenAt&&Date.now()-monthlyHiddenAt>=300000){showMonthlyOpening();}monthlyHiddenAt=0;});

/* Version check and safe reload */
const APP_VERSION="4.9.6";
let releaseAvailable=false, checkingRelease=false, applyingRelease=false;
function newerVersion(a,b){
    const x=a.split(".").map(Number),y=b.split(".").map(Number);
    for(let i=0;i<3;i++){if(x[i]!==y[i])return x[i]>y[i];}
    return false;
}
function openHeaderUpdate(){
 activateTab("settings");
 checkRelease(true);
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
        apply.hidden=!releaseAvailable;document.getElementById("headerUpdateDot").hidden=!releaseAvailable;document.getElementById("headerUpdateBtn").setAttribute("aria-label",releaseAvailable?"有新版本可更新":"檢查更新");document.getElementById("releaseShortcut").hidden=!releaseAvailable||currentTab==="settings";
        status.textContent=releaseAvailable?"發現新版 V"+v.version+"（目前 V"+APP_VERSION+"）":"目前版本 V"+APP_VERSION+" · 已是最新版本";
        notes.textContent=releaseAvailable?String(v.notes||""):"";
    }catch{
        if(manual||!releaseAvailable)status.textContent="目前 V"+APP_VERSION+" · 暫時無法檢查更新";
    }finally{checkingRelease=false;button.disabled=false;}
}
async function applyRelease(){
    if(!releaseAvailable||applyingRelease)return;
    if(document.querySelector(".modal.show")){alert("請先儲存或關閉正在編輯的表單。");return;}
    if(cloudBusy||cloudConflict){alert("請先完成同步或處理版本衝突，再更新。");return;}
    if(cloudDirty&&!confirm("有未同步的記帳資料。更新會保留本機資料，但建議先備份。仍要更新？"))return;
    if(!confirm("將重新載入最新版本，已儲存的記帳資料及登入狀態會保留。確定更新？"))return;
    applyingRelease=true;
    try{persistLocal();}catch{applyingRelease=false;alert("本機儲存失敗，請先備份資料。");return;}
    const u=new URL(location.href);u.searchParams.set("updated",Date.now());location.replace(u.href);
}
checkRelease();
setInterval(()=>{if(!document.hidden)checkRelease();},60000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)checkRelease();});
window.addEventListener("online",()=>checkRelease());
