import pool from '../config/db.js';
export async function saveJap(req,res){
 try{
  const {totalJap,mode='MANUAL',godId=null,sessionId=null}=req.body;
  const count=Number(totalJap);
  if(!Number.isInteger(count)||count<1||count>100000) return res.status(400).json({message:'Invalid jap count.'});
  const [gods]=godId?[await pool.execute('SELECT id FROM gods WHERE id=? AND is_active=1',[godId])]:[[[]]];
  if(godId && !gods[0].length) return res.status(400).json({message:'Invalid selected God.'});
  let result;
  if(sessionId){
   const [rows]=await pool.execute('SELECT id,total_jap FROM jap_sessions WHERE id=? AND user_id=? AND ended_at IS NULL',[sessionId,req.user.id]);
   if(!rows.length) return res.status(404).json({message:'Jap session not found.'});
   const newTotal=Number(rows[0].total_jap)+count;
   result=await pool.execute('UPDATE jap_sessions SET total_jap=?,completed_malas=FLOOR(?/108),current_mala_count=MOD(?,108),jap_mode=?,god_id=? WHERE id=?',
    [newTotal,newTotal,newTotal,mode,godId,sessionId]);
   return res.json({sessionId,totalJap:newTotal,completedMalas:Math.floor(newTotal/108),currentMalaCount:newTotal%108});
  }
  const [r]=await pool.execute('INSERT INTO jap_sessions(user_id,god_id,jap_mode,total_jap,completed_malas,current_mala_count,session_date) VALUES(?,?,?,?,FLOOR(?/108),MOD(?,108),CURDATE())',
   [req.user.id,godId,mode,count,count,count]);
  res.status(201).json({sessionId:r.insertId,totalJap:count,completedMalas:Math.floor(count/108),currentMalaCount:count%108});
 }catch(e){console.error(e);res.status(500).json({message:'Could not save jap progress.'});}
}
export async function history(req,res){
 const [rows]=await pool.execute(`SELECT j.*,g.name AS god_name FROM jap_sessions j LEFT JOIN gods g ON g.id=j.god_id WHERE j.user_id=? ORDER BY j.started_at DESC LIMIT 50`,[req.user.id]);
 const [totals]=await pool.execute('SELECT COALESCE(SUM(total_jap),0) totalJap,COALESCE(SUM(completed_malas),0) totalMalas FROM jap_sessions WHERE user_id=?',[req.user.id]);
 res.json({sessions:rows,totals:totals[0]});
}
export async function startSession(req,res){
 const {mode='MANUAL',godId=null}=req.body;
 const [r]=await pool.execute('INSERT INTO jap_sessions(user_id,god_id,jap_mode,session_date) VALUES(?,?,?,CURDATE())',[req.user.id,godId,mode]);
 res.status(201).json({sessionId:r.insertId,totalJap:0,completedMalas:0,currentMalaCount:0});
}
