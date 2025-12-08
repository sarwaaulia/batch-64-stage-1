const back = function () {
    window.location.href = "/src/html/addProject.html"
}

const detailProject = function () {
    window.location.href = "/src/html/detailProject.html"
}

const projectMe = function () {
    window.location.href = "/src/html/addProject.html"
}

// param id dari url
const paramsUrl = new URLSearchParams(window.location.search)
const id = Number(paramsUrl.get("id"))
console.log(id)

// get project dari local storage
let projectsAll = JSON.parse(localStorage.getItem("projects")) || []

const project = projectsAll.find(p => p.id == id)


if (project) {
    const display = document.getElementById("container-detail")
    display.innerHTML = `
    <div class="card" style="width: 18rem;">
     <img src="${project.inputFile}" class="card-img-top" alt="this is project ${project.id}">
       <div class="card-body">
       <h5 class="card-title">${project.title}</h5>
       <small>Durasi: ${project.startDate} - ${project.endDate}</small> <br>
       <small>Tech Stack: ${project.checkedBox}</small>
        <p class="card-text">${project.description}</p>
        <a onclick="projectMe()" class="btn btn-dark btn-outline-light btn-lg fs-6">Back</a>
       </div>
    </div>`
} else {
    document.getElementById("container-detail").textContent = `PROJECT NOT FOUND`
}

