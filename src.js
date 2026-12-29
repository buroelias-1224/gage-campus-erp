import { createClient } from '@supabase/supabase-js';
const modules = {"students": ["Student ID", "Full name", "Program", "Phone", "Status"], "admissions": ["Applicant", "Program", "Phone", "Application date", "Status"], "academics": ["Course code", "Course name", "Department", "Credits", "Semester"], "registrar": ["Student ID", "Course code", "Semester", "Registration date", "Status"], "finance": ["Student ID", "Description", "Amount (ETB)", "Due date", "Status"], "examinations": ["Student ID", "Course code", "Score", "Grade", "Semester"], "attendance": ["Student ID", "Course code", "Date", "Status"], "hr": ["Employee ID", "Full name", "Role", "Salary (ETB)", "Status"], "timetable": ["Course code", "Instructor", "Room", "Day", "Time"], "library": ["Book title", "ISBN", "Borrower", "Due date", "Status"], "announcements": ["Title", "Audience", "Date", "Message"], "reports": []};
const url=import.meta.env.VITE_SUPABASE_URL, key=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
if(!url||!key) document.getElementById('error').textContent='Supabase configuration missing.';
else {
const db=createClient(url,key);
function check(r){if(r.error)throw Error(r.error.message);return r.data;}
window.erpApi=async(p,d)=>{
 if(p==='login'){check(await db.auth.signInWithPassword({email:d.username,password:d.password}));return {ok:true};}
 if(p==='logout'){check(await db.auth.signOut());return {ok:true};}
 const session=check(await db.auth.getSession()).session;if(!session)throw Error('Sign in required');
 const admin=check(await db.rpc('is_erp_admin'));if(!admin){await db.auth.signOut();throw Error('Administrator access required');}
 if(p==='modules')return modules;
 if(p==='summary')return check(await db.rpc('erp_summary'));
 if(p==='audit')return check(await db.from('erp_audit').select('*').order('id',{ascending:false}).limit(100));
 const m=p.replace('records/','');if(!modules[m]?.length)throw Error('Unknown module');
 if(!d){let all=[];for(let i=0;;i+=500){let page=check(await db.from('erp_records').select('id,data').eq('module',m).order('id',{ascending:false}).range(i,i+499));all.push(...page.map(r=>({...r.data,id:r.id})));if(page.length<500)break;}return all;}
 if(d.action==='delete')check(await db.from('erp_records').delete().eq('module',m).eq('id',d.id).select().single());
 else {const data=Object.fromEntries(modules[m].map(k=>[k,String(d.data[k]??'').trim()]));if(Object.values(data).some(v=>!v||v.length>2000))throw Error('Invalid fields');for(const k of ['Amount (ETB)','Salary (ETB)','Credits','Score'])if(k in data&&(!Number.isFinite(Number(data[k]))||Number(data[k])<0||Number(data[k])>=1e12||(k==='Score'&&Number(data[k])>100)))throw Error('Invalid numeric value');if(d.action==='update')check(await db.from('erp_records').update({data}).eq('module',m).eq('id',d.id).select().single());else check(await db.from('erp_records').insert({module:m,data}).select().single());}return {ok:true};
};window.dispatchEvent(new Event('erp-ready'));}
