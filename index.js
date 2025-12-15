import express from "express";
import { Pool } from "pg";
import multer from "multer";
import path from "path";

const app = express()
const port = 3000


// config db
const pool = new Pool({
    host: "localhost",
    user: "postgres",
    database: "localhost",
    password: "postgres",
    port: 5432,
});
pool.connect()


app.set("view engine", "hbs")
app.set("views", "src/views")


// css
app.use("/assets", express.static("src/assets"));
// parser
app.use(express.urlencoded({ extended: false }))
// image file
app.use("/images", express.static("src/assets/images"))


// config multer
const diskStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, './src/assets/images')
    },
    filename: function (req, file, cb) {
        cb(null, file.fieldname + "-" + Date.now() + path.extname(file.originalname)
        );
    },
});
const upload = multer({ storage: diskStorage });

// routes
app.get("/home", home);

app.get("/projects", project);
app.post("/projects", upload.single("images"), handleProjects)

app.get("/projects/:id", detailProject)

app.get("/contact", contact)


app.listen(port, () => {
    console.log(`server is running port ${port}`)
});


function home(req, res) {
    res.render("home")
}

function contact(req, res) {
    res.render("contact")
}

async function project(req, res) {
    const query = `SELECT * FROM public.projectss`
    const queryResult = await pool.query(query)
    res.render("addProject", { queryResult })
}

async function handleProjects(req, res) {
    try {
        let { name, startDate, endDate, duration, description, techStack } = req.body

        const images = req.file ? req.file.filename : null
        if (!images) {
            return res.status(400).send(`the image is not found`)
        };

        const start = new Date(startDate)
        const end = new Date(endDate)
        if (isNaN(start) || isNaN(end) || end < start) {
            return res.status(400).send(`date is not valid`)
        };

        const totalDuration = Math.ceil((end - start) / (1000 * 3600 * 24))
        duration = totalDuration

        const query = `INSERT INTO public.projectss( name, start_date, end_date, description, tech_stack, images, duration) VALUES($1, $2, $3, $4, $5, $6, $7) RETURNING*`

        const values = [name, start, end, description, techStack, images, duration]

        const queryResult = await pool.query(query, values)
        console.log(queryResult.rows[0])
        res.redirect("/projects")
    } catch (error) {
        console.error(error)
        res.status(500).send(`server down`)
    }
}

async function detailProject(req, res) {
    const id = parseInt(req.params.id)
    if (isNaN(id)) return res.status(400).send(`id not found`)

    try {
        const query = `SELECT * FROM public.projectss WHERE id=$1`
        const { rows } = await pool.query(query, [id])
        if (rows.length === 0) return res.status(404).send({ message: `project not found` })
        res.render("detailProject", { project: rows[0] })
    } catch (error) {
        console.error(error)
        res.status(500).send(`internal server eror`)
    }
}