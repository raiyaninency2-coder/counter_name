import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import dotenv from 'dotenv';
import routes from './routes/index.js';
import pool from './config/db.js';
dotenv.config();
const app=express();
app.use(helmet());
app.use(cors({origin:process.env.FRONTEND_URL||'http://localhost:5173',credentials:true}));
app.use(express.json({limit:'1mb'}));
app.use(cookieParser());
app.get('/api/health',async(req,res)=>{
 try{await pool.query('SELECT 1');res.json({status:'ok',database:'connected',app:'He Prabhu API'});}
 catch{res.status(503).json({status:'error',database:'disconnected'});}
});
app.use('/api',routes);
app.use((err,req,res,next)=>{console.error(err);res.status(500).json({message:'Internal server error.'});});
const port=process.env.PORT||5000;
app.listen(port,()=>console.log(`He Prabhu API running on http://localhost:${port}`));
