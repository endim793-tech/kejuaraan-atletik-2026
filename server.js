require("dotenv").config();
const express=require("express"), session=require("express-session"), helmet=require("helmet");
const rateLimit=require("express-rate-limit"), multer=require("multer"), path=require("path"), fs=require("fs"), Database=require("better-sqlite3");
const app=express(), port=process.env.PORT||3000, root=__dirname, up=path.join(root,"uploads");
fs.mkdirSync(up,{recursive:true});fs.mkdirSync(path.join(root,"data"),{recursive:true});
const db=new Database(path.join(root,"data/registrations.sqlite"));
db.exec(`CREATE TABLE IF NOT EXISTS registrations(id INTEGER PRIMARY KEY AUTOINCREMENT,name TEXT NOT NULL,nim TEXT UNIQUE NOT NULL,department TEXT NOT NULL,gender TEXT NOT NULL,email TEXT NOT NULL,events TEXT NOT NULL,proof TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'Menunggu Verifikasi',created_at TEXT DEFAULT CURRENT_TIMESTAMP)`);
app.use(helmet({contentSecurityPolicy:false}));app.use(express.json());app.use(express.urlencoded({extended:true}));
app.use(session({secret:process.env.SESSION_SECRET||"change-this",resave:false,saveUninitialized:false,cookie:{httpOnly:true,sameSite:"strict",secure:process.env.NODE_ENV==="production",maxAge:28800000}}));
app.use(express.static(path.join(root,"public")));
const limiter=rateLimit({windowMs:900000,limit:30});
const storage=multer.diskStorage({destination:up,filename:(_r,f,cb)=>cb(null,Date.now()+"-"+Math.random().toString(36).slice(2)+path.extname(f.originalname).toLowerCase())});
const upload=multer({storage,limits:{fileSize:3*1024*1024},fileFilter:(_r,f,cb)=>cb(["image/jpeg","image/png","application/pdf"].includes(f.mimetype)?null:new Error("Gunakan JPG, PNG, atau PDF."),["image/jpeg","image/png","application/pdf"].includes(f.mimetype))});
const events=["100M","3000M","4×400M MIX","Lompat Jauh","Lempar Lembing"], clean=x=>String(x||"").trim().replace(/[<>]/g,"");
const admin=(req,res,next)=>req.session.admin?next():res.sendStatus(401);
app.get("/api/config",(_q,s)=>s.json({date:process.env.EVENT_DATE||"28-29 Desember 2026",bank:process.env.BANK_NAME||"Atur rekening di .env",account:process.env.BANK_ACCOUNT||"",owner:process.env.ACCOUNT_NAME||"",feePerEvent:Number(process.env.REGISTRATION_FEE||100000),venue:process.env.EVENT_VENUE||"",contact:process.env.PANITIA_WHATSAPP||""}));
app.post("/api/register",limiter,upload.single("proof"),(q,s)=>{try{
 let {name,nim,department,gender,email}=q.body;name=clean(name);nim=clean(nim);department=clean(department);email=clean(email).toLowerCase();
 let chosen=[];try{chosen=JSON.parse(q.body.events||"[]")}catch{}
 if(!name||!nim||!department||!email||!["Laki-laki","Perempuan"].includes(gender)||!Array.isArray(chosen)||!chosen.length||chosen.some(x=>!events.includes(x))||!q.file){if(q.file)fs.unlinkSync(q.file.path);return s.status(400).json({error:"Lengkapi data, pilih nomor lomba, dan unggah bukti pembayaran."})}
 if(db.prepare("SELECT id FROM registrations WHERE nim=?").get(nim)){fs.unlinkSync(q.file.path);return s.status(409).json({error:"NIM sudah terdaftar. Hubungi panitia untuk perubahan data."})}
 db.prepare("INSERT INTO registrations(name,nim,department,gender,email,events,proof) VALUES(?,?,?,?,?,?,?)").run(name,nim,department,gender,email,JSON.stringify(chosen),q.file.filename);
 s.json({message:"Pendaftaran terkirim dan menunggu verifikasi panitia."});
 }catch(e){if(q.file&&fs.existsSync(q.file.path))fs.unlinkSync(q.file.path);s.status(500).json({error:"Pendaftaran gagal disimpan."})}});
app.get("/api/participants",(_q,s)=>s.json(db.prepare("SELECT name,department,gender,events,status FROM registrations ORDER BY created_at DESC").all().map(x=>({...x,events:JSON.parse(x.events)}))));
app.post("/api/admin/login",limiter,(q,s)=>{if(q.body.username!==process.env.ADMIN_USERNAME||q.body.password!==process.env.ADMIN_PASSWORD)return s.status(401).json({error:"Login gagal. Periksa akun admin di .env."});q.session.admin=true;s.json({message:"Login berhasil."})});
app.post("/api/admin/logout",admin,(q,s)=>q.session.destroy(()=>s.json({message:"Keluar."})));
app.get("/api/admin/list",admin,(_q,s)=>s.json(db.prepare("SELECT * FROM registrations ORDER BY created_at DESC").all().map(x=>({...x,events:JSON.parse(x.events),proofUrl:"/api/admin/proof/"+x.id}))));
app.get("/api/admin/proof/:id",admin,(q,s)=>{const x=db.prepare("SELECT proof FROM registrations WHERE id=?").get(q.params.id);if(!x)return s.sendStatus(404);s.sendFile(path.join(up,x.proof))});
app.patch("/api/admin/status/:id",admin,(q,s)=>{if(!["Menunggu Verifikasi","Terverifikasi","Perlu Konfirmasi"].includes(q.body.status))return s.sendStatus(400);const r=db.prepare("UPDATE registrations SET status=? WHERE id=?").run(q.body.status,q.params.id);s.json({updated:!!r.changes})});
app.use((e,_q,s,_n)=>s.status(400).json({error:e.message||"Permintaan tidak valid."}));
app.listen(port,()=>console.log("Buka http://localhost:"+port));
