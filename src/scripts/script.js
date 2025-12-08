const contact = function () {
    window.location.href = "/src/html/contact.html"
}

const projectMe = function () {
    window.location.href = "/src/html/addProject.html"
}

const home = function () {
    window.location.href = "/src/html/home.html"
}

const detailProject = function () {
    window.location.href = "/src/html/detailProject.html"
}

const form = document.getElementById("form")
const myProject = document.getElementById("project")

let projectsAll = []
let all = 1
let editId = null;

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

    let fileURL = inputFile ? URL.createObjectURL(inputFile) : "https://placehold.co/400"

    // ambil value dari checkbox yang di centang
    const techValues = [...checkedBox].map(cb => cb.value);

    // abis edit, jalanin data baru
     if (editId !== null) {updateProject(editId, {
            title,
            description,
            startDate,
            endDate,
            checkedBox: techValues,
            inputFile: fileURL
        });
        return;
    }

    const addProject = {
        id: projectsAll.length + 1,
        title: title,
        description: description,
        startDate: startDate,
        endDate: endDate,
        checkedBox: techValues,
        inputFile: fileURL
    }

    if (!title || !description || !startDate || !endDate || !checkedBox || !inputFile) {
        return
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
    <div class="card" style="width: 18rem;">
    <div class="card-body">
    ${projectsAll.map(p => `
        <img src="${p.inputFile}" class="card-img-top figure-img img-fluid rounded" alt="">
        <h5 class="card-title"> ${p.title}</h5> 
        <small>Durasi: ${p.startDate} - ${p.endDate}</small> <br>
        <small>Tech Stack: ${p.checkedBox}</small>
        <p class="card-text">${p.description}</p>
        <div class="d-flex gap-2">
        <a onclick="deleteProject(${p.id})" class="btn btn-danger btn-outline-light btn-sm fs-6">Delete</a>
        <a onclick="editProject(${p.id})" class="btn btn-dark btn-outline-light btn-sm fs-6">Edit</a>
        <a  href="detailProject.html?id=${p.id}" class="btn btn-dark btn-outline-light btn-sm fs-6">Detail Project</a>
</div>`).join("")}
    </div>
    </div>
    </div>`
    myProject.innerHTML = listProject
}

// delete project
function deleteProject(id){
    projectsAll = projectsAll.filter(p => p.id !== id)
    alert(`project ${id} berhasil di hapus`)
    if(projectsAll.length === 0){
        return myProject.textContent = `NOTHING PROJECTS TO DELETE`
    }
    renderProject()
}

function editProject(id){
    editId = id

    let projectEdit = projectsAll.find(p => p.id === id)
    if(!projectEdit) return

    document.getElementById("name").value = projectEdit.title
    document.getElementById("description").value = projectEdit.description
    document.getElementById("sdate").value = projectEdit.startDate
    document.getElementById("edate").value = projectEdit.endDate
    document.querySelectorAll('.form-check-input').forEach(cb => {
        cb.checked = projectEdit.checkedBox.includes(cb.value)
    });

    document.getElementById("main-title").textContent = `EDIT MY PROJECT`
    document.getElementById("btnSubmit").textContent = `Update project`
}

function updateProject(id, data) {
    const i = projectsAll.findIndex(p => p.id === id)

    if (i === -1) return

    // pake file lama kalo ga update file baru
    const oldImage = projectsAll[i].inputFile

    projectsAll[i] = {
        ...projectsAll[i],
        ...data,
        inputFile: data.inputFile || oldImage
    }

    saveProject()
    renderProject()

    // Reset for
    form.reset()
    // edit set null lagi
    editId = null
    document.getElementById("btnSubmit").textContent = "Submit"

    alert(`PROJECT SUCCSESSFULLY UPDATED`)
    console.log(`project di perbarui`, projectsAll[i])
}
