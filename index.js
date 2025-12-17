import express from "express";
import { Pool } from "pg";
import multer from "multer";
import path from "path";
import bcrypt from "bcrypt";
import session from "express-session";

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

// set up session
app.use(session({
    secret: 'secrat secret',
    resave: false,
    saveUninitialized: true,
}))

// routes
app.get("/home", home);

app.get("/projects", project);
app.post("/projects", upload.single("images"), handleProjects)

app.get("/signUp", signUp)
app.post("/signUp", handleSignUp)

app.get("/projects/:id", detailProject)

app.delete("/projects/:id", deleteProject)

app.put("/projects/:id", editProject)

app.get("/contact", contact)

app.get("/login", login)
app.post("/login", handleLogin)

app.get("/logout", logout)


app.listen(port, () => {
    console.log(`server is running port ${port}`)
});


function home(req, res) {

    let clientInfo
    if (req.session.client) {
        clientInfo = req.session.client.name
    }
    res.render("home", { clientInfo })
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
        res.status(500).send(`server error`)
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

async function deleteProject(req, res) {
    try {
        const { id } = req.params

        const query = await pool.query(`DELETE FROM public.projectss WHERE id= $1 RETURNING *`, [id])

        if (query.rowCount === 0) {
            return res.status(404).send(`project not found`)
        }

        res.status(200).send({ message: `project deleted`, data: query.rows[0] })
    } catch (error) {
        console.error(error)
        res.status(500).send(`server error`)
    }
}

async function editProject(req, res) {
    try {
        const { id } = req.params

        let { name, startDate, endDate, duration, description, techStack } = req.body
        console.log(req.body)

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

        const query = await pool.query(`UPDATE public.projectss SET name=$1, start_date=$2, end_date=$3, description=$4, tech_stack=$5, images=$6, duration=$7 {WHERE: {id} }=RETURNING *`[name, start, end, description, techStack, images, duration, id])

        if (query.rows.length === 0) {
            return res.status(404).send(`project not found`)
        }

        res.status(200).send({ message: `success` })
    } catch (error) {

    }
}


function signUp(req, res) {
    res.render("signUp")
}

async function handleSignUp(req, res) {
    try {
        const { name, email, password } = req.body

        const signedUp = await pool.query(`SELECT * FROM public.users WHERE email='${email}'`)

        if (signedUp.rows.length > 0) {
            console.log(`email has been registered`)
            return res.redirect("/signUp")
        }

        const hashedPass = await bcrypt.hash(password, 10)

        const query = `INSERT INTO public.users(name, email, password) VALUES ($1, $2, $3) RETURNING*`
        const values = [name, email, hashedPass]

        const result = await pool.query(query, values)

        res.redirect("/login")
    } catch (error) {
        console.error(error)
        res.status(500).send(`internal server error`)
    }
}

function login(req, res) {
    res.render("login")
};

async function handleLogin(req, res) {
    try {
        const { email, password } = req.body

        const result = await pool.query(`SELECT * FROM public.users WHERE email='${email}'`)

        if (result.rows.length === 0) {
            return res.redirect("/login")
        }

        const user = result.rows[0]

        const suit = await bcrypt.compare(password, user.password)

        if (!suit) {
            return res.redirect("/login")
        }

        req.session.client = {
            name: user.name,
        }

        res.redirect("/home")
    } catch (error) {
        console.error(error)
        res.status(500).send(`cannot connect`)
    }
}

function logout(req, res) {
    req.session.destroy()
    res.redirect("/login")
}