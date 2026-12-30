'use strict'
const Game = ((B)=>{
const actions=['chat','feed','pat','gift','date','rest'], labels=['聊天','喂食','摸头','送礼','约会','休息']
const stats={love:'好感',mood:'心情',food:'饱食',coin:'星币'}
const limits={love:[0,600],mood:[0,100],food:[30,100],coin:[0,999999]}
const achievements=[
 ['第一页','第一次聊天',15,s=>s.totals.chat>0],
 ['礼轻情意重','第一次送礼',20,s=>s.totals.gift>0],
 ['七枚日戳','累计签到 7 天',60,s=>s.days>=7],
 ['珍藏柜','收集 10 种礼物',50,s=>count(s.gifts)>=10],
 ['并肩走走','完成首次约会',25,s=>s.totals.date>0],
 ['两个人的日记','解锁全部阶段',50,s=>stage(s)===3],
 ['每一种可能','收集 10 条约会分支',100,s=>count(s.dates)>=10],
 ['小确幸','经历 5 种不同的奇遇',35,s=>new Set(Object.keys(s.events).map(k=>Math.floor(k/2))).size>=5],
 ['一整本晴天','好感达到 600',80,s=>s.love===600]]
const count=o=>Object.keys(o).length
const stage=s=>B.thresholds.filter(t=>s.love>=t).length-1
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const empty=()=>Object.fromEntries(actions.map(k=>[k,0]))
function resetDay(s,date,random){
 if(s.day>=date)return false
 s.day=date;s.used=empty();s.asleep=false;s.feeling=s.mood<55?'低落':'开心'
 const pool=B.events.map((_,i)=>i).filter(i=>!s.events[2*i]||!s.events[2*i+1])
 if(!pool.length) pool.push(...B.events.map((_,i)=>i))
 const special=pool.filter(id=>[0,20,21,22].includes(id))
 const options=special.length&&random()<0.65?special:pool
 s.event=options[Math.floor(random()*options.length)]
 s.choice=-1
 return true
}
function profile(date,random){
 const s={day:'',read:[],love:0,mood:75,food:80,minutes:0,totals:empty(),cool:empty(),chapters:[date],dates:{},events:{},gifts:{},claimed:{},logs:[],dress:0,bg:0,bags:{}}
 resetDay(s,date,random)
 return s
}
// 两份个人进度共用一个钱包和每日领取记录。派生访问器不写入 JSON。
const shared=['coin','days','signed','task','anim','sound']
function connect(root){
 root.profiles.forEach((p,id)=>{
  Object.defineProperties(p,{root:{value:root},id:{value:id}})
  for(const k of shared)Object.defineProperty(p,k,{get:()=>root[k],set:v=>root[k]=v,enumerable:false})
 })
 return root.profiles[root.active]
}
function fresh(date=day(),random=Math.random){
 return connect({version:2,active:0,coin:100,days:0,signed:false,task:false,anim:true,sound:true,profiles:[profile(date,random),profile(date,random)]})
}
function select(s,id){
 if(!index(id,2))return s
 s.root.active=id
 return s.root.profiles[id]
}
function rollover(s,date=day(),random=Math.random){
 if(s.day>=date)return false
 for(const p of s.root.profiles)resetDay(p,date,random)
 s.signed=s.task=false
 return true
}
function tick(s,ms){
 s.minutes+=ms/60000
 while(s.minutes>=12){
 s.minutes-=12;s.food=Math.max(30,s.food-1);s.mood+=Math.sign(60-s.mood)
 }
}
const progress=s=>Math.min(3,actions.filter(k=>s.root.profiles.some(p=>p.used[k])).length)
function draw(s,key,n,random=Math.random){
 let bag=s.bags[key]||[]
 if(bag.length<=1){
 const last=bag[0]
 bag=Array.from({length:n},(_,i)=>i)
 for(let i=n-1;i>0;i--){let j=Math.floor(random()*(i+1));[bag[i],bag[j]]=[bag[j],bag[i]]}
 if(bag[0]===last&&n>1)[bag[0],bag[1]]=[bag[1],bag[0]]
 bag.push(-1)
 }
 const next=bag.shift()
 bag[bag.length-1]=next
 s.bags[key]=bag
 return next
}
const remaining=(s,a,now=Date.now())=>Math.max(0,Math.min(4,Math.ceil((s.cool[a]-now)/1000)))
const index=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
function act(s,a,i=0,j=0,now=Date.now()){
 const person=B.people[s.id],prev=stage(s), delta={},bad=error=>({error})
 let title=labels[actions.indexOf(a)],line='',cost=0,bonus=true,scene=null
 if(actions.includes(a)){
 const seconds=remaining(s,a,now)
 if(seconds)return bad('稍等 '+seconds+' 秒，再试试吧')
 bonus=s.used[a]<3
 if(a==='chat'){
 if(!index(i,B.topics.length))return bad('请选择话题')
 title=B.topics[i][0];Object.assign(delta,{love:3,mood:5})
 }else if(a==='feed'){
 if(!index(i,B.foods.length))return bad('请选择食物')
 if(s.food>85)return bad(person.nick+'已经吃饱啦，饱食度降到 85 再来吧')
 const item=B.foods[i];title=item[0];cost=item[1];Object.assign(delta,{food:15,love:i===person.fav?6:5,mood:3})
 }else if(a==='pat'){
 if(!prev&&i!==1)return bad('先问问'+person.nick+'的意愿吧')
 Object.assign(delta,{love:4,mood:8})
 }else if(a==='gift'){
 if(!index(i,B.gifts.length))return bad('请选择礼物')
 const item=person.gifts[i];title=item[0];cost=item[1];delta.love=cost===25?15:8
 }else if(a==='date'){
 if(!index(i,B.dates.length)||!index(j,2))return bad('请选择行程')
 const trip=person.dates[i]
 if(prev<trip[1])return bad('达到「'+B.stages[trip[1]]+'」后解锁')
 title=trip[0]+' · '+trip[j+4][3];cost=20;line=trip[j+4][2];scene=trip[2]
 Object.assign(delta,{love:12,mood:10})
 }else {delta.mood=Math.max(0,60-s.mood);s.asleep=i===1}
 if(s.coin<cost)return bad('星币还差 '+(cost-s.coin)+' 枚，去日历或成就看看吧')
 if(cost)delta.coin=-cost
 if(!bonus)delete delta.love
 if(a==='date')s.dates[i*2+j]??=s.day
 if(a==='gift')s.gifts[i]??=s.day
 s.used[a]=Math.min(3,s.used[a]+1);s.totals[a]++;s.cool[a]=now+4000
 }else if(a==='sign'){
 if(s.signed)return bad('今天已经签到啦')
 s.days++;s.signed=true;title='签到 · 第 '+s.days+' 天';Object.assign(delta,{coin:40,love:16});line='给今天盖一枚小小的星星印章。'
 }else if(a==='task'){
 if(s.task||progress(s)<3)return bad('每天完成三种互动后可领一次')
 s.task=true;title='今日小事';delta.coin=30;line='三件小事，够写一页日记啦。'
 }else if(a==='award'){
 if(!index(i,achievements.length)||s.claimed[i]||!achievements[i][3](s))return bad('这枚勋章暂不可领取')
 if(i===2)for(const p of s.root.profiles)p.claimed[2]=s.day
 s.claimed[i]=s.day;title=achievements[i][0];delta.coin=achievements[i][2];line='这枚勋章放在扉页上怎么样？'
 }else if(a==='event'){
 if(i!==s.event||i<0||s.choice!==-1||!index(j,2))return bad('今天没有待选的奇遇')
 const e=person.events[i],b=e[j+2];s.events[i*2+j]??=s.day;s.choice=j;title=e[0]+' · '+b[0];line=b[1];delta[b[2]]=b[3]
 if(b[2]!=='love')delta.love=j?2:1
 if(e[2][2]==='love'&&e[3][2]==='love'&&e[2][3]===e[3][3])delta.love+=j
 }else return bad('找不到这个操作')
 const changes=[]
 for(const [key,d] of Object.entries(delta)){
 const [min,max]=limits[key],value=Math.max(min,Math.min(max,s[key]+d)),diff=value-s[key]
 if(diff)changes.push(stats[key]+(diff>0?' +':' ')+diff)
 s[key]=value
 }
 if(a==='pat')s.feeling='撒娇'
 else if(a==='event'&&i===22)s.feeling='吃醋'
 else if(a==='event'&&i===21)s.feeling='低落'
 else if(a==='chat'&&i===2)s.feeling=s.id?'低落':'吃醋'
 else if(a==='rest'||a==='feed'||a==='gift'||a==='date'||a==='chat')s.feeling=s.mood<55?'低落':'开心'
 const unlock=prev!==stage(s)
 if(unlock)s.chapters.push(s.day)
 return {a,i,j,title,line,scene,changes,prev,unlock,bonus}
}
function record(s,r,line){
 s.logs.unshift({day:s.day,title:r.title,line})
 s.logs.length=Math.min(200,s.logs.length)
}
function validate(root){
 const legacy=root?.version===1
 if(legacy){
  const old={...root}
  if(!Array.isArray(old.chapters)||old.chapters.length!==[0,100,250,450].filter(t=>old.love>=t).length)throw Error('无效的旧档')
  old.chapters=old.chapters.slice()
  while(old.chapters.length<=stage(old))old.chapters.push(old.day)
  old.read=[];old.feeling=old.mood<55?'低落':'开心'
  const other=profile(old.day,Math.random)
  if(old.claimed?.[2])other.claimed[2]=old.claimed[2]
  root={version:2,active:0,profiles:[old,other]}
  for(const k of shared){root[k]=old[k];delete old[k]}
  delete old.version
 }
 if(root?.version!==2||!index(root.active,2)||!Array.isArray(root.profiles)||root.profiles.length!==2)throw Error('无效存档')
 const current=connect(root)
 for(const s of root.profiles)validateProfile(s)
 const [a,b]=root.profiles
 if(a.day!==b.day||a.claimed[2]!==b.claimed[2])throw Error('存档日期或签到记录冲突')
 return current
}
function validateProfile(s){
 const check=b=>{if(!b)throw Error('存档格式或数据不正确')}
 const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&day(new Date(d+'T12:00:00'))===d
 const obj=o=>o&&Object.getPrototypeOf(o)===Object.prototype
 const str=t=>typeof t==='string'&&t.length<=300
 check(obj(s)&&date(s.day)&&index(s.days,1e7)&&Number.isFinite(s.minutes)&&s.minutes>=0&&s.minutes<12)
 for(const [k,[lo,hi]] of Object.entries(limits))check(index(s[k],hi+1)&&s[k]>=lo)
 for(const k of ['anim','sound','asleep','signed','task'])check(typeof s[k]==='boolean')
 check(index(s.dress,3)&&index(s.bg,6)&&[0,1,1,1,3,1][s.bg]<=stage(s))
 check(['开心','撒娇','低落','吃醋'].includes(s.feeling))
 check(Array.isArray(s.read)&&s.read.length<=4&&s.read.every(n=>index(n,stage(s)+1)))
 check(index(s.event+1,B.events.length+1)&&index(s.choice+1,3)&&(s.event>=0||s.choice===-1))
 check(Array.isArray(s.chapters)&&s.chapters.length===stage(s)+1&&s.chapters.every(d=>date(d)&&d<=s.day))
 for(const k of actions)check(index(s.used[k],4)&&index(s.totals[k],1e10)&&s.used[k]<=s.totals[k]&&index(s.cool[k],1e14))
 for(const [k,n] of Object.entries({gifts:B.gifts.length,dates:B.dates.length*2,events:B.events.length*2,claimed:achievements.length})){
 check(obj(s[k]))
 for(const [id,d] of Object.entries(s[k]))check(String(+id)===id&&index(+id,n)&&date(d)&&d<=s.day)
 }
 check(Object.keys(s.dates).every(id=>B.dates[Math.floor(id/2)][1]<=stage(s)))
 check(Object.keys(s.claimed).every(id=>achievements[id][3](s)))
 check((!s.task||progress(s)===3)&&(!s.signed||s.days>0))
 check(Array.isArray(s.logs)&&s.logs.length<=200&&s.logs.every(l=>date(l.day)&&str(l.title)&&str(l.line)))
 check(obj(s.bags))
 for(const [key,bag] of Object.entries(s.bags)){
 const [id,length]=key.split(':')
 check(/^[a-z0-9]+:[1-9]\d?$/.test(key)&&Array.isArray(bag)&&bag.length<=+length&&bag.every(n=>index(n,+length)))
 }
 return s
}
return {actions,labels,stats,limits,achievements,stage,day,select,rollover,fresh,tick,progress,draw,remaining,act,record,validate}
})(typeof module!=='undefined'?require('./stories.js'):Book)
if(typeof module!=='undefined')module.exports=Game
