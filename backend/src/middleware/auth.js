import jwt from 'jsonwebtoken';
export function requireAuth(req,res,next){
  const token = req.cookies?.he_prabhu_token || (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  if(!token) return res.status(401).json({message:'Please login first.'});
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({message:'Session expired. Please login again.'}); }
}
export function requireAdmin(req,res,next){
  if(req.user?.role !== 'ADMIN') return res.status(403).json({message:'Admin access required.'});
  next();
}
