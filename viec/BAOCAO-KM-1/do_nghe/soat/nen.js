// nền: kho tạm + express, dùng chung. G = gốc kho
const fs=require('fs'),os=require('os'),path=require('path'),crypto=require('crypto');
module.exports=async(G='/home/claude/soat_km1',tre=0)=>{
 const d=fs.mkdtempSync(path.join(os.tmpdir(),'soatkm_')),F=path.join(d,'k.db');
 process.on('exit',()=>{try{fs.rmSync(d,{recursive:true,force:true})}catch{}});
 const kn=require.resolve(G+'/server/ketNoiKho.js');
 require.cache[kn]={id:kn,filename:kn,loaded:true,exports:{laMayThu:()=>true,cauHinhTurso:()=>({laMayThu:true,cauHinh:{url:'file:'+F}}),diaChiSX:()=>'',FILE_THU:F}};
 process.env.JWT_SECRET='x'+crypto.randomBytes(9).toString('hex');
 const out=console.log;console.log=console.warn=console.info=()=>{};const ce=console.error;console.error=()=>{};
 const db=require(G+'/server/database.js');
 const dem={n:0,tre:0,sql:[]};const q0=db.query,q1=db.queryOne;
 await db.initDatabase();
 db.query=async(...a)=>{dem.n++;if(dem.ghi)dem.sql.push(a[0]);if(dem.tre)await new Promise(r=>setTimeout(r,dem.tre));return q0(...a)};
 db.queryOne=async(...a)=>{dem.n++;if(dem.tre)await new Promise(r=>setTimeout(r,dem.tre));return q1(...a)};
 const H=require(G+'/server/utils/helpers.js');
 const express=require(G+'/node_modules/express'),jwt=require(G+'/node_modules/jsonwebtoken');
 const app=express();app.use(express.json());
 app.use('/api/chimai',require(G+'/server/chimai/duong.js'));
 app.use('/api/pos/reports',require(G+'/server/routes/reports.js'));app.use('/api/pos/settings',require(G+'/server/routes/settings.js'));
 const sv=await new Promise(o=>{const s=app.listen(0,'127.0.0.1',()=>o(s))});
 const chu=Number((await q1("SELECT id FROM pos_users WHERE role='owner' LIMIT 1")).id);
 const goi=async(u,{id=chu,than,pt,khoa}={})=>{const r=await fetch(`http://127.0.0.1:${sv.address().port}${u}`,{method:pt||(than!==undefined?'PUT':'GET'),body:than!==undefined?JSON.stringify(than):undefined,headers:{'Content-Type':'application/json',...(khoa?{Authorization:'Bearer '+khoa}:id?{Authorization:'Bearer '+jwt.sign({userId:id,pv:0},process.env.JWT_SECRET,{expiresIn:'1h'})}:{})}});let j=null;try{j=await r.json()}catch{}return{status:r.status,j}};
 const chen=async(b,o)=>Number((await db.run(`INSERT INTO ${b} (${Object.keys(o).join(',')}) VALUES (${Object.keys(o).map(()=>'?').join(',')})`,Object.values(o))).lastInsertRowid);
 return{G,db,q:q0,q1,H,goi,chen,sv,chu,out,ce,dem,cn:H.addDaysToDateString,nay:H.getToday(),xong:()=>{sv.close();process.exit(0)}};
};
