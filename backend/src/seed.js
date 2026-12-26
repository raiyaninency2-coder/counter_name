import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import pool from './config/db.js';
dotenv.config();
try{
 const email='admin@heprabhu.local';
 const [found]=await pool.execute('SELECT id FROM users WHERE email=?',[email]);
 if(!found.length){
  const hash=await bcrypt.hash('ChangeMe123!',12);
  await pool.execute("INSERT INTO users(name,email,password_hash,role) VALUES(?,?,?,'ADMIN')",['He Prabhu Admin',email,hash]);
  console.log('Demo admin created.');
 }else console.log('Demo admin already exists.');
 const gods=[['Shri Krishna','Lord Krishna',1],['Mahadev','Lord Shiva',2],['Shri Ram','Lord Ram',3],['Hanuman Ji','Lord Hanuman',4],['Ganesh Ji','Lord Ganesha',5],['Mata Rani','Goddess Durga',6],['Vishnu Ji','Lord Vishnu',7],['Lakshmi Mata','Goddess Lakshmi',8]];
 for(const g of gods){
  const [x]=await pool.execute('SELECT id FROM gods WHERE name=?',[g[0]]);
  if(!x.length) await pool.execute('INSERT INTO gods(name,description,display_order) VALUES(?,?,?)',g);
 }
 const sample=[
 ['Karmanye Vadhikaraste','कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।','तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं।','You have the right to perform your duty, but not to the fruits.','Bhagavad Gita 2.47'],
 ['Yada Yada Hi Dharmasya','यदा यदा हि धर्मस्य ग्लानिर्भवति भारत।','जब-जब धर्म की हानि होती है, तब-तब मैं प्रकट होता हूँ।','Whenever righteousness declines, I manifest.','Bhagavad Gita 4.7'],
 ['Na Jayate Mriyate Va','न जायते म्रियते वा कदाचित्।','आत्मा न कभी जन्म लेती है और न कभी मरती है।','The soul is neither born nor does it die.','Bhagavad Gita 2.20'],
 ['Ananyashchintayanto Mam','अनन्याश्चिन्तयन्तो मां ये जनाः पर्युपासते।','जो भक्त अनन्य भाव से मेरा चिंतन करते हैं, उनका योगक्षेम मैं वहन करता हूँ।','I preserve what my devotees have and provide what they lack.','Bhagavad Gita 9.22'],
 ['Adveshta Sarva Bhutanam','अद्वेष्टा सर्वभूतानां मैत्रः करुण एव च।','जो सभी प्राणियों से द्वेष रहित, मित्रवत और करुणामय है।','One who is free from hatred and is friendly and compassionate.','Bhagavad Gita 12.13'],
 ['Sarva Dharman Parityajya','सर्वधर्मान्परित्यज्य मामेकं शरणं व्रज।','सब प्रकार के आश्रयों को छोड़कर मेरी शरण में आओ।','Take refuge in Me alone.','Bhagavad Gita 18.66'],
 ['Aham Atma Gudakesha','अहमात्मा गुडाकेश सर्वभूताशयस्थितः।','हे अर्जुन, मैं सभी प्राणियों के हृदय में स्थित आत्मा हूँ।','I am the Self seated in the hearts of all beings.','Bhagavad Gita 10.20']
 ];
 for(const s of sample){
  const [x]=await pool.execute('SELECT id FROM shloks WHERE reference=?',[s[4]]);
  if(!x.length) await pool.execute('INSERT INTO shloks(title,sanskrit,hindi_meaning,english_meaning,reference) VALUES(?,?,?,?,?)',s);
 }
 const [shloks]=await pool.query('SELECT id,reference FROM shloks');
 for(let day=1;day<=7;day++){
  const [exists]=await pool.execute('SELECT id FROM daily_shloks WHERE day_of_week=?',[day]);
  if(!exists.length){
   const reference=sample[day-1][4];
   const chosen=shloks.find(s=>s.reference===reference);
   if(chosen) await pool.execute('INSERT INTO daily_shloks(day_of_week,shlok_id) VALUES(?,?)',[day,chosen.id]);
  }
 }
 console.log('Seed data ready. Admin: admin@heprabhu.local / ChangeMe123!');
}catch(e){console.error(e);process.exitCode=1;}
finally{await pool.end();}
