import pool from '../config/db.js';
export async function overview(req,res){
 const [[users]]=await pool.query("SELECT COUNT(*) totalUsers FROM users WHERE role='USER'");
 const [[active]]=await pool.query("SELECT COUNT(*) activeSessions FROM user_sessions WHERE session_status='ACTIVE'");
 const [[jap]]=await pool.query("SELECT COALESCE(SUM(total_jap),0) totalJap,COALESCE(SUM(completed_malas),0) totalMalas FROM jap_sessions");
 res.json({totalUsers:users.totalUsers,activeSessions:active.activeSessions,totalJap:jap.totalJap,totalMalas:jap.totalMalas});
}
export async function listUsers(req,res){
 const [rows]=await pool.query("SELECT id,name,email,role,is_active,created_at FROM users ORDER BY created_at DESC LIMIT 200");
 res.json({users:rows});
}
export async function listSessions(req,res){
 const [rows]=await pool.query(`SELECT s.id,u.name,u.email,s.login_at,s.logout_at,s.last_seen,s.session_status
 FROM user_sessions s JOIN users u ON u.id=s.user_id ORDER BY s.login_at DESC LIMIT 200`);
 res.json({sessions:rows});
}
export async function logs(req,res){
 const [rows]=await pool.query(`SELECT l.*,u.name admin_name FROM admin_logs l JOIN users u ON u.id=l.admin_id ORDER BY l.created_at DESC LIMIT 100`);
 res.json({logs:rows});
}
export async function createShlok(req,res){
 const {title,sanskrit,hindiMeaning,englishMeaning,reference}=req.body;
 if(!sanskrit||!hindiMeaning) return res.status(400).json({message:'Sanskrit and Hindi meaning are required.'});
 const [r]=await pool.execute('INSERT INTO shloks(title,sanskrit,hindi_meaning,english_meaning,reference) VALUES(?,?,?,?,?)',[title||null,sanskrit,hindiMeaning,englishMeaning||null,reference||null]);
 await pool.execute('INSERT INTO admin_logs(admin_id,action,description) VALUES(?,?,?)',[req.user.id,'CREATE_SHLOK',`Created shlok ${r.insertId}`]);
 res.status(201).json({id:r.insertId,message:'Shlok created.'});
}
export async function assignShlok(req,res){
 const day=Number(req.params.day), shlokId=Number(req.body.shlokId);
 if(day<1||day>7||!Number.isInteger(day)||!shlokId) return res.status(400).json({message:'Day must be 1-7 and shlokId is required.'});
 await pool.execute(`INSERT INTO daily_shloks(day_of_week,shlok_id) VALUES(?,?)
 ON DUPLICATE KEY UPDATE shlok_id=VALUES(shlok_id)`,[day,shlokId]);
 await pool.execute('INSERT INTO admin_logs(admin_id,action,description) VALUES(?,?,?)',[req.user.id,'ASSIGN_DAILY_SHLOK',`Assigned shlok ${shlokId} to weekday ${day}`]);
 res.json({message:'Weekly shlok schedule updated.'});
}
export async function shlokList(req,res){
 const [rows]=await pool.query('SELECT * FROM shloks ORDER BY id DESC');
 res.json({shloks:rows});
}


export async function updateGod(req, res) {
  try {
    const godId = Number(req.params.id);
    const { imageUrl } = req.body;

    if (!Number.isInteger(godId) || godId <= 0) {
      return res.status(400).json({ message: 'Invalid God ID.' });
    }

    if (
      !imageUrl ||
      typeof imageUrl !== 'string' ||
      (!imageUrl.startsWith('https://') &&
       !imageUrl.startsWith('http://'))
    ) {
      return res.status(400).json({
        message: 'A valid public image URL is required.'
      });
    }

    const [result] = await pool.execute(
      'UPDATE gods SET image_url = ? WHERE id = ?',
      [imageUrl.trim(), godId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'God not found.' });
    }

    await pool.execute(
      'INSERT INTO admin_logs(admin_id, action, description) VALUES(?,?,?)',
      [req.user.id, 'UPDATE_GOD_IMAGE', `Updated image for God ID ${godId}`]
    );

    res.json({ message: 'God image updated successfully.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Could not update God image.' });
  }
}
