import pool from '../config/db.js';
export async function touchSession(userId, sessionId) {
  await pool.execute("UPDATE user_sessions SET last_seen=NOW() WHERE id=? AND user_id=? AND session_status='ACTIVE'",[sessionId,userId]);
}
