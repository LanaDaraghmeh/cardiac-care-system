import { getCurrentRole,clearCurrentRole } from "./auth.js"
import { getUsers,getPatients } from "./data.js"

let sidebar=document.getElementById("sidebar")
let sidebarOverlay=document.getElementById("sidebarOverlay")
let menuBtn=document.getElementById("menuBtn")
let sidebarNav=document.getElementById("sidebarNav")
let logoutBtn=document.getElementById("logoutBtn")


let headerUserName=document.getElementById("headerUserName")
let headerUserRole=document.getElementById("headerUserRole")
let headerAvatar=document.getElementById("headerAvatar")
let notificationBtn=document.getElementById("notificationBtn")
let notificationBadge=document.getElementById("notificationBadge")
let vitalsDescription=document.getElementById("vitalsDescription")
let vitalsSummary=document.getElementById("vitalsSummary")
let vitalsContent=document.getElementById("vitalsContent")
let searchInput=document.getElementById("searchInput")
let conditionFilter=document.getElementById("conditionFilter")
let resetFiltersBtn=document.getElementById("resetFiltersBtn")



let resultsCount=document.getElementById("resultsCount")
let historyModalOverlay=document.getElementById("historyModalOverlay")
let historyModal=document.getElementById("historyModal")
let closeHistoryModalBtn=document.getElementById("closeHistoryModalBtn")
let historyPatientName=document.getElementById("historyPatientName")
let historyContent=document.getElementById("historyContent")
let toast=document.getElementById("toast")

let allPatients=[]
let VITAL_RECORDS_KEY="cardiac_vital_records"

function showToast(message){
    if(!toast){
        return
    }

    toast.textContent=message
    toast.classList.remove("hidden")

    setTimeout(function(){
        toast.classList.add("hidden")
    },3000)
}

function openSidebar(){
    sidebar.classList.remove("translate-x-full")
    sidebarOverlay.classList.remove("hidden")
}

function closeSidebar(){
    sidebar.classList.add("translate-x-full")
    sidebarOverlay.classList.add("hidden")
}

function getUserArabicName(name){
    if(name=="Dr. Adam Naser"){
        return "د. آدم ناصر"
    }

    return name
}

function getPatientArabicName(name){
    let names={
        "Ahmad Khalil":"أحمد خليل",
        "Sara Naser":"سارة ناصر",
        "Mohammad Saleh":"محمد صالح",
        "Lina Ahmad":"لينا أحمد",
        "Omar Ali":"عمر علي",
        "Mariam Hassan":"مريم حسن",
        "Yousef Naser":"يوسف ناصر",
        "Rana Khaled":"رنا خالد",
        "Khaled Mahmoud":"خالد محمود",
        "Noor Samir":"نور سمير"
    }

    return names[name]||name
}

function normalizeSearchText(text){
    return String(text||"")
        .toLowerCase()
        .replace(/[\u064B-\u065F\u0670]/g,"")
        .replace(/ـ/g,"")
        .replace(/[أإآ]/g,"ا")
        .replace(/ى/g,"ي")
        .trim()
}

function getConditionLabel(condition){
    if(condition=="Stable"){
        return "مستقر"
    }

    if(condition=="Needs Follow-up"){
        return "يحتاج متابعة"
    }

    if(condition=="Critical"){
        return "حرج"
    }

    return condition
}

function getConditionClasses(condition){
    if(condition=="Critical"){
        return "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
    }

    if(condition=="Needs Follow-up"){
        return "border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
    }

    return "border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
}

function getInitials(name){
    let cleanName=name.replace("Dr.","").trim()
    let words=cleanName.split(" ")

    if(words.length>1){
        return (words[0][0]+words[1][0]).toUpperCase()
    }

    return words[0][0].toUpperCase()
}

function getNavIcon(name){
    if(name=="dashboard"){
        return `
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="4" y="4" width="6" height="6" rx="1"></rect>
            <rect x="14" y="4" width="6" height="6" rx="1"></rect>
            <rect x="4" y="14" width="6" height="6" rx="1"></rect>
            <rect x="14" y="14" width="6" height="6" rx="1"></rect>
        </svg>`
    }

    if(name=="patients"){
        return `
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="9" cy="8" r="3"></circle>
            <path d="M3 20v-2a6 6 0 0 1 12 0v2"></path>
            <path d="M16 7a3 3 0 0 1 0 6"></path>
            <path d="M18 15a5 5 0 0 1 3 5"></path>
        </svg>`
    }

    if(name=="vitals"){
        return `
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M3 12h4l2-7 4 14 2-7h6"></path>
        </svg>`
    }

    if(name=="appointments"){
        return `
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="4" y="5" width="16" height="15" rx="2"></rect>
            <path d="M8 3v4"></path>
            <path d="M16 3v4"></path>
            <path d="M4 10h16"></path>
            <circle cx="12" cy="15" r="2.5"></circle>
        </svg>`
    }

    return `
    <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M5 20V9"></path>
        <path d="M10 20V4"></path>
        <path d="M15 20v-7"></path>
        <path d="M20 20V7"></path>
    </svg>`
}

function renderNavigation(){
    let navigation=[
        {label:"لوحة التحكم",href:"dashboard.html",icon:"dashboard"},
        {label:"المرضى",href:"patients.html",icon:"patients"},
        {label:"العلامات الحيوية",href:"vitals.html",icon:"vitals"},
        {label:"المواعيد",href:"appointments.html",icon:"appointments"},
        {label:"التقارير",href:"reports.html",icon:"reports"}
    ]

    let html=""

    for(let i=0;i<navigation.length;i++){
        let item=navigation[i]
        let classes=""

        if(item.href=="vitals.html"){
            classes="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        }else{
            classes="text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
        }

        html+=`
        <a href="${item.href}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${classes}">
            <span class="flex h-8 w-8 items-center justify-center">
                ${getNavIcon(item.icon)}
            </span>
            <span>${item.label}</span>
        </a>`
    }

    sidebarNav.innerHTML=html
}

function renderCurrentUser(user){
    headerUserName.textContent=getUserArabicName(user.name)
    headerUserRole.textContent="طبيب"
    headerAvatar.textContent=getInitials(user.name)
}

function getVitalRecords(){
    try{
        let records=localStorage.getItem(VITAL_RECORDS_KEY)

        if(records){
            return JSON.parse(records)
        }

        return []
    }

    catch(error){
        return []
    }
}

function getLatestVital(patient){
    let records=getVitalRecords().filter(function(record){
        return record.patientId==patient.id
    })

    records.sort(function(a,b){
        return new Date(b.createdAt)-new Date(a.createdAt)
    })

    if(records.length>0){
        return {
            heartRate:records[0].heartRate,
            bloodPressure:records[0].bloodPressure,
            oxygenLevel:records[0].oxygenLevel,
            createdAt:records[0].createdAt
        }
    }

    return {
        heartRate:patient.heartRate,
        bloodPressure:patient.bloodPressure,
        oxygenLevel:patient.oxygenLevel,
        createdAt:null
    }
}

function formatRecordDate(date){
    if(!date){
        return "القراءة الأساسية"
    }

    return new Date(date).toLocaleString("ar",{
        dateStyle:"medium",
        timeStyle:"short"
    })
}

function getSummaryIcon(type){
    if(type=="heart"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"></path>
        </svg>`
    }

    if(type=="check"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="m8 12 2.5 2.5L16 9"></path>
        </svg>`
    }

    if(type=="follow"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 8v4l3 2"></path>
            <circle cx="12" cy="12" r="9"></circle>
        </svg>`
    }

    return `
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M12 4 21 20H3L12 4Z"></path>
        <path d="M12 9v5"></path>
        <path d="M12 17h.01"></path>
    </svg>`
}

function createSummaryCard(title,value,description,color,icon){
    return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
        <div class="flex items-center justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-slate-500 dark:text-slate-400">${title}</p>
                <p class="mt-2 text-3xl font-black text-slate-950 dark:text-white">${value}</p>
                <p class="mt-1 text-xs text-slate-400">${description}</p>
            </div>

            <div class="flex h-12 w-12 items-center justify-center rounded-xl ${color}">
                ${icon}
            </div>
        </div>
    </article>`
}

function renderSummary(){
    let stable=allPatients.filter(function(patient){
        return patient.condition=="Stable"
    }).length

    let followUp=allPatients.filter(function(patient){
        return patient.condition=="Needs Follow-up"
    }).length

    let critical=allPatients.filter(function(patient){
        return patient.condition=="Critical"
    }).length

    vitalsSummary.innerHTML=`
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        ${createSummaryCard(
            "إجمالي المرضى",
            allPatients.length,
            "مرضى قيد المتابعة",
            "bg-rose-500/10 text-rose-600 dark:text-rose-400",
            getSummaryIcon("heart")
        )}

        ${createSummaryCard(
            "الحالات المستقرة",
            stable,
            "حالات مستقرة",
            "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
            getSummaryIcon("check")
        )}

        ${createSummaryCard(
            "تحتاج متابعة",
            followUp,
            "بحاجة إلى مراجعة",
            "bg-amber-500/10 text-amber-600 dark:text-amber-400",
            getSummaryIcon("follow")
        )}

        ${createSummaryCard(
            "الحالات الحرجة",
            critical,
            "تحتاج اهتمام سريع",
            "bg-rose-500/10 text-rose-500",
            getSummaryIcon("critical")
        )}
    </div>`
}

function createActionButton(patient){
    return `
    <button type="button" data-history="${patient.id}" class="rounded-lg bg-rose-600 px-4 py-2 text-xs font-black text-white transition hover:bg-rose-700">
        عرض السجل
    </button>`
}

function createDesktopTable(patients){
    let rows=""

    for(let i=0;i<patients.length;i++){
        let patient=patients[i]
        let vital=getLatestVital(patient)

        rows+=`
        <tr class="border-b border-slate-100 last:border-0 dark:border-white/5">
            <td class="px-5 py-4">
                <p class="font-black text-slate-950 dark:text-white">
                    ${getPatientArabicName(patient.name)}
                </p>
                <p class="mt-1 text-xs text-slate-400" dir="ltr">
                    ${patient.phone}
                </p>
            </td>

            <td class="px-5 py-4 font-black">
                ${vital.heartRate}
                <span class="text-xs font-normal text-slate-400">bpm</span>
            </td>

            <td class="px-5 py-4 font-black">
                ${vital.bloodPressure}
            </td>

            <td class="px-5 py-4 font-black">
                ${vital.oxygenLevel}%
            </td>

            <td class="px-5 py-4">
                <span class="inline-flex rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">
                    ${getConditionLabel(patient.condition)}
                </span>
            </td>

            <td class="px-5 py-4 text-xs text-slate-400">
                ${formatRecordDate(vital.createdAt)}
            </td>

            <td class="px-5 py-4">
                ${createActionButton(patient)}
            </td>
        </tr>`
    }

    return `
    <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#071426] md:block">
        <div class="overflow-x-auto">
            <table class="w-full min-w-[1050px] text-right text-sm">
                <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                    <tr>
                        <th class="px-5 py-4">المريض</th>
                        <th class="px-5 py-4">النبض</th>
                        <th class="px-5 py-4">ضغط الدم</th>
                        <th class="px-5 py-4">الأكسجين</th>
                        <th class="px-5 py-4">الحالة</th>
                        <th class="px-5 py-4">آخر تحديث</th>
                        <th class="px-5 py-4">الإجراء</th>
                    </tr>
                </thead>

                <tbody class="text-slate-600 dark:text-slate-300">
                    ${rows}
                </tbody>
            </table>
        </div>
    </div>`
}

function createMobileCards(patients){
    let cards=""

    for(let i=0;i<patients.length;i++){
        let patient=patients[i]
        let vital=getLatestVital(patient)

        cards+=`
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">

            <div class="flex items-start justify-between gap-4">
                <div>
                    <h2 class="font-black text-slate-950 dark:text-white">
                        ${getPatientArabicName(patient.name)}
                    </h2>

                    <p class="mt-1 text-xs text-slate-400" dir="ltr">
                        ${patient.phone}
                    </p>
                </div>

                <span class="rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">
                    ${getConditionLabel(patient.condition)}
                </span>
            </div>

            <div class="mt-5 grid grid-cols-3 gap-3">

                <div class="rounded-xl bg-rose-500/[0.05] p-3 text-center dark:bg-rose-500/10">
                    <p class="text-xs text-slate-400">النبض</p>
                    <p class="mt-2 font-black text-rose-600 dark:text-rose-400">
                        ${vital.heartRate}
                    </p>
                    <p class="text-[10px] text-slate-400">bpm</p>
                </div>

                <div class="rounded-xl bg-violet-500/[0.05] p-3 text-center dark:bg-violet-500/10">
                    <p class="text-xs text-slate-400">الضغط</p>
                    <p class="mt-2 font-black text-violet-600 dark:text-violet-400">
                        ${vital.bloodPressure}
                    </p>
                </div>

                <div class="rounded-xl bg-sky-500/[0.05] p-3 text-center dark:bg-sky-500/10">
                    <p class="text-xs text-slate-400">الأكسجين</p>
                    <p class="mt-2 font-black text-sky-600 dark:text-sky-400">
                        ${vital.oxygenLevel}%
                    </p>
                </div>
            </div>

            <p class="mt-4 text-xs text-slate-400">
                آخر تحديث: ${formatRecordDate(vital.createdAt)}
            </p>

            <div class="mt-4">
                ${createActionButton(patient)}
            </div>
        </article>`
    }

    return `
    <div class="grid grid-cols-1 gap-4 md:hidden">
        ${cards}
    </div>`
}

function renderVitals(patients){
    resultsCount.textContent=patients.length

    if(patients.length==0){
        vitalsContent.innerHTML=`
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-[#071426]">

            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <svg viewBox="0 0 24 24" class="h-8 w-8" fill="none" stroke="currentColor" stroke-width="1.8">
                    <path d="M3 12h4l2-7 4 14 2-7h6"></path>
                </svg>
            </div>

            <h2 class="mt-5 text-xl font-black">
                لا توجد نتائج
            </h2>

            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                لا يوجد مريض مطابق للبحث أو الفلتر الحالي.
            </p>

            <button id="emptyResetBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white hover:bg-rose-700">
                عرض جميع المرضى
            </button>
        </div>`

        let emptyResetBtn=document.getElementById("emptyResetBtn")
        emptyResetBtn.addEventListener("click",resetFilters)

        return
    }

    vitalsContent.innerHTML=`
        ${createDesktopTable(patients)}
        ${createMobileCards(patients)}
    `

    setupHistoryButtons()
}

function applyFilters(){
    let searchValue=normalizeSearchText(searchInput.value)
    let selectedCondition=conditionFilter.value

    let filteredPatients=allPatients.filter(function(patient){
        let englishName=normalizeSearchText(patient.name)
        let arabicName=normalizeSearchText(getPatientArabicName(patient.name))
        let phone=normalizeSearchText(patient.phone)

        let matchesSearch=
            searchValue==""||
            englishName.includes(searchValue)||
            arabicName.includes(searchValue)||
            phone.includes(searchValue)

        let matchesCondition=
            selectedCondition=="all"||
            patient.condition==selectedCondition

        return matchesSearch&&matchesCondition
    })

    renderVitals(filteredPatients)
}

function resetFilters(){
    searchInput.value=""
    conditionFilter.value="all"
    renderVitals(allPatients)
}

function openHistoryModal(patientId){
    let patient=allPatients.find(function(patient){
        return patient.id==patientId
    })

    if(!patient){
        return
    }

    historyPatientName.textContent=getPatientArabicName(patient.name)

    let records=getVitalRecords().filter(function(record){
        return record.patientId==patientId
    })

    records.sort(function(a,b){
        return new Date(b.createdAt)-new Date(a.createdAt)
    })

    let baseRecord={
        heartRate:patient.heartRate,
        bloodPressure:patient.bloodPressure,
        oxygenLevel:patient.oxygenLevel,
        note:"القراءة الأساسية من بيانات المشروع.",
        createdAt:null
    }

    records.push(baseRecord)

    let html=""

    for(let i=0;i<records.length;i++){
        let record=records[i]
        let recordTitle="قراءة سابقة"

        if(i==0){
            recordTitle="أحدث قراءة"
        }

        html+=`
        <article class="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03]">

            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <p class="font-black text-slate-950 dark:text-white">
                        ${recordTitle}
                    </p>

                    <p class="mt-1 text-xs text-slate-400">
                        ${formatRecordDate(record.createdAt)}
                    </p>
                </div>

                <div class="grid grid-cols-3 gap-2 text-center">

                    <div class="rounded-lg bg-rose-500/10 px-3 py-2">
                        <p class="text-[10px] text-slate-400">النبض</p>
                        <p class="mt-1 text-sm font-black text-rose-600 dark:text-rose-400">
                            ${record.heartRate}
                        </p>
                    </div>

                    <div class="rounded-lg bg-violet-500/10 px-3 py-2">
                        <p class="text-[10px] text-slate-400">الضغط</p>
                        <p class="mt-1 text-sm font-black text-violet-600 dark:text-violet-400">
                            ${record.bloodPressure}
                        </p>
                    </div>

                    <div class="rounded-lg bg-sky-500/10 px-3 py-2">
                        <p class="text-[10px] text-slate-400">الأكسجين</p>
                        <p class="mt-1 text-sm font-black text-sky-600 dark:text-sky-400">
                            ${record.oxygenLevel}%
                        </p>
                    </div>
                </div>
            </div>

            ${record.note?`
            <p class="mt-3 border-t border-slate-200 pt-3 text-xs text-slate-500 dark:border-white/10 dark:text-slate-400">
                ${record.note}
            </p>`:""}
        </article>`
    }

    historyContent.innerHTML=html

    historyModalOverlay.classList.remove("hidden")
    historyModal.classList.remove("hidden")
    historyModal.classList.add("flex")
}

function closeHistoryModal(){
    historyModalOverlay.classList.add("hidden")
    historyModal.classList.add("hidden")
    historyModal.classList.remove("flex")
}

function setupHistoryButtons(){
    let buttons=document.querySelectorAll("[data-history]")

    for(let i=0;i<buttons.length;i++){
        buttons[i].addEventListener("click",function(){
            openHistoryModal(buttons[i].dataset.history)
        })
    }
}

function setupNotifications(){
    let importantPatients=allPatients.filter(function(patient){
        return patient.condition=="Critical"||
            patient.condition=="Needs Follow-up"
    })

    if(importantPatients.length>0){
        notificationBadge.textContent=importantPatients.length
        notificationBadge.classList.remove("hidden")
        notificationBadge.classList.add("flex")
    }else{
        notificationBadge.classList.add("hidden")
        notificationBadge.classList.remove("flex")
    }

    notificationBtn.addEventListener("click",function(){
        showToast("يوجد "+importantPatients.length+" مرضى يحتاجون إلى متابعة أو اهتمام.")
    })
}

function applyPatientFromURL(){
    let params=new URLSearchParams(window.location.search)
    let patientId=params.get("patientId")

    if(!patientId){
        return
    }

    let patient=allPatients.find(function(patient){
        return patient.id==patientId
    })

    if(!patient){
        return
    }

    searchInput.value=getPatientArabicName(patient.name)
    applyFilters()
}

function renderErrorState(){
    resultsCount.textContent="0"

    vitalsContent.innerHTML=`
    <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-12 text-center">

        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-black text-rose-500">
            !
        </div>

        <h2 class="mt-5 text-xl font-black">
            تعذر تحميل العلامات الحيوية
        </h2>

        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
            تأكد من تشغيل المشروع باستخدام Live Server ومن صحة بيانات المرضى.
        </p>

        <button id="retryBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white hover:bg-rose-700">
            إعادة المحاولة
        </button>
    </div>`

    let retryBtn=document.getElementById("retryBtn")

    retryBtn.addEventListener("click",function(){
        window.location.reload()
    })
}

async function loadVitalsPage(){
    try{
        let role=getCurrentRole()

        if(role!="doctor"){
            window.location.href="index.html"
            return
        }

        let users=await getUsers()
        let patients=await getPatients()

        let doctor=users.find(function(user){
            return user.role=="doctor"
        })

        if(!doctor){
            throw new Error("Doctor not found")
        }

        allPatients=patients

        renderCurrentUser(doctor)
        renderNavigation()

        vitalsDescription.textContent=
            "عرض أحدث العلامات الحيوية للمرضى ومراجعة سجل القراءات السابقة."

        renderSummary()
        setupNotifications()
        renderVitals(allPatients)
        applyPatientFromURL()
    }

    catch(error){
        console.log(error)
        renderErrorState()
    }
}

searchInput.addEventListener("input",applyFilters)
conditionFilter.addEventListener("change",applyFilters)

resetFiltersBtn.addEventListener("click",resetFilters)

closeHistoryModalBtn.addEventListener("click",closeHistoryModal)
historyModalOverlay.addEventListener("click",closeHistoryModal)

menuBtn.addEventListener("click",openSidebar)

sidebarOverlay.addEventListener("click",closeSidebar)
logoutBtn.addEventListener("click",function(){
    clearCurrentRole()
    window.location.href="index.html"
})

sidebarNav.addEventListener("click",function(event){
    let link=event.target.closest("a")

    if(link&&window.innerWidth<1024){
        closeSidebar()
    }
})

document.addEventListener("keydown",function(event){
    if(event.key=="Escape"){
        closeSidebar()
        closeHistoryModal()
    }
})

loadVitalsPage()