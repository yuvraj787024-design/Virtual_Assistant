import dns from 'dns'
import express from "express";
import dotenv from "dotenv"
import connectDb from "./config/db.js";
import authRouter from './routes/auth.routes.js';
import cors from "cors"
import cookieParser from 'cookie-parser';
import userRouter from './routes/user.routes.js';
import geminiResponse from './gemini.js';
dns.setServers([
    '1.1.1.1',
    '8.8.8.8'
])
dotenv.config()

const app = express();
app.use(cors({
    origin:"https://virtual-assistant-14g6.onrender.com",
    credentials:true
}))
const port= process.env.PORT || 5000
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth", authRouter)
app.use("/api/user", userRouter)

app.listen(port, ()=>{
    connectDb();
    console.log("Server Started");
})

