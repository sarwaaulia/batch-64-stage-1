import express from "express";

const app = express()
const port = 5000

app.set("view engine", "hbs")
app.set("views", "src/views")

// css
app.use("/assets", express.static("src/assets"));
// parser
app.use(express.urlencoded({ extended: false }))

app.get("/home", home);

app.get("/addProject", project);
app.post("/addProject", handleProjects)

app.get("/detailProject/:id", detailProject)

app.get("/contact", contact)

app.listen(port, () => {
    console.log(`server is running port ${port}`)
});

function home(req, res) {
    res.render("home")
}

function project(req, res) {
    res.render("addProject")
}

function contact(req, res) {
    res.render("contact")
}

let projects = []
function handleProjects(req, res) {
    const projectId = projects.length + 1
    let { name, startDate, endDate, description, techStack } = req.body
    const myProjects = {
        id: projectId,
        name: name,
        startDate: startDate,
        endDate: endDate,
        description: description,
        techStack: techStack
    }
    projects.push(myProjects)
    res.render("addProject", { projects })
}

function detailProject(req, res) {
    let { id } = req.params

    let detailById = projects.find((p) => p.id == id)
    res.render("detailProject", { detailById })
}