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
let patientDetailsContent=document.getElementById("patientDetailsContent")
let toast=document.getElementById("toast")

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

function getDiagnosisLabel(diagnosis){
    let diagnoses={
        "Hypertension":"ارتفاع ضغط الدم",
        "Arrhythmia":"اضطراب نظم القلب",
        "Coronary Artery Disease":"مرض الشريان التاجي",
        "Heart Failure":"فشل القلب"
    }

    return diagnoses[diagnosis]||diagnosis
}

function getAppointmentStatusLabel(status){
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

function getAppointmentReasonLabel(reason){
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

function getConditionClasses(condition){
    if(condition=="Critical"){
        return "border-rose-300 bg-rose-50 text-rose-600 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-400"
    }

    if(condition=="Needs Follow-up"){
        return "border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400"
    }

    return "border-emerald-300 bg-emerald-50 text-emerald-600 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
}

function getAppointmentStatusClasses(status){
    if(status=="Urgent"){
        return "bg-rose-500/10 text-rose-600 dark:text-rose-400"
    }

    if(status=="Completed"){
        return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
    }

    return "bg-sky-500/10 text-sky-600 dark:text-sky-400"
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

    if(name=="details"){
        return `
        <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="8" r="3"></circle>
            <path d="M5 21v-2a7 7 0 0 1 14 0v2"></path>
            <path d="M18 4h3"></path>
            <path d="M19.5 2.5v3"></path>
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
        {label:"تفاصيل المريض",href:"#",icon:"details",current:true},
        {label:"العلامات الحيوية",href:"vitals.html",icon:"vitals"},
        {label:"المواعيد",href:"appointments.html",icon:"appointments"},
        {label:"التقارير",href:"reports.html",icon:"reports"}
    ]

    let html=""

    for(let i=0;i<navigation.length;i++){
        let item=navigation[i]

        if(item.current){
            html+=`
            <div class="flex w-full items-center gap-3 rounded-xl bg-rose-50 px-4 py-3 text-sm font-bold text-rose-700 dark:bg-rose-500/10 dark:text-rose-300">
                <span class="flex h-8 w-8 items-center justify-center">
                    ${getNavIcon(item.icon)}
                </span>
                <span>${item.label}</span>
            </div>`
        }else{
            html+=`
            <a href="${item.href}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white">
                <span class="flex h-8 w-8 items-center justify-center">
                    ${getNavIcon(item.icon)}
                </span>
                <span>${item.label}</span>
            </a>`
        }
    }

    sidebarNav.innerHTML=html
}

function renderCurrentUser(user){
    headerUserName.textContent=getUserArabicName(user.name)
    headerUserRole.textContent="طبيب"
    headerAvatar.textContent=getInitials(user.name)
}

function getPatientAvatar(name){
    let arabicName=getPatientArabicName(name)
    let words=arabicName.split(" ")

    if(words.length>1){
        return words[0][0]+words[1][0]
    }

    return words[0][0]
}

function createMedicalInfoCard(title,value,description,icon,color){
    return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
        <div class="flex items-start justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-slate-500 dark:text-slate-400">${title}</p>
                <p class="mt-2 text-2xl font-black text-slate-950 dark:text-white">${value}</p>
                <p class="mt-1 text-xs text-slate-400">${description}</p>
            </div>
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}">
                ${icon}
            </div>
        </div>
    </article>`
}

function getMedicalIcon(type){
    if(type=="heart"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"></path>
        </svg>`
    }

    if(type=="pressure"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="12" cy="12" r="8"></circle>
            <path d="M12 12 16 8"></path>
            <path d="M8 18h8"></path>
        </svg>`
    }

    return `
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M12 3C9 7 6 10 6 14a6 6 0 0 0 12 0c0-4-3-7-6-11Z"></path>
        <path d="M9 14a3 3 0 0 0 3 3"></path>
    </svg>`
}

function createPatientAppointments(appointments){
    if(appointments.length==0){
        return `
        <div class="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            لا توجد مواعيد مسجلة لهذا المريض.
        </div>`
    }

    let html=""

    for(let i=0;i<appointments.length;i++){
        let appointment=appointments[i]

        html+=`
        <div class="flex flex-col gap-4 border-b border-slate-100 py-4 last:border-0 dark:border-white/5 sm:flex-row sm:items-center sm:justify-between">
            <div>
                <div class="flex flex-wrap items-center gap-2">
                    <p class="font-black text-slate-950 dark:text-white">${appointment.date}</p>
                    <span class="text-sm text-slate-400">${appointment.time}</span>
                </div>

                <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    ${getAppointmentReasonLabel(appointment.reason)}
                </p>
            </div>

            <span class="w-fit rounded-full px-3 py-1 text-xs font-black ${getAppointmentStatusClasses(appointment.status)}">
                ${getAppointmentStatusLabel(appointment.status)}
            </span>
        </div>`
    }

    return html
}

function setupNotification(patient){
    if(patient.condition=="Critical"){
        notificationBadge.textContent="1"
        notificationBadge.classList.remove("hidden")
        notificationBadge.classList.add("flex")

        notificationBtn.addEventListener("click",function(){
            showToast(getPatientArabicName(patient.name)+" مصنف كحالة حرجة.")
        })

        return
    }

    if(patient.condition=="Needs Follow-up"){
        notificationBadge.textContent="1"
        notificationBadge.classList.remove("hidden")
        notificationBadge.classList.add("flex")

        notificationBtn.addEventListener("click",function(){
            showToast(getPatientArabicName(patient.name)+" يحتاج إلى متابعة.")
        })

        return
    }

    notificationBadge.classList.add("hidden")
    notificationBadge.classList.remove("flex")

    notificationBtn.addEventListener("click",function(){
        showToast("حالة المريض مستقرة حاليًا.")
    })
}

function renderPatientDetails(patient,patientAppointments){
    patientDetailsContent.innerHTML=`
    <div class="space-y-6">
        <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="h-1.5 bg-gradient-to-l from-rose-800 via-rose-500 to-pink-400"></div>

            <div class="p-5 sm:p-7">
                <div class="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                    <div class="flex items-center gap-4">
                        <div class="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-black text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
                            ${getPatientAvatar(patient.name)}
                        </div>

                        <div>
                            <p class="mb-1 text-xs font-black text-rose-600 dark:text-rose-400">
                                رقم المريض #${patient.id}
                            </p>

                            <h1 class="text-2xl font-black text-slate-950 dark:text-white sm:text-3xl">
                                ${getPatientArabicName(patient.name)}
                            </h1>

                            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">
                                ${patient.age} سنة · ${getGenderLabel(patient.gender)} · ${patient.bloodType}
                            </p>
                        </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-3">
                        <span class="inline-flex rounded-xl border px-4 py-2 text-sm font-black ${getConditionClasses(patient.condition)}">
                            ${getConditionLabel(patient.condition)}
                        </span>

                        <a href="vitals.html?patientId=${patient.id}" class="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 text-sm font-black text-white shadow-lg shadow-rose-500/15 transition hover:bg-rose-700">
                            <svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8">
                                <path d="M3 12h4l2-7 4 14 2-7h6"></path>
                            </svg>
                            العلامات الحيوية
                        </a>
                    </div>
                </div>
            </div>
        </section>

        <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
            <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
                <p class="text-xs font-black text-rose-600 dark:text-rose-400">بيانات المريض</p>
                <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">المعلومات الشخصية</h2>

                <div class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div class="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">العمر</p>
                        <p class="mt-1 font-black text-slate-800 dark:text-white">${patient.age} سنة</p>
                    </div>

                    <div class="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">الجنس</p>
                        <p class="mt-1 font-black text-slate-800 dark:text-white">${getGenderLabel(patient.gender)}</p>
                    </div>

                    <div class="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">رقم الهاتف</p>
                        <p class="mt-1 font-black text-slate-800 dark:text-white" dir="ltr">${patient.phone}</p>
                    </div>

                    <div class="rounded-xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">فصيلة الدم</p>
                        <p class="mt-1 font-black text-slate-800 dark:text-white">${patient.bloodType}</p>
                    </div>
                </div>
            </section>

            <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
                <p class="text-xs font-black text-rose-600 dark:text-rose-400">السجل الطبي</p>
                <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">الحالة الطبية</h2>

                <div class="mt-5 space-y-4">
                    <div class="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">التشخيص</p>
                        <p class="mt-2 font-black text-slate-950 dark:text-white">
                            ${getDiagnosisLabel(patient.diagnosis)}
                        </p>
                    </div>

                    <div class="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-white/5 dark:bg-white/[0.03]">
                        <p class="text-xs text-slate-400">الحالة الحالية</p>

                        <div class="mt-2">
                            <span class="inline-flex rounded-lg border px-3 py-1 text-xs font-black ${getConditionClasses(patient.condition)}">
                                ${getConditionLabel(patient.condition)}
                            </span>
                        </div>
                    </div>
                </div>
            </section>
        </div>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
            ${createMedicalInfoCard(
                "معدل ضربات القلب",
                patient.heartRate+" bpm",
                "آخر قراءة مسجلة",
                getMedicalIcon("heart"),
                "bg-rose-500/10 text-rose-600 dark:text-rose-400"
            )}

            ${createMedicalInfoCard(
                "ضغط الدم",
                patient.bloodPressure,
                "آخر قراءة مسجلة",
                getMedicalIcon("pressure"),
                "bg-violet-500/10 text-violet-600 dark:text-violet-400"
            )}

            ${createMedicalInfoCard(
                "تشبع الأكسجين",
                patient.oxygenLevel+"%",
                "آخر قراءة مسجلة",
                getMedicalIcon("oxygen"),
                "bg-sky-500/10 text-sky-600 dark:text-sky-400"
            )}
        </div>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <p class="text-xs font-black text-rose-600 dark:text-rose-400">المواعيد</p>
                    <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">مواعيد المريض</h2>
                </div>

                <a href="appointments.html?patientId=${patient.id}" class="text-sm font-black text-rose-600 transition hover:text-rose-700 dark:text-rose-400">
                    عرض صفحة المواعيد ←
                </a>
            </div>

            <div class="mt-4">
                ${createPatientAppointments(patientAppointments)}
            </div>
        </section>
    </div>`
}

function renderErrorState(title,message){
    patientDetailsContent.innerHTML=`
    <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-12 text-center">
        <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-2xl font-black text-rose-500">
            !
        </div>

        <h2 class="mt-5 text-xl font-black text-slate-950 dark:text-white">
            ${title}
        </h2>

        <p class="mx-auto mt-2 max-w-xl text-sm leading-7 text-slate-500 dark:text-slate-400">
            ${message}
        </p>

        <a href="patients.html" class="mt-5 inline-flex rounded-xl bg-rose-600 px-5 py-3 text-sm font-black text-white transition hover:bg-rose-700">
            العودة إلى قائمة المرضى
        </a>
    </div>`
}

async function loadPatientDetails(){
    try{
        let role=getCurrentRole()

        if(role!="doctor"){
            window.location.href="index.html"
            return
        }

        let params=new URLSearchParams(window.location.search)
        let patientId=params.get("id")

        if(!patientId){
            renderErrorState(
                "لم يتم تحديد المريض",
                "ادخل إلى صفحة المرضى واضغط على زر عرض التفاصيل للمريض المطلوب."
            )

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

        let patient=patients.find(function(patient){
            return patient.id==patientId
        })

        if(!patient){
            renderErrorState(
                "المريض غير موجود",
                "لم يتم العثور على مريض يحمل رقم التعريف الموجود في الرابط."
            )

            return
        }

        let patientAppointments=appointments.filter(function(appointment){
            return appointment.patientId==patient.id
        })

        patientAppointments.sort(function(a,b){
            let first=a.date+" "+a.time
            let second=b.date+" "+b.time

            return second.localeCompare(first)
        })

        renderCurrentUser(doctor)
        renderNavigation()
        setupNotification(patient)
        renderPatientDetails(patient,patientAppointments)
    }

    catch(error){
        console.log(error)

        renderErrorState(
            "تعذر تحميل بيانات المريض",
            "تأكد من تشغيل المشروع باستخدام Live Server ومن صحة JSON Files."
        )
    }
}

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

loadPatientDetails()