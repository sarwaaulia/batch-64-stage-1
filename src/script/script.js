const contact = function () {
    window.location.href = "/src/html/contact.html"
}

const projectMe = function () {
    window.location.href = "/src/html/addProjects.html"
}

const home = function () {
    window.location.href = "/src/html/home.html"
}

const form = document.getElementById("form")
const myProject = document.getElementById("project")

let projectsAll = []

const saveProject = function () {
    localStorage.setItem("projects", JSON.stringify(projectsAll))
}

form.addEventListener("submit", function (e) {
    e.preventDefault()

    const title = document.getElementById("name").value
    const description = document.getElementById("description").value
    const startDate = document.getElementById("sdate").value
    const endDate = document.getElementById("edate").value
    const inputFile = document.getElementById("inputFile").files[0]

    const addProject = {
        id: projectsAll.length + 1,
        title: title,
        description: description,
        startDate: startDate,
        endDate: endDate,
        inputFile: inputFile
    }

    projectsAll.push(addProject)
    saveProject()
    renderProject()
    // buat ngapus abis render project
    form.reset()
})

const renderProject = function () {
    const listProject = `
    <div class="card-group">
    <div class="card">
    <div class="card-body">
    ${projectsAll.map(p => `
        <img src="${p.inputFile}" class="card-img-top" alt="${p.id}">
        <h5 class="card-title"> ${p.title}</h5> 
        <small>${p.startDate} - ${p.endDate}</small>
        <p class="card-text">${p.description}</p>
        <div class="d-flex gap-2">
        <button type="button" class="btn btn-dark btn-outline-light btn-sm fs-6">Delete</button> 
        <button type="button" class="btn btn-dark btn-outline-light btn-sm fs-6">Edit</button>
</div>`).join("")}
    </div>
    </div>
    </div>`
    myProject.innerHTML = listProject
}