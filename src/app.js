import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser"

const app = express();

export default app;

//basic confrigations

app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended: true,limit:"16kb"}));
app.use(express.static("public"));

app.use(cookieParser())

// cors configuration

app.use(cors({
    origin: process.env.CORS_ORIGIN ?.split(",") || "http://locathost:5173",
    credentials: true,
    methods : ["GET","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders:["Authorization","Content-Type"],
}),
);

//import healthcheck routers

import healthCheckRouter from "./routes/healthcheck.routes.js";

app.use("/api/v1/healthcheck",healthCheckRouter)

app.get('/',(req,res) =>{
  console.log("hello world");
})

app.get('/instagram',(req,res)=>{
  console.log("this is our instagram page");
})