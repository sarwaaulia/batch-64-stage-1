const contact = function () {
    window.location.href = "/src/html/contact.html"
}

const projectMe = function () {
    window.location.href = "/src/html/addProject.html"
}

const home = function () {
    window.location.href = "/src/html/home.html"
}

const detailProject = function(){
    window.location.href = "/src/html/detailProject.html"
}

const form = document.getElementById("form")
const myProject = document.getElementById("project")

let projectsAll = []
let all = 1

const saveProject = function () {
    localStorage.setItem("projects", JSON.stringify(projectsAll))
}

form.addEventListener("submit", function (e) {
    e.preventDefault()

    const title = document.getElementById("name").value
    const description = document.getElementById("description").value
    const startDate = document.getElementById("sdate").value
    const endDate = document.getElementById("edate").value
    const checkedBox = document.querySelectorAll('.form-check-input:checked')
    const inputFile = document.getElementById("inputFile").files[0]

    let fileURL = inputFile ? URL.createObjectURL(inputFile): "https://placehold.co/400"

    // ambil value dari checkbox yang di centang
    const techValues = [...checkedBox].map(cb => cb.value);

    const addProject = {
        id: projectsAll.length + 1,
        title: title,
        description: description,
        startDate: startDate,
        endDate: endDate,
        checkedBox: techValues,
        inputFile: fileURL
    }

    if(!title || !description || !startDate || !endDate || !checkedBox || !inputFile){
        return alert(`project belum di masukkan`)
    } else {
        console.log(projectsAll)
    
        projectsAll.push(addProject)
        saveProject()
        renderProject()
        // buat ngapus abis render project
        form.reset()
    }

})

const renderProject = function () {
    const listProject = `
    <div class="card d-flex" style="width: 18rem;">
    <div class="card-body">
    ${projectsAll.map(p => `
        <img src="${p.inputFile}" class="card-img-top figure-img img-fluid rounded" alt="">
        <h5 class="card-title"> ${p.title}</h5> 
        <small>Durasi: ${p.startDate} - ${p.endDate}</small> <br>
        <small>Tech Stack: ${p.checkedBox}</small>
        <p class="card-text">${p.description}</p>
        <div class="d-flex gap-2">
        <button type="button" class="btn btn-dark btn-outline-light btn-sm fs-6">Delete</button> 
        <button type="button" class="btn btn-dark btn-outline-light btn-sm fs-6">Edit</button>
        <a  href="detailProject.html?id=${p.id}" class="btn btn-dark btn-outline-light btn-lg fs-6">Detail Project</a>
</div>`).join("")}
    </div>
    </div>
    </div>`
    myProject.innerHTML = listProject
}