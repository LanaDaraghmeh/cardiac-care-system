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
let searchInput=document.getElementById("searchInput")
let conditionFilter=document.getElementById("conditionFilter")
let resetFiltersBtn=document.getElementById("resetFiltersBtn")
let resultsCount=document.getElementById("resultsCount")
let patientsContent=document.getElementById("patientsContent")
let patientsDescription=document.getElementById("patientsDescription")
let notificationBtn=document.getElementById("notificationBtn")
let notificationBadge=document.getElementById("notificationBadge")
let toast=document.getElementById("toast")

let allPatients=[]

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

function getGenderLabel(gender){
    if(gender=="Male"){
        return "ذكر"
    }

    if(gender=="Female"){
        return "أنثى"
    }

    return gender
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

        if(item.href=="patients.html"){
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

function setupNotifications(patients){
    let importantPatients=patients.filter(function(patient){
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

function createActionButton(patient){
    return `
    <a href="patient-details.html?id=${patient.id}" class="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 text-sm font-black text-white shadow-md shadow-rose-500/15 transition hover:bg-rose-700">
        <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path>
            <circle cx="12" cy="12" r="2.5"></circle>
        </svg>
        عرض التفاصيل
    </a>`
}

function createDesktopTable(patients){
    let rows=""

    for(let i=0;i<patients.length;i++){
        let patient=patients[i]

        rows+=`
        <tr class="border-b border-slate-100 last:border-0 dark:border-white/5">
            <td class="px-5 py-4 font-black text-slate-950 dark:text-white">
                ${getPatientArabicName(patient.name)}
            </td>
            <td class="px-5 py-4">
                ${patient.age}
            </td>
            <td class="px-5 py-4">
                ${getGenderLabel(patient.gender)}
            </td>
            <td class="px-5 py-4" dir="ltr">
                ${patient.phone}
            </td>
            <td class="px-5 py-4">
                ${patient.bloodType}
            </td>
            <td class="px-5 py-4">
                <span class="inline-flex rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">
                    ${getConditionLabel(patient.condition)}
                </span>
            </td>
            <td class="px-5 py-4">
                ${createActionButton(patient)}
            </td>
        </tr>`
    }

    return `
    <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#071426] md:block">
        <div class="overflow-x-auto">
            <table class="w-full min-w-[1000px] text-right text-sm">
                <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                    <tr>
                        <th class="px-5 py-4">الاسم</th>
                        <th class="px-5 py-4">العمر</th>
                        <th class="px-5 py-4">الجنس</th>
                        <th class="px-5 py-4">الهاتف</th>
                        <th class="px-5 py-4">فصيلة الدم</th>
                        <th class="px-5 py-4">الحالة</th>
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

        cards+=`
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="flex items-start justify-between gap-4">
                <div>
                    <h2 class="font-black text-slate-950 dark:text-white">
                        ${getPatientArabicName(patient.name)}
                    </h2>
                    <p class="mt-1 text-xs text-slate-400">
                        رقم المريض #${patient.id}
                    </p>
                </div>

                <span class="rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">
                    ${getConditionLabel(patient.condition)}
                </span>
            </div>

            <div class="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">العمر</p>
                    <p class="mt-1 font-black">${patient.age} سنة</p>
                </div>

                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">الجنس</p>
                    <p class="mt-1 font-black">${getGenderLabel(patient.gender)}</p>
                </div>

                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">فصيلة الدم</p>
                    <p class="mt-1 font-black">${patient.bloodType}</p>
                </div>

                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">الهاتف</p>
                    <p class="mt-1 text-xs font-black" dir="ltr">${patient.phone}</p>
                </div>
            </div>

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

function renderPatients(patients){
    resultsCount.textContent=patients.length

    if(patients.length==0){
        patientsContent.innerHTML=`
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <svg viewBox="0 0 24 24" class="h-8 w-8" fill="none" stroke="currentColor" stroke-width="1.8">
                    <circle cx="11" cy="11" r="7"></circle>
                    <path d="m20 20-3.5-3.5"></path>
                    <path d="M8.5 11h5"></path>
                </svg>
            </div>

            <h2 class="mt-5 text-xl font-black text-slate-950 dark:text-white">
                لا توجد نتائج
            </h2>

            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                لم يتم العثور على مريض مطابق للاسم أو رقم الهاتف أو الفلتر الحالي.
            </p>

            <button id="emptyResetBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700">
                عرض جميع المرضى
            </button>
        </div>`

        let emptyResetBtn=document.getElementById("emptyResetBtn")

        emptyResetBtn.addEventListener("click",resetFilters)

        return
    }

    patientsContent.innerHTML=`
        ${createDesktopTable(patients)}
        ${createMobileCards(patients)}
    `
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

    renderPatients(filteredPatients)
}

function resetFilters(){
    searchInput.value=""
    conditionFilter.value="all"
    renderPatients(allPatients)
}

function renderErrorState(){
    resultsCount.textContent="0"

    patientsContent.innerHTML=`
    <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-12 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-black text-rose-500">
            !
        </div>

        <h2 class="mt-5 text-xl font-black text-slate-950 dark:text-white">
            تعذر تحميل المرضى
        </h2>

        <p class="mt-2 text-sm leading-7 text-slate-500 dark:text-slate-400">
            تأكد من تشغيل المشروع باستخدام Live Server ومن وجود patients.json داخل src/data.
        </p>

        <button id="retryBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700">
            إعادة المحاولة
        </button>
    </div>`

    let retryBtn=document.getElementById("retryBtn")

    retryBtn.addEventListener("click",function(){
        window.location.reload()
    })
}

async function loadPatientsPage(){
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

        patientsDescription.textContent="ابحث عن المرضى بالاسم أو رقم الهاتف واعرض تفاصيل السجل الطبي للمرضى."

        setupNotifications(patients)
        renderPatients(patients)
    }

    catch(error){
        console.log(error)
        renderErrorState()
    }
}

searchInput.addEventListener("input",applyFilters)

conditionFilter.addEventListener("change",applyFilters)

resetFiltersBtn.addEventListener("click",resetFilters)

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
    if(event.key=="Escape"&&window.innerWidth<1024){
        closeSidebar()
    }
})

loadPatientsPage()