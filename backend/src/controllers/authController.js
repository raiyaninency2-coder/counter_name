import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

const cookieOptions = () => ({httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',maxAge:24*60*60*1000,path:'/'});
function setToken(res,payload){
 const token=jwt.sign(payload,process.env.JWT_SECRET,{expiresIn:process.env.JWT_EXPIRES_IN||'1d'});
 res.cookie('he_prabhu_token',token,cookieOptions());
}
export async function register(req,res){
 try{
  const {name,email,password}=req.body;
  if(!name||!email||!password||password.length<8) return res.status(400).json({message:'Name, email and password (minimum 8 characters) are required.'});
  const [existing]=await pool.execute('SELECT id FROM users WHERE email=?',[email.toLowerCase().trim()]);
  if(existing.length) return res.status(409).json({message:'Email already registered.'});
  const hash=await bcrypt.hash(password,12);
  const [result]=await pool.execute('INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,?)',[name.trim(),email.toLowerCase().trim(),hash,'USER']);
  await pool.execute('INSERT INTO user_preferences(user_id) VALUES(?)',[result.insertId]);
  res.status(201).json({message:'Account created. Please login.'});
 }catch(e){console.error(e);res.status(500).json({message:'Could not create account.'});}
}
export async function login(req,res){
 try{
  const {email,password}=req.body;
  const [rows]=await pool.execute('SELECT id,name,email,password_hash,role,is_active FROM users WHERE email=?',[String(email||'').toLowerCase().trim()]);
  const user=rows[0];
  if(!user||!user.is_active||!(await bcrypt.compare(password||'',user.password_hash))) return res.status(401).json({message:'Invalid email or password.'});
  const [session]=await pool.execute("INSERT INTO user_sessions(user_id,last_seen,session_status) VALUES(?,NOW(),'ACTIVE')",[user.id]);
  setToken(res,{id:user.id,name:user.name,email:user.email,role:user.role,sessionId:session.insertId});
  res.json({user:{id:user.id,name:user.name,email:user.email,role:user.role}});
 }catch(e){console.error(e);res.status(500).json({message:'Login failed.'});}
}
export async function me(req,res){
 res.json({user:{id:req.user.id,name:req.user.name,email:req.user.email,role:req.user.role}});
}
export async function logout(req,res){
 try{
  await pool.execute("UPDATE user_sessions SET logout_at=NOW(),last_seen=NOW(),session_status='LOGGED_OUT' WHERE id=? AND user_id=?",[req.user.sessionId,req.user.id]);
  res.clearCookie('he_prabhu_token',{httpOnly:true,secure:process.env.COOKIE_SECURE==='true',sameSite:'lax',path:'/'});
  res.json({message:'Logged out successfully.'});
 }catch(e){console.error(e);res.status(500).json({message:'Logout failed.'});}
}
