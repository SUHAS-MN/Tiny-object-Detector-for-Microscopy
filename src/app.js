import express from 'express'
import cors from "cors"
import cookieParser from 'cookie-parser';


const app = express()

//bacis configuration
app.use(express.json({limit: "16kb"}))
app.use(express.urlencoded({extended: true, limit:"16kb"}))
app.use(express.static("public"))


app.use(cookieParser())

//cors configurations
app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(",") || "http://locahost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}
))


//import the routes

import healthcheckRouter from "./routes/healthcheck.routes.js";
import authRouter from "./routes/auth.routes.js";
// import projectRouter from "./routes/project.routes.js";



app.use("/api/v1/healthchheck", healthcheckRouter)
app.use("/api/v1/auth", authRouter)
// app.use("/api/v1/projects", projectRouter)

app.get('/', (req, res) => {
  res.send('Hello World!')
})


export default app;
