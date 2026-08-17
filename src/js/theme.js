let themeToggle=document.getElementById("themeToggle")
let themeIcon=document.getElementById("themeIcon")
let themeText=document.getElementById("themeText")

function updateTheme(){
    if(document.documentElement.classList.contains("dark")){
        if(themeIcon){
            themeIcon.textContent="☀️"
        }
        if(themeText){
            themeText.textContent="الوضع الفاتح"
        }
    }else{
        if(themeIcon){
            themeIcon.textContent="🌙"
        }
        if(themeText){
            themeText.textContent="الوضع الداكن"
        }
    }
}

if(themeToggle){
    themeToggle.addEventListener("click",function(){
        document.documentElement.classList.toggle("dark")

        if(document.documentElement.classList.contains("dark")){
            localStorage.setItem("cardiac_theme","dark")
        }else{
            localStorage.setItem("cardiac_theme","light")
        }

        updateTheme()
    })
}

updateTheme()