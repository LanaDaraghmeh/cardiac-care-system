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
let headerPageTitle=document.getElementById("headerPageTitle")
let dashboardTitle=document.getElementById("dashboardTitle")


let dashboardDescription=document.getElementById("dashboardDescription")
let dashboardSectionLabel=document.getElementById("dashboardSectionLabel")
let currentDate=document.getElementById("currentDate")

let dashboardContent=document.getElementById("dashboardContent")
let notificationBtn=document.getElementById("notificationBtn")
let notificationBadge=document.getElementById("notificationBadge")
let toast=document.getElementById("toast")

let CARE_CASES_KEY="cardiac_care_cases"
let DEMO_DATE="2026-08-15"

function showToast(message){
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
    let names={
        "Dr. Adam Naser":"د. آدم ناصر"
    }

    return names[name]||name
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

function getConditionLabel(condition){
    let conditions={
        "Stable":"مستقر",
        "Needs Follow-up":"يحتاج متابعة",
        "Critical":"حالة حرجة"
    }

    return conditions[condition]||condition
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
    let statuses={
        "Scheduled":"مجدول",
        "Urgent":"عاجل",
        "Completed":"مكتمل"
    }

    return statuses[status]||status
}

function getGenderLabel(gender){
    if(gender=="Male"){
        return "ذكر"
    }

    return "أنثى"
}

function getConditionClasses(condition){
    if(condition=="Critical"){
        return "border-rose-500/30 bg-rose-500/10 text-rose-500"
    }

    if(condition=="Needs Follow-up"){
        return "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
    }

    return "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
}

function getAppointmentStatusClasses(status){
    if(status=="Urgent"){
        return "bg-rose-500/10 text-rose-500"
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

function displayDate(){
    let date=new Date()

    currentDate.textContent=date.toLocaleDateString("ar",{
        weekday:"long",
        day:"numeric",
        month:"long",
        year:"numeric"
    })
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
        let active=""

        if(item.href=="dashboard.html"){
            active="bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300"
        }else{
            active="text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-300 dark:hover:bg-white/[0.05] dark:hover:text-white"
        }

        html+=`
        <a href="${item.href}" class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${active}">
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

function createSummaryCard(title,value,description,icon,color){
    return `
    <article class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-white/10 dark:bg-[#071426]">
        <div class="flex items-center justify-between gap-4">
            <div>
                <p class="text-sm font-bold text-slate-500 dark:text-slate-400">${title}</p>
                <h3 class="mt-2 text-3xl font-black text-slate-950 dark:text-white">${value}</h3>
                <p class="mt-1 text-xs text-slate-400">${description}</p>
            </div>
            <div class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${color}">
                ${icon}
            </div>
        </div>
    </article>`
}

function getSummaryIcon(type){
    if(type=="patients"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <circle cx="9" cy="8" r="3"></circle>
            <path d="M3 20v-2a6 6 0 0 1 12 0v2"></path>
            <path d="M16 7a3 3 0 0 1 0 6"></path>
        </svg>`
    }

    if(type=="stable"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 3 19 6v5c0 5-3 8-7 10-4-2-7-5-7-10V6l7-3Z"></path>
            <path d="m9 12 2 2 4-4"></path>
        </svg>`
    }

    if(type=="critical"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M12 4 21 20H3L12 4Z"></path>
            <path d="M12 9v5"></path>
            <path d="M12 17h.01"></path>
        </svg>`
    }

    if(type=="follow"){
        return `
        <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
            <rect x="5" y="4" width="14" height="16" rx="2"></rect>
            <path d="M9 2v4"></path>
            <path d="M15 2v4"></path>
            <path d="M8 11h8"></path>
            <path d="M8 15h5"></path>
        </svg>`
    }

    return `
    <svg viewBox="0 0 24 24" class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="4" y="5" width="16" height="15" rx="2"></rect>
        <path d="M8 3v4"></path>
        <path d="M16 3v4"></path>
        <path d="M4 10h16"></path>
        <circle cx="12" cy="15" r="2.5"></circle>
    </svg>`
}

function getCareCases(){
    let saved=localStorage.getItem(CARE_CASES_KEY)

    if(saved){
        return JSON.parse(saved)
    }

    return []
}

function saveCareCases(cases){
    localStorage.setItem(CARE_CASES_KEY,JSON.stringify(cases))
}

function getCareTypeLabel(type){
    if(type=="urgent"){
        return "عاجلة"
    }

    if(type=="observation"){
        return "مراقبة"
    }

    return "متابعة"
}

function getCareTypeClasses(type){
    if(type=="urgent"){
        return "bg-rose-500/10 text-rose-500"
    }

    if(type=="observation"){
        return "bg-sky-500/10 text-sky-600 dark:text-sky-400"
    }

    return "bg-amber-500/10 text-amber-600 dark:text-amber-400"
}

function renderCareCasesList(patients){
    let list=document.getElementById("careCasesList")

    if(!list){
        return
    }

    let cases=getCareCases()

    if(cases.length==0){
        list.innerHTML=`
        <div class="rounded-xl border border-dashed border-slate-200 px-4 py-5 text-center text-sm text-slate-500 dark:border-white/10 dark:text-slate-400">
            لا توجد حالات مضافة بعد.
        </div>`

        return
    }

    let html=""

    for(let i=cases.length-1;i>=0&&i>=cases.length-5;i--){
        let careCase=cases[i]
        let patient=patients.find(function(p){
            return p.id==careCase.patientId
        })

        let patientName="مريض"

        if(patient){
            patientName=getPatientArabicName(patient.name)
        }

        html+=`
        <div class="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/10 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
            <div>
                <p class="font-black text-slate-950 dark:text-white">${patientName}</p>
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${careCase.note||"بدون ملاحظة إضافية"}</p>
            </div>
            <div class="flex items-center gap-2">
                <span class="rounded-full px-3 py-1 text-xs font-bold ${getCareTypeClasses(careCase.type)}">
                    ${getCareTypeLabel(careCase.type)}
                </span>
                <button type="button" data-delete="${careCase.id}" class="rounded-lg px-3 py-1 text-xs font-bold text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-500">
                    حذف
                </button>
            </div>
        </div>`
    }

    list.innerHTML=html

    let buttons=list.querySelectorAll("[data-delete]")

    for(let i=0;i<buttons.length;i++){
        buttons[i].addEventListener("click",function(){
            let id=this.dataset.delete
            let oldCases=getCareCases()
            let newCases=[]

            for(let x=0;x<oldCases.length;x++){
                if(oldCases[x].id!=id){
                    newCases.push(oldCases[x])
                }
            }

            saveCareCases(newCases)
            renderCareCasesList(patients)
            showToast("تم حذف حالة الرعاية.")
        })
    }
}

function setupCareCaseForm(patients){
    let form=document.getElementById("careCaseForm")

    if(!form){
        return
    }

    let patientInput=document.getElementById("carePatient")
    let dropdownButton=document.getElementById("patientDropdownButton")
    let dropdownMenu=document.getElementById("patientDropdownMenu")
    let selectedPatientText=document.getElementById("selectedPatientText")
    let careType=document.getElementById("careType")
    let careNote=document.getElementById("careNote")

    let patientHTML=""

    for(let i=0;i<patients.length;i++){
        patientHTML+=`
        <button type="button" data-patient-id="${patients[i].id}" data-patient-name="${patients[i].name}" class="patient-option flex w-full items-center justify-between rounded-lg px-4 py-3 text-right text-sm font-bold text-slate-700 transition hover:bg-rose-50 hover:text-rose-700 dark:text-slate-200 dark:hover:bg-rose-500/10 dark:hover:text-rose-300">
            <span>${getPatientArabicName(patients[i].name)}</span>
            <span class="text-xs font-normal text-slate-400">#${patients[i].id}</span>
        </button>`
    }

    dropdownMenu.innerHTML=patientHTML

    dropdownButton.addEventListener("click",function(){
        dropdownMenu.classList.toggle("hidden")
    })

    let patientOptions=dropdownMenu.querySelectorAll(".patient-option")

    for(let i=0;i<patientOptions.length;i++){
        patientOptions[i].addEventListener("click",function(){
            patientInput.value=this.dataset.patientId
            selectedPatientText.textContent=getPatientArabicName(this.dataset.patientName)
            dropdownMenu.classList.add("hidden")
        })
    }

    document.addEventListener("click",function(event){
        if(!dropdownButton.contains(event.target)&&!dropdownMenu.contains(event.target)){
            dropdownMenu.classList.add("hidden")
        }
    })

    renderCareCasesList(patients)

    form.addEventListener("submit",function(event){
        event.preventDefault()

        let patientId=patientInput.value
        let type=careType.value
        let note=careNote.value.trim()

        if(patientId==""){
            showToast("يرجى اختيار المريض.")
            return
        }

        if(type==""){
            showToast("يرجى اختيار نوع الحالة.")
            return
        }

        let cases=getCareCases()

        let newCase={
            id:String(Date.now()),
            patientId:patientId,
            type:type,
            note:note,
            createdAt:new Date().toISOString()
        }

        cases.push(newCase)
        saveCareCases(cases)

        form.reset()
        patientInput.value=""
        selectedPatientText.textContent="اختر المريض"
        dropdownMenu.classList.add("hidden")

        renderCareCasesList(patients)
        showToast("تم تسجيل حالة الرعاية بنجاح.")
    })
}

function updateNotifications(count,message){
    if(count>0){
        notificationBadge.textContent=count
        notificationBadge.classList.remove("hidden")
        notificationBadge.classList.add("flex")
    }else{
        notificationBadge.classList.add("hidden")
        notificationBadge.classList.remove("flex")
    }

    notificationBtn.addEventListener("click",function(){
        showToast(message)
    })
}

function renderDoctorDashboard(patients,appointments){
    let stablePatients=patients.filter(function(patient){
        return patient.condition=="Stable"
    })

    let followUpPatients=patients.filter(function(patient){
        return patient.condition=="Needs Follow-up"
    })

    let criticalPatients=patients.filter(function(patient){
        return patient.condition=="Critical"
    })

    let activeAppointments=appointments.filter(function(appointment){
        return appointment.status!="Completed"
    })

    let upcomingAppointments=activeAppointments.slice(0,5)

    let todayAppointments=appointments.filter(function(appointment){
        return appointment.date==DEMO_DATE&&appointment.status!="Completed"
    })

    headerPageTitle.textContent="بوابة متابعة مرضى القلب"
    dashboardSectionLabel.textContent="مستشفى القلب التخصصي"
    dashboardTitle.textContent="لوحة تحكم الطبيب"
    dashboardDescription.textContent="ملخص سريري يوضح أعداد المرضى حسب الحالة، الحالات الحرجة، حالات المتابعة، المواعيد والقراءات الحيوية."

    let notificationCount=criticalPatients.length+followUpPatients.length

    updateNotifications(notificationCount,"لديك "+notificationCount+" حالات تحتاج إلى الانتباه أو المتابعة")

    let criticalHTML=""

    if(criticalPatients.length==0){
        criticalHTML=`<p class="text-sm text-slate-500 dark:text-slate-400">لا توجد حالات حرجة.</p>`
    }else{
        for(let i=0;i<criticalPatients.length;i++){
            let patient=criticalPatients[i]

            criticalHTML+=`
            <div class="flex items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.04] p-4">
                <div>
                    <p class="font-black text-slate-950 dark:text-white">${getPatientArabicName(patient.name)}</p>
                    <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${getDiagnosisLabel(patient.diagnosis)}</p>
                </div>
                <span class="rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-500">حالة حرجة</span>
            </div>`
        }
    }

    let patientsPreview=""

    for(let i=0;i<patients.length&&i<5;i++){
        let patient=patients[i]

        patientsPreview+=`
        <div class="flex items-center justify-between gap-3 border-b border-slate-100 py-3 last:border-0 dark:border-white/5">
            <div>
                <p class="font-black text-slate-950 dark:text-white">${getPatientArabicName(patient.name)}</p>
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${patient.age} سنة · ${getGenderLabel(patient.gender)}</p>
            </div>
            <span class="rounded-full border px-3 py-1 text-xs font-bold ${getConditionClasses(patient.condition)}">
                ${getConditionLabel(patient.condition)}
            </span>
        </div>`
    }

    let appointmentRows=""

    for(let i=0;i<upcomingAppointments.length;i++){
        let appointment=upcomingAppointments[i]

        let patient=patients.find(function(p){
            return p.id==appointment.patientId
        })

        let name="مريض"

        if(patient){
            name=getPatientArabicName(patient.name)
        }

        appointmentRows+=`
        <div class="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0 dark:border-white/5">
            <div>
                <p class="font-black text-slate-950 dark:text-white">${name}</p>
                <p class="mt-1 text-xs text-slate-500 dark:text-slate-400">${appointment.date} · ${appointment.time}</p>
            </div>
            <span class="rounded-full px-3 py-1 text-xs font-bold ${getAppointmentStatusClasses(appointment.status)}">
                ${getAppointmentStatusLabel(appointment.status)}
            </span>
        </div>`
    }

    if(appointmentRows==""){
        appointmentRows=`<p class="text-sm text-slate-500 dark:text-slate-400">لا توجد مواعيد قادمة.</p>`
    }

    let vitalRows=""

    for(let i=0;i<patients.length&&i<5;i++){
        let patient=patients[i]

        vitalRows+=`
        <tr class="border-b border-slate-100 last:border-0 dark:border-white/5">
            <td class="px-4 py-4 font-bold">${getPatientArabicName(patient.name)}</td>
            <td class="px-4 py-4">${patient.heartRate} <span class="text-xs text-slate-400">bpm</span></td>
            <td class="px-4 py-4">${patient.bloodPressure}</td>
            <td class="px-4 py-4">${patient.oxygenLevel}%</td>
            <td class="px-4 py-4">
                <span class="inline-flex rounded-full border px-3 py-1 text-xs font-bold ${getConditionClasses(patient.condition)}">
                    ${getConditionLabel(patient.condition)}
                </span>
            </td>
        </tr>`
    }

    dashboardContent.innerHTML=`
    <section class="relative overflow-visible rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
        <div class="mb-5">
            <h2 class="text-xl font-black text-slate-950 dark:text-white">تسجيل حالة رعاية</h2>
            <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">عند حفظ الحالة سيتم تسجيلها كتجربة داخل المتصفح لسهولة المتابعة.</p>
        </div>
        <form id="careCaseForm" class="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.2fr_0.8fr_1fr_auto]">
            <div class="relative">
                <label class="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-300">المريض</label>
                <button id="patientDropdownButton" type="button" class="flex h-12 w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition hover:border-rose-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 dark:border-white/10 dark:bg-[#0b1b2f] dark:text-white">
                    <span id="selectedPatientText">اختر المريض</span>
                    <svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m6 9 6 6 6-6"></path>
                    </svg>
                </button>
                <input id="carePatient" type="hidden" value="">
                <div id="patientDropdownMenu" class="patient-dropdown-scroll absolute right-0 top-full z-[100] mt-2 hidden max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-2xl dark:border-white/10 dark:bg-[#0b1b2f]"></div>
            </div>
            <div>
                <label for="careType" class="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-300">نوع الحالة</label>
                <select id="careType" class="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 dark:border-white/10 dark:bg-[#0b1b2f] dark:text-white">
                    <option value="">اختر الحالة</option>
                    <option value="followUp">متابعة</option>
                    <option value="urgent">عاجلة</option>
                    <option value="observation">مراقبة</option>
                </select>
            </div>
            <div>
                <label for="careNote" class="mb-2 block text-sm font-bold text-slate-600 dark:text-slate-300">ملاحظة مختصرة</label>
                <input id="careNote" type="text" maxlength="120" placeholder="مثال: يحتاج مراجعة اليوم" class="h-12 w-full rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-rose-500 focus:ring-4 focus:ring-rose-500/10 dark:border-white/10 dark:bg-[#0b1b2f] dark:text-white">
            </div>
            <div class="flex items-end md:col-span-2 xl:col-span-1">
                <button type="submit" class="flex h-12 w-full min-w-[125px] items-center justify-center gap-2 rounded-xl bg-rose-600 px-6 text-sm font-black text-white shadow-lg shadow-rose-500/25 transition hover:bg-rose-700 active:scale-[0.98] xl:w-auto">
                    <span>إرسال</span>
                    <svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8">
                        <path d="m22 2-7 20-4-9-9-4 20-7Z"></path>
                        <path d="M22 2 11 13"></path>
                    </svg>
                </button>
            </div>
        </form>
        <div id="careCasesList" class="mt-5 space-y-3"></div>
    </section>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        ${createSummaryCard("إجمالي المرضى",patients.length,"جميع المرضى المسجلين",getSummaryIcon("patients"),"bg-rose-500/10 text-rose-600 dark:text-rose-400")}
        ${createSummaryCard("مرضى مستقرون",stablePatients.length,"حالات مستقرة",getSummaryIcon("stable"),"bg-emerald-500/10 text-emerald-600 dark:text-emerald-400")}
        ${createSummaryCard("مرضى حرجون",criticalPatients.length,"تحتاج إلى انتباه",getSummaryIcon("critical"),"bg-rose-500/10 text-rose-500")}
        ${createSummaryCard("يحتاجون متابعة",followUpPatients.length,"تحتاج إلى مراجعة",getSummaryIcon("follow"),"bg-amber-500/10 text-amber-600 dark:text-amber-400")}
        ${createSummaryCard("مواعيد اليوم",todayAppointments.length,"حسب بيانات المشروع",getSummaryIcon("appointment"),"bg-sky-500/10 text-sky-600 dark:text-sky-400")}
    </div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="mb-4">
                <p class="text-xs font-bold text-rose-600 dark:text-rose-400">المرضى</p>
                <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">قائمة مختصرة للمرضى</h2>
            </div>
            <div>${patientsPreview}</div>
            <a href="patients.html" class="mt-4 inline-flex text-sm font-black text-rose-600 transition hover:text-rose-700 dark:text-rose-400">عرض جميع المرضى ←</a>
        </section>

        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="mb-4 flex items-center justify-between gap-3">
                <div>
                    <p class="text-xs font-bold text-rose-500">تحتاج إلى اهتمام سريع</p>
                    <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">الحالات الحرجة</h2>
                </div>
                <span class="rounded-full bg-rose-500/10 px-3 py-1 text-xs font-black text-rose-500">${criticalPatients.length}</span>
            </div>
            <div class="space-y-3">${criticalHTML}</div>
        </section>
    </div>

    <div class="grid grid-cols-1 gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <p class="text-xs font-bold text-sky-600 dark:text-sky-400">المتابعة القادمة</p>
            <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">المواعيد القادمة</h2>
            <div class="mt-4">${appointmentRows}</div>
        </section>

        <section class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-[#071426]">
            <div class="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-5 dark:border-white/10">
                <div>
                    <p class="text-xs font-bold text-rose-600 dark:text-rose-400">العلامات الحيوية</p>
                    <h2 class="mt-1 text-xl font-black text-slate-950 dark:text-white">نظرة سريعة على القراءات</h2>
                </div>
                <a href="vitals.html" class="text-sm font-black text-rose-600 transition hover:text-rose-700 dark:text-rose-400">عرض الكل ←</a>
            </div>
            <div class="overflow-x-auto">
                <table class="w-full min-w-[700px] text-right text-sm">
                    <thead class="bg-slate-50 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
                        <tr>
                            <th class="px-4 py-3">المريض</th>
                            <th class="px-4 py-3">النبض</th>
                            <th class="px-4 py-3">الضغط</th>
                            <th class="px-4 py-3">الأكسجين</th>
                            <th class="px-4 py-3">الحالة</th>
                        </tr>
                    </thead>
                    <tbody class="text-slate-700 dark:text-slate-300">
                        ${vitalRows}
                    </tbody>
                </table>
            </div>
        </section>
    </div>`

    setupCareCaseForm(patients)
}

async function loadDashboard(){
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
            throw new Error("لم يتم العثور على الطبيب")
        }

        renderCurrentUser(doctor)
        renderNavigation()
        renderDoctorDashboard(patients,appointments)
    }

    catch(error){
        console.log(error)

        dashboardContent.innerHTML=`
        <div class="rounded-2xl border border-rose-500/20 bg-rose-500/[0.05] p-10 text-center">
            <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-rose-500/10 text-2xl text-rose-500">!</div>
            <h2 class="mt-4 text-xl font-black text-slate-950 dark:text-white">تعذر تحميل البيانات</h2>
            <p class="mt-2 text-sm text-slate-500 dark:text-slate-400">تأكد من تشغيل المشروع باستخدام Live Server ومن صحة JSON Files.</p>
        </div>`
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

displayDate()
loadDashboard()