export async function fetchData(path){
    let response=await fetch(path)

    if(!response.ok){
        throw new Error("فشل تحميل البيانات")
    }

    let data=await response.json()

    return data
}

export async function getUsers(){
    return fetchData("src/data/users.json")
}

export async function getPatients(){
    return fetchData("src/data/patients.json")
}

export async function getAppointments(){
    return fetchData("src/data/appointments.json")
}