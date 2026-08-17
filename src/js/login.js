let doctor=document.querySelector('[data-role="doctor"]')

if(doctor){
    doctor.addEventListener("click",function(){
        localStorage.setItem("cardiocare_current_role","doctor")
        window.location.href="dashboard.html"
    })
}