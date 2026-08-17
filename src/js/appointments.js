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
let appointmentsDescription=document.getElementById("appointmentsDescription")
let appointmentsSummary=document.getElementById("appointmentsSummary")
let appointmentsContent=document.getElementById("appointmentsContent")
let searchInput=document.getElementById("searchInput")
let statusFilter=document.getElementById("statusFilter")
let dateFilter=document.getElementById("dateFilter")
let resetFiltersBtn=document.getElementById("resetFiltersBtn")
let resultsCount=document.getElementById("resultsCount")
let toast=document.getElementById("toast")

let allPatients=[]
let allAppointments=[]
let TODAY="2026-08-16"
let APPOINTMENTS_STORAGE_KEY="cardiac_appointments"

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

function getStatusLabel(status){
    if(status=="Scheduled"){
        return "مجدول"
    }
    if(status=="Urgent"){
        return "عاجل"
    }
    if(status=="Completed"){
        return "مكتمل"
    }
    return status
}

function getStatusClasses(status){
    if(status=="Urgent"){
        return "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
    }
    if(status=="Completed"){
        return "border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
    }
    return "border-sky-300 bg-sky-50 text-sky-600 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-400"
}

function getReasonLabel(reason){
    let reasons={
        "Routine cardiac follow-up":"متابعة قلب روتينية",
        "Arrhythmia follow-up":"متابعة اضطراب نظم القلب",
        "Chest pain assessment":"تقييم ألم الصدر",
        "Blood pressure review":"مراجعة ضغط الدم",
        "Heart rhythm check":"فحص نظم القلب",
        "Heart failure follow-up":"متابعة فشل القلب",
        "Routine heart check":"فحص قلب روتيني",
        "Coronary disease follow-up":"متابعة مرض الشريان التاجي",
        "Blood pressure follow-up":"متابعة ضغط الدم",
        "Routine cardiac check":"فحص قلبي روتيني"
    }
    return reasons[reason]||reason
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
        if(item.href=="appointments.html"){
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

function getStoredAppointments(){
    try{
        let saved=localStorage.getItem(APPOINTMENTS_STORAGE_KEY)
        if(saved){
            return JSON.parse(saved)
        }
        return null
    }catch(error){
        return null
    }
}

function getPatientById(patientId){
    return allPatients.find(function(patient){
        return patient.id==patientId
    })
}

function getAppointmentDateTime(appointment){
    return new Date(appointment.date+"T"+appointment.time)
}

function getSummaryIcon(type){
    if(type=="all"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="4" y="5" width="16" height="15" rx="2"></rect>
            <path d="M8 3v4"></path>
            <path d="M16 3v4"></path>
            <path d="M4 10h16"></path>
        </svg>`
    }
    if(type=="today"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="9"></circle>
            <path d="M12 7v5l3 2"></path>
        </svg>`
    }
    if(type=="urgent"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 4 21 20H3L12 4Z"></path>
            <path d="M12 9v5"></path>
            <path d="M12 17h.01"></path>
        </svg>`
    }
    return `
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
        <circle cx="12" cy="12" r="9"></circle>
        <path d="m8 12 2.5 2.5L16 9"></path>
    </svg>`
}

function createSummaryCard(title,value,description,classes,icon){
    return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
        <div class="flex items-center justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-slate-500 dark:text-slate-400">${title}</p>
                <h3 class="mt-2 text-3xl font-black text-slate-950 dark:text-white">${value}</h3>
                <p class="mt-1 text-xs text-slate-400">${description}</p>
            </div>
            <div class="flex h-12 w-12 items-center justify-center rounded-xl ${classes}">${icon}</div>
        </div>
    </article>`
}

function renderSummary(){
    let todayAppointments=allAppointments.filter(function(appointment){
        return appointment.date==TODAY
    })
    let urgentAppointments=allAppointments.filter(function(appointment){
        return appointment.status=="Urgent"
    })
    let completedAppointments=allAppointments.filter(function(appointment){
        return appointment.status=="Completed"
    })
    appointmentsSummary.innerHTML=`
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        ${createSummaryCard("إجمالي المواعيد",allAppointments.length,"جميع المواعيد المسجلة","bg-rose-500/10 text-rose-600 dark:text-rose-400",getSummaryIcon("all"))}
        ${createSummaryCard("مواعيد اليوم",todayAppointments.length,"المواعيد المسجلة اليوم","bg-sky-500/10 text-sky-600 dark:text-sky-400",getSummaryIcon("today"))}
        ${createSummaryCard("مواعيد عاجلة",urgentAppointments.length,"تحتاج إلى اهتمام","bg-rose-500/10 text-rose-500",getSummaryIcon("urgent"))}
        ${createSummaryCard("مواعيد مكتملة",completedAppointments.length,"تم إنهاؤها","bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",getSummaryIcon("completed"))}
    </div>`
}

function createActionButton(appointment){
    return `
    <a href="patient-details.html?id=${appointment.patientId}" class="inline-flex rounded-lg bg-rose-600 px-4 py-2 text-xs font-black text-white transition hover:bg-rose-700">
        عرض المريض
    </a>`
}

function createDesktopTable(appointments){
    let rows=""
    for(let i=0;i<appointments.length;i++){
        let appointment=appointments[i]
        let patient=getPatientById(appointment.patientId)
        rows+=`
        <tr class="border-b border-slate-100 last:border-0 dark:border-white/5">
            <td class="px-5 py-4">
                <p class="font-black text-slate-950 dark:text-white">${patient?getPatientArabicName(patient.name):"مريض"}</p>
                ${patient?`<p class="mt-1 text-xs text-slate-400" dir="ltr">${patient.phone}</p>`:""}
            </td>
            <td class="px-5 py-4 font-bold">${appointment.date}</td>
            <td class="px-5 py-4 font-bold">${appointment.time}</td>
            <td class="px-5 py-4 text-slate-500 dark:text-slate-400">${getReasonLabel(appointment.reason)}</td>
            <td class="px-5 py-4">
                <span class="inline-flex rounded-lg border px-3 py-1 text-xs font-black ${getStatusClasses(appointment.status)}">${getStatusLabel(appointment.status)}</span>
            </td>
            <td class="px-5 py-4">${createActionButton(appointment)}</td>
        </tr>`
    }
    return `
    <div class="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#071426] md:block">
        <div class="overflow-x-auto">
            <table class="w-full min-w-[1000px] text-right text-sm">
                <thead class="border-b border-slate-200 bg-slate-50 text-xs text-slate-500 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-400">
                    <tr>
                        <th class="px-5 py-4">المريض</th>
                        <th class="px-5 py-4">التاريخ</th>
                        <th class="px-5 py-4">الوقت</th>
                        <th class="px-5 py-4">سبب الموعد</th>
                        <th class="px-5 py-4">الحالة</th>
                        <th class="px-5 py-4">الإجراء</th>
                    </tr>
                </thead>
                <tbody class="text-slate-600 dark:text-slate-300">${rows}</tbody>
            </table>
        </div>
    </div>`
}

function createMobileCards(appointments){
    let cards=""
    for(let i=0;i<appointments.length;i++){
        let appointment=appointments[i]
        let patient=getPatientById(appointment.patientId)
        cards+=`
        <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="flex items-start justify-between gap-4">
                <div>
                    <h2 class="font-black text-slate-950 dark:text-white">${patient?getPatientArabicName(patient.name):"مريض"}</h2>
                    ${patient?`<p class="mt-1 text-xs text-slate-400" dir="ltr">${patient.phone}</p>`:""}
                </div>
                <span class="rounded-lg border px-3 py-1 text-xs font-black ${getStatusClasses(appointment.status)}">${getStatusLabel(appointment.status)}</span>
            </div>
            <div class="mt-5 grid grid-cols-2 gap-3">
                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">التاريخ</p>
                    <p class="mt-1 text-sm font-black">${appointment.date}</p>
                </div>
                <div class="rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                    <p class="text-xs text-slate-400">الوقت</p>
                    <p class="mt-1 text-sm font-black">${appointment.time}</p>
                </div>
            </div>
            <div class="mt-3 rounded-xl bg-slate-50 p-3 dark:bg-white/[0.03]">
                <p class="text-xs text-slate-400">سبب الموعد</p>
                <p class="mt-1 text-sm font-bold">${getReasonLabel(appointment.reason)}</p>
            </div>
            <div class="mt-4">${createActionButton(appointment)}</div>
        </article>`
    }
    return `<div class="grid grid-cols-1 gap-4 md:hidden">${cards}</div>`
}

function renderAppointments(appointments){
    resultsCount.textContent=appointments.length
    if(appointments.length==0){
        appointmentsContent.innerHTML=`
        <div class="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
                <svg viewBox="0 0 24 24" class="h-8 w-8" fill="none" stroke="currentColor" stroke-width="1.8">
                    <rect x="4" y="5" width="16" height="15" rx="2"></rect>
                    <path d="M8 3v4"></path>
                    <path d="M16 3v4"></path>
                    <path d="M4 10h16"></path>
                </svg>
            </div>
            <h2 class="mt-5 text-xl font-black">لا توجد مواعيد</h2>
            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">لم يتم العثور على مواعيد مطابقة للبحث أو الفلاتر الحالية.</p>
            <button id="emptyResetBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700">عرض جميع المواعيد</button>
        </div>`
        let emptyResetBtn=document.getElementById("emptyResetBtn")
        emptyResetBtn.addEventListener("click",resetFilters)
        return
    }
    appointmentsContent.innerHTML=createDesktopTable(appointments)+createMobileCards(appointments)
}

function applyFilters(){
    let searchValue=normalizeSearchText(searchInput.value)
    let selectedStatus=statusFilter.value
    let selectedDate=dateFilter.value
    let todayDate=new Date(TODAY+"T00:00:00")
    let filtered=allAppointments.filter(function(appointment){
        let patient=getPatientById(appointment.patientId)
        if(!patient){
            return false
        }
        let englishName=normalizeSearchText(patient.name)
        let arabicName=normalizeSearchText(getPatientArabicName(patient.name))
        let phone=normalizeSearchText(patient.phone)
        let matchesSearch=searchValue==""||englishName.includes(searchValue)||arabicName.includes(searchValue)||phone.includes(searchValue)
        let matchesStatus=selectedStatus=="all"||appointment.status==selectedStatus
        let appointmentDay=new Date(appointment.date+"T00:00:00")
        let matchesDate=true
        if(selectedDate=="today"){
            matchesDate=appointment.date==TODAY
        }else if(selectedDate=="upcoming"){
            matchesDate=appointmentDay>todayDate
        }else if(selectedDate=="past"){
            matchesDate=appointmentDay<todayDate
        }
        return matchesSearch&&matchesStatus&&matchesDate
    })
    filtered.sort(function(a,b){
        return getAppointmentDateTime(a)-getAppointmentDateTime(b)
    })
    renderAppointments(filtered)
}

function resetFilters(){
    searchInput.value=""
    statusFilter.value="all"
    dateFilter.value="all"
    let appointments=[...allAppointments]
    appointments.sort(function(a,b){
        return getAppointmentDateTime(a)-getAppointmentDateTime(b)
    })
    renderAppointments(appointments)
}

function setupNotifications(){
    let todayAppointments=allAppointments.filter(function(appointment){
        return appointment.date==TODAY&&appointment.status!="Completed"
    })
    if(todayAppointments.length>0){
        notificationBadge.textContent=todayAppointments.length
        notificationBadge.classList.remove("hidden")
        notificationBadge.classList.add("flex")
    }else{
        notificationBadge.classList.add("hidden")
        notificationBadge.classList.remove("flex")
    }
    notificationBtn.addEventListener("click",function(){
        showToast("يوجد "+todayAppointments.length+" مواعيد غير مكتملة اليوم.")
    })
}

function applyPatientFromURL(){
    let params=new URLSearchParams(window.location.search)
    let patientId=params.get("patientId")
    if(!patientId){
        return
    }
    let patient=getPatientById(patientId)
    if(!patient){
        return
    }
    searchInput.value=getPatientArabicName(patient.name)
    applyFilters()
}

function renderErrorState(){
    resultsCount.textContent="0"
    appointmentsContent.innerHTML=`
    <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-12 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-black text-rose-500">!</div>
        <h2 class="mt-5 text-xl font-black">تعذر تحميل المواعيد</h2>
        <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">تأكد من تشغيل المشروع باستخدام Live Server ومن صحة appointments.json.</p>
        <button id="retryBtn" type="button" class="mt-5 rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white hover:bg-rose-700">إعادة المحاولة</button>
    </div>`
    let retryBtn=document.getElementById("retryBtn")
    retryBtn.addEventListener("click",function(){
        window.location.reload()
    })
}

async function loadAppointmentsPage(){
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
        let storedAppointments=getStoredAppointments()
        if(Array.isArray(storedAppointments)){
            allAppointments=storedAppointments
        }else{
            allAppointments=appointments
        }
        renderCurrentUser(doctor)
        renderNavigation()
        appointmentsDescription.textContent="عرض جدول مواعيد المرضى وحالات المواعيد القادمة والعاجلة."
        renderSummary()
        setupNotifications()
        resetFilters()
        applyPatientFromURL()
    }catch(error){
        console.log(error)
        renderErrorState()
    }
}

searchInput.addEventListener("input",applyFilters)
statusFilter.addEventListener("change",applyFilters)
dateFilter.addEventListener("change",applyFilters)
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
    if(event.key=="Escape"){
        closeSidebar()
    }
})
loadAppointmentsPage()