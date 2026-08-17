const ROLE_KEY="cardiocare_current_role"

export function setCurrentRole(role){
    localStorage.setItem(ROLE_KEY,role)
}

export function getCurrentRole(){
    return localStorage.getItem(ROLE_KEY)
}

export function clearCurrentRole(){
    localStorage.removeItem(ROLE_KEY)
}

export function getRoleLabel(role){
    if(role=="doctor"){
        return "طبيب"
    }
    return "مستخدم"
}