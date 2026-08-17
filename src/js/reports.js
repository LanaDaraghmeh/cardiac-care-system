import { getCurrentRole,clearCurrentRole } from "./auth.js"
import { getUsers,getPatients,getAppointments } from "./data.js"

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
let reportSummary=document.getElementById("reportSummary")
let reportPatients=document.getElementById("reportPatients")
let reportSearch=document.getElementById("reportSearch")
let reportConditionFilter=document.getElementById("reportConditionFilter")
let toast=document.getElementById("toast")

let allPatients=[]
let allAppointments=[]
let APPOINTMENTS_STORAGE_KEY="cardiac_appointments"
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
        if(item.href=="reports.html"){
            classes="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        }else{
            classes="text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
        }
        html+=`
        <a href="${item.href}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${classes}">
            <span class="flex h-8 w-8 items-center justify-center">${getNavIcon(item.icon)}</span>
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

function getLatestVital(patient){
    try{
        let saved=localStorage.getItem(VITAL_RECORDS_KEY)
        let records=[]
        if(saved){
            records=JSON.parse(saved)
        }
        let patientRecords=records.filter(function(record){
            return record.patientId==patient.id
        })
        patientRecords.sort(function(a,b){
            return new Date(b.createdAt)-new Date(a.createdAt)
        })
        if(patientRecords.length>0){
            return {
                heartRate:Number(patientRecords[0].heartRate),
                bloodPressure:patientRecords[0].bloodPressure,
                oxygenLevel:Number(patientRecords[0].oxygenLevel)
            }
        }
    }catch(error){
        console.log(error)
    }
    return {
        heartRate:Number(patient.heartRate),
        bloodPressure:patient.bloodPressure,
        oxygenLevel:Number(patient.oxygenLevel)
    }
}

function getCardIcon(type){
    if(type=="heart"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"></path>
        </svg>`
    }
    if(type=="calendar"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="4" y="5" width="16" height="15" rx="2"></rect>
            <path d="M8 3v4"></path>
            <path d="M16 3v4"></path>
            <path d="M4 10h16"></path>
        </svg>`
    }
    return `
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="m8 12 2.5 2.5L16 9"></path>
    </svg>`
}

function createSummaryCard(title,value,classes,icon){
    return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
        <div class="flex items-start justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-slate-500 dark:text-slate-400">${title}</p>
                <p class="mt-3 text-3xl font-black text-slate-950 dark:text-white">${value}</p>
            </div>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl ${classes}">${icon}</div>
        </div>
    </article>`
}

function renderSummary(){
    let stable=0
    let followUp=0
    let critical=0
    let totalHeartRate=0
    let totalOxygen=0
    for(let i=0;i<allPatients.length;i++){
        let patient=allPatients[i]
        if(patient.condition=="Stable"){
            stable++
        }
        if(patient.condition=="Needs Follow-up"){
            followUp++
        }
        if(patient.condition=="Critical"){
            critical++
        }
        let vital=getLatestVital(patient)
        totalHeartRate+=vital.heartRate
        totalOxygen+=vital.oxygenLevel
    }
    let averageHeartRate=0
    let averageOxygen=0
    if(allPatients.length>0){
        averageHeartRate=Math.round(totalHeartRate/allPatients.length)
        averageOxygen=Math.round(totalOxygen/allPatients.length)
    }
    let urgent=0
    let completed=0
    for(let i=0;i<allAppointments.length;i++){
        if(allAppointments[i].status=="Urgent"){
            urgent++
        }
        if(allAppointments[i].status=="Completed"){
            completed++
        }
    }
    reportSummary.innerHTML=`
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        ${createSummaryCard("إجمالي المرضى",allPatients.length,"bg-rose-500/10 text-rose-600 dark:text-rose-400",getCardIcon("heart"))}
        ${createSummaryCard("مرضى مستقرون",stable,"bg-emerald-500/10 text-emerald-600",getCardIcon("check"))}
        ${createSummaryCard("مرضى حرجون",critical,"bg-rose-500/10 text-rose-600",getCardIcon("heart"))}
        ${createSummaryCard("يحتاجون متابعة",followUp,"bg-amber-500/10 text-amber-600",getCardIcon("check"))}
        ${createSummaryCard("متوسط نبض القلب",averageHeartRate+" نبضة/دقيقة","bg-rose-500/10 text-rose-600",getCardIcon("heart"))}
        ${createSummaryCard("متوسط الأكسجين",averageOxygen+"%","bg-sky-500/10 text-sky-600",getCardIcon("check"))}
        ${createSummaryCard("إجمالي المواعيد",allAppointments.length,"bg-rose-500/10 text-rose-600",getCardIcon("calendar"))}
        ${createSummaryCard("مواعيد عاجلة",urgent,"bg-rose-500/10 text-rose-600",getCardIcon("calendar"))}
        ${createSummaryCard("مواعيد مكتملة",completed,"bg-slate-500/10 text-slate-600 dark:text-slate-300",getCardIcon("check"))}
    </div>`
}

function renderPatients(patients){
    if(patients.length==0){
        reportPatients.innerHTML=`
        <div class="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-white/10">
            <p class="font-black">لا توجد نتائج</p>
            <p class="mt-2 text-sm text-slate-500">لا يوجد مريض مطابق للبحث الحالي.</p>
        </div>`
        return
    }
    let rows=""
    for(let i=0;i<patients.length;i++){
        let patient=patients[i]
        let vital=getLatestVital(patient)
        rows+=`
        <tr class="border-b border-slate-100 last:border-0 dark:border-white/5">
            <td class="px-5 py-4 font-black">${getPatientArabicName(patient.name)}</td>
            <td class="px-5 py-4">
                <span class="rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">${getConditionLabel(patient.condition)}</span>
            </td>
            <td class="px-5 py-4">${vital.heartRate} نبضة/دقيقة</td>
            <td class="px-5 py-4">${vital.bloodPressure}</td>
            <td class="px-5 py-4">${vital.oxygenLevel}%</td>
        </tr>`
    }
    reportPatients.innerHTML=`
    <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10">
        <table class="w-full min-w-[800px] text-right text-sm">
            <thead class="bg-slate-50 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                <tr>
                    <th class="px-5 py-4">الاسم</th>
                    <th class="px-5 py-4">الحالة</th>
                    <th class="px-5 py-4">نبض القلب</th>
                    <th class="px-5 py-4">ضغط الدم</th>
                    <th class="px-5 py-4">مستوى الأكسجين</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    </div>`
}

function applyFilters(){
    let search=normalizeSearchText(reportSearch.value)
    let condition=reportConditionFilter.value
    let filtered=allPatients.filter(function(patient){
        let englishName=normalizeSearchText(patient.name)
        let arabicName=normalizeSearchText(getPatientArabicName(patient.name))
        let matchesSearch=search==""||englishName.includes(search)||arabicName.includes(search)
        let matchesCondition=condition=="all"||patient.condition==condition
        return matchesSearch&&matchesCondition
    })
    renderPatients(filtered)
}

function setupNotifications(){
    let importantPatients=allPatients.filter(function(patient){
        return patient.condition=="Critical"||patient.condition=="Needs Follow-up"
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

function getAppointmentsData(appointments){
    try{
        let saved=localStorage.getItem(APPOINTMENTS_STORAGE_KEY)
        if(saved){
            let storedAppointments=JSON.parse(saved)
            if(Array.isArray(storedAppointments)){
                return storedAppointments
            }
        }
    }catch(error){
        console.log(error)
    }
    return appointments
}

function renderErrorState(){
    reportSummary.innerHTML=`
    <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-12 text-center">
        <h2 class="text-xl font-black text-rose-600">تعذر تحميل التقرير</h2>
        <p class="mt-2 text-sm text-slate-500">تأكد من تشغيل المشروع باستخدام Live Server.</p>
        <button id="retryBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white hover:bg-rose-700">إعادة المحاولة</button>
    </div>`
    let retryBtn=document.getElementById("retryBtn")
    retryBtn.addEventListener("click",function(){
        window.location.reload()
    })
}

async function loadReports(){
    try{
        let role=getCurrentRole()
        if(role!="doctor"){
            window.location.href="index.html"
            return
        }
        let users=await getUsers()
        let patients=await getPatients()
        let appointments=await getAppointments()
        let doctor=users.find(function(user){
            return user.role=="doctor"
        })
        if(!doctor){
            throw new Error("Doctor not found")
        }
        allPatients=patients
        allAppointments=getAppointmentsData(appointments)
        renderCurrentUser(doctor)
        renderNavigation()
        renderSummary()
        renderPatients(allPatients)
        setupNotifications()
    }catch(error){
        console.log(error)
        renderErrorState()
    }
}

reportSearch.addEventListener("input",applyFilters)
reportConditionFilter.addEventListener("change",applyFilters)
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
    }
})
loadReports()