'use strict'
const Art={
 closets:[
 [['奶油蕾丝','高马尾','lace'],['晴空雏菊','侧麻花辫','summer'],['月色开衫','披肩长发','night']],
 [['薄荷茶','月牙发夹','zhi'],['焦糖书页','红领结','autumn'],['紫藤夜曲','珍珠礼裙','violet']]],
 scenes:[['海风公寓','room',0],['樱花小径','park',1],['午后咖啡','cafe',1],['落日海岸','sea',1],['银河夏夜','sky',3],['街角旧书店','books',1]],
 faces:{happy:'happy',shy:'shy'}
}
;(()=>{
const $=q=>document.querySelector(q),B=Book,G=Game,A=Art,dialog=$('dialog'),article=$('article')
const key='sulan.diary.v1',slot=key+'.manual'
const path=id=>'assets/'+id+(id==='cinema'?'.svg':'.webp')
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const button=(go,t,cls='',disabled=false)=>'<button class="'+cls+'" data-go="'+go+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const row=(go,id,t,sub='',tag='›',disabled=false)=>button(go,icon(id)+'<span><b>'+t+'</b><small>'+sub+'</small></span><strong>'+tag+'</strong>','row',disabled)
const hint=t=>'<p class="hint">'+t+'</p>'
const note=(t,v)=>'<div class="paper"><b>'+t+'</b><p>'+v+'</p></div>'
const tabs=(arr,n)=>'<div class="tabs">'+arr.map(([a,t],i)=>button(a,t,i===n?'active':'')).join('')+'</div>'
const pay=n=>icon('coin')+n
let s,newPlayer=true,blocked=false,pending,typing,sentence='',audio,toastTimer,resetPose,sceneTimer,flashTimer
const level=()=>G.stage(s),person=()=>B.people[s.id],closet=()=>A.closets[s.id]
let asideTimer
function aside(text){
 clearTimeout(asideTimer)
 const el=$('#aside')
 el.textContent=B.people[1-s.id].name+'　'+text;el.hidden=false
 asideTimer=setTimeout(()=>el.hidden=true,4500)
}
function changeRole(id){
 const old=s
 const [comment,answer]=Talk.swap(old)
 old.feeling=old.id?'开心':'吃醋'
 s=G.select(old,id)
 s.feeling=s.id?'开心':'撒娇'
 sync(answer)
 aside(comment)
}
function inbox(){
 show(person().name+'的来信',hint('每次关系升温，都会收到一封新信。')+s.chapters.map((date,i)=>row('letter '+i,'mail',person().chapters[i][0],date,s.read.includes(i)?'已读':'未读')).reverse().join(''))
}
const save=()=>{
 if(blocked)return false
 try{localStorage.setItem(key,JSON.stringify(s.root));return true}
 catch{toast('自动保存失败，请在设置中导出存档');return false}
}
function toast(t){
 clearTimeout(toastTimer)
 const el=dialog.open?$('#notice'):$('#toast')
 $('#notice').hidden=$('#toast').hidden=true
 el.hidden=false;el.textContent=t
 toastTimer=setTimeout(()=>el.hidden=true,3000)
}
function sound(freq=580){
 if(!s.sound)return
 try{
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
 o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*1.4,t+.09)
 g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.16)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.17)
 }catch{}
}
function skip(){clearInterval(typing);$('#line').textContent=sentence}
function say(t){
 clearInterval(typing);sentence=t
 if(!s.anim)return skip()
 let n=0;$('#line').textContent=''
 typing=setInterval(()=>{if(++n>=t.length)skip();else $('#line').textContent=t.slice(0,n)},33)
}
function showScene(n=s.bg){
 clearTimeout(sceneTimer);$('#scene').style.backgroundImage='url('+path(A.scenes[n][1])+')'
 if(n!==s.bg)sceneTimer=setTimeout(()=>showScene(),18000)
}
function pose(em='',id=''){
 clearTimeout(resetPose)
 const girl=$('#girl'),face=$('#face'),mark=$('#emote')
 const faceArt=s.id?({happy:'autumn',shy:'violet'})[em]:A.faces[em],base=closet()[s.dress][2]
 girl.alt=person().name
 girl.src=path(base)
 face.hidden=!faceArt
 if(!face.hidden)face.src=path(faceArt)
 mark.innerHTML=id?icon(id):''
 if(id&&s.anim){
 mark.animate([{transform:'scale(.2) rotate(-18deg)'},{transform:'scale(1.18) rotate(10deg)'},{transform:'scale(1)'}],{duration:600})
 const tilt=({chat:-1,feed:1.8,pat:3,gift:-2,date:-1.4,rest:1})[id]||-1
 $('#actor').animate([{translate:'0 0'},{translate:'0 '+(id==='pat'||id==='rest'?9:-8)+'px',rotate:tilt+'deg'},{translate:'0 0'}],{duration:650})
 }
 if(em||id)resetPose=setTimeout(()=>pose(),6000)
}
function show(title,html,cls=''){
 $('#notice').hidden=$('#toast').hidden=true
 dialog.className=cls;$('#title').textContent=title;article.innerHTML=html
 if(!dialog.open)dialog.showModal()
 article.scrollTop=0
}
const dot=b=>b?'<i class="dot"></i>':''
function render(){
 document.body.classList.toggle('still',!s.anim)
 $('#app').classList.toggle('sleeping',s.asleep)
 $('#sleep').style.backgroundImage=s.asleep?'linear-gradient(#2729568c,#1e1a4580),url('+path('sky')+')':'none'
 document.body.classList.toggle('wei',!!s.id)
 $('#name').textContent=person().name
 $('#feeling').textContent=Talk.feeling(s)
 $('#profile').innerHTML=s.root.profiles.map((p,id)=>{
 const active=id===s.id
 return '<button aria-pressed="'+active+'" data-go="'+(active?'profile':'switch '+id)+'" aria-label="'+B.people[id].name+(active?'的资料':'，切换角色')+'"><span class="avatar" style="background-image:url('+path(A.closets[id][p.dress][2])+')"></span><span><b>'+B.people[id].name+'</b><small>'+icon('love')+B.stages[G.stage(p)]+'</small></span></button>'
 }).join('')
 $('#coins').innerHTML=pay(s.coin)
 const d=new Date(s.day+'T12:00:00')
 $('#cal').innerHTML=icon('calendar')+'<span>'+(d.getMonth()+1)+'月'+d.getDate()+'日 <em>周'+'日一二三四五六'[d.getDay()]+'</em></span>'
 const menu=(items)=>items.map(([id,t,b])=>button(id,icon(id)+t+dot(b),'side glass')).join('')
 $('#left').innerHTML=menu([['shop','商店'],['diary','日记'],['album','相册'],['award','成就',G.achievements.some((v,i)=>v[3](s)&&!s.claimed[i])],['dress','换装']])
 $('#right').innerHTML=menu([['daily',s.signed?'已签':'签到',!s.signed],['task','任务',G.progress(s)===3&&!s.task],['mail','邮件',s.read.length<s.chapters.length],...(s.event>=0?[['event','奇遇',s.choice<0]]:[])])

 $('#meters').innerHTML=['love','mood','food'].map((k,i)=>{
 const max=G.limits[k][1]
 return '<div class="meter '+k+'">'+icon(k)+'<span>'+['好感','心情','饱食'][i]+'</span><b>'+s[k]+'<small> / '+max+'</small></b><div><i style="width:'+s[k]/max*100+'%"></i></div></div>'
 }).join('')
 $('#actions').innerHTML=G.actions.map((a,i)=>button(a,icon(a)+'<b>'+G.labels[i]+'</b><small></small>','action '+a)).join('')
 cooldowns()
}
function cooldowns(){
 for(const a of G.actions){
 const el=$('.action.'+a+' small'),sec=G.remaining(s,a)
 const txt=sec?sec+'s':a==='date'&&!level()?icon('lock'):a==='rest'?'':Array.from({length:3},(_,i)=>'<i class="'+(i<3-s.used[a]?'unused':'')+'"></i>').join('')
 if(el.dataset.txt!==txt){el.innerHTML=txt;el.dataset.txt=txt}
 el.parentElement.title=sec?'冷却 '+sec+' 秒':a==='rest'?'休息一下':a==='date'&&!level()?'熟悉后解锁':'今日好感奖励剩余 '+(3-s.used[a])+'/3'
 }
}
function daily(){
 show('日历 · '+s.day.replaceAll('-','.'),note('累计签到 '+s.days+' 天','随时来，累计天数一直保留。七天可在成就里领 60 星币。')+
 row('do sign','calendar','每日签到','星币 +40　'+person().name+'好感 +16',s.signed?'已签到':'签到',s.signed)+
 row('do task','task','今日小事　'+G.progress(s)+'/3','两人合计三种互动 · 星币 +30',s.task?'已领取':'领取',s.task||G.progress(s)<3)+
 (s.event>=0?row('event','event',person().events[s.event][0],'今日奇遇',s.choice<0?'去看看':'回顾'):'')+
 hint('签到和任务每日共领一次。当前角色好感奖励剩余次数 · 每种互动独立冷却 4 秒')+
 '<div class="quota">'+G.actions.slice(0,5).map((a,i)=>'<span>'+G.labels[i]+'<b>'+(3-s.used[a])+' / 3</b></span>').join('')+'</div>'+hint('次数用完后仍可互动、收集和恢复状态，消费照常。按本地日期更新。'))
}
function shop(gift=false){
 const a=gift?'gift':'feed',list=gift?person().gifts:person().foods
 show(person().nick+'商店　·　'+s.coin+' 星币',tabs([['feed','食物'],['gift','礼物']],+gift)+
 hint((gift?'普通好感 +8，偏爱 +15':'饱食 +15，心情 +3，好感 +5，偏爱 +6')+' · 今日好感剩余 '+(3-s.used[a])+'/3')+
 hint(gift?'点击购买并送出，已收集的礼物会标记。':s.food>85?person().nick+'吃饱啦，饱食度降到 85 再来吧。':'点击购买并喂食，饱食度超过 85 时暂停。')+
 list.map(([t,n,x,y],i)=>row('do '+a+' '+i,gift?x:y,t,gift?(n===25?'偏爱':'普通')+(s.gifts[i]?' · 已收藏':''):(person().fav===i?'偏爱 · ':'')+x,pay(n))).join(''))
}
function dates(){
 const intro=Talk.reply(s,'date');save()
 show('约会邀请',note(person().name,intro)+hint('每次 20 星币 · 好感 +12 · 心情 +10 · 今日好感剩余 '+(3-s.used.date)+'/3')+
 person().dates.map(([t,l,bg],i)=>row('trip '+i,'date',t,level()<l?B.stages[l]+' · 好感 '+B.thresholds[l]+' 解锁':'回忆 '+(+!!s.dates[i*2]+ +!!s.dates[i*2+1])+'/2',level()<l?icon('lock'):'出发',level()<l)).join(''))
}
const picture=n=>'<img class="banner" src="'+path(A.scenes[n][1])+'" alt="'+A.scenes[n][0]+'">'
function movie(){return '<img class="banner" src="'+path('cinema')+'" alt="周末电影院">'}
function trip(i){
 const d=person().dates[i]
 show(d[0],(i===2?movie():picture(d[2]))+hint(d[3])+d.slice(4).map(([t],j)=>row('do date '+i+' '+j,'love',t,s.dates[i*2+j]?'已体验':'新分支',pay(20))).join('')+hint('选择后扣除星币 · 余额 '+s.coin))
}
function event(){
 if(s.event<0)return daily()
 const e=person().events[s.event]
 show(e[0],note('今日奇遇',e[1])+(s.choice<0?e.slice(2).map(([t],j)=>row('do event '+s.event+' '+j,'star',t)).join(''):note(e[s.choice+2][0],e[s.choice+2][1])))
}
function chapter(i,fresh=false){
 const [title,body,line]=person().chapters[i]
 show((fresh?'关系升温 · ':'')+B.stages[i],'<div class="story">'+icon(['flower','star','mail','love'][i])+'<small>'+s.chapters[i]+'</small><h2>'+title+'</h2><p>'+body+'</p><p class="quote">「'+line+'」</p></div>'+hint(['','解锁公园、咖啡馆、海边和旧书店','解锁周末电影院','解锁夜间观星与银河夏夜'][i])+button('close',fresh?'收进回忆相册':'合上这一页','primary'),fresh?'unlock':'')
}
function album(n=0){
 const list=[s.chapters,s.dates,s.events,s.gifts,A.scenes][n]
 let html=''
 if(n===0)html=person().chapters.map(([t],i)=>row('chapter '+i,'diary',s.chapters[i]?t:B.stages[i],s.chapters[i]||'好感 '+B.thresholds[i]+' 解锁',s.chapters[i]?'回看':icon('lock'),!s.chapters[i])).join('')
 if(n===1||n===2){
 const data=n===1?person().dates:person().events
 html=hint('已收录 '+Object.keys(list).length+' / '+data.length*2+' 条分支')+data.map((entry,i)=>entry.slice(n===1?4:2).map((v,j)=>{
 const day=list[2*i+j]
 if(!day&&n===2)return ''
 return row('replay '+n+' '+(2*i+j),n===1?'date':'star',entry[0]+' · '+(day?(n===1?v[3]:v[0]):'未收录'),day||'分支 '+(j+1),day?'回看':icon('lock'),!day)
 }).join('')).join('')
 }
 if(n===3)html=hint('礼物收藏 '+Object.keys(list).length+' / '+person().gifts.length)+person().gifts.map(([t,,id,line],i)=>row('gift',id,t,list[i]?list[i]+' · '+line:'未收集',list[i]?'♡':'商店')).join('')
 if(n===4)html=A.scenes.map(([t,,l],i)=>level()>=l?'<div class="paper">'+picture(i)+'<p>'+t+' · '+s.chapters[l]+'</p></div>':'').join('')
 show('回忆相册',tabs(['故事','约会','奇遇','礼物','风景'].map((t,i)=>['album '+i,t]),n)+html)
}
function replay(n,id){
 const d=(n===1?person().dates:person().events)[Math.floor(id/2)],v=d[(n===1?4:2)+id%2]
 show(d[0],(n===1?(Math.floor(id/2)===2?movie():picture(d[2])):'')+hint(d[n===1?3:1])+note(v[0],n===1?v[1]+'<br>「'+v[2]+'」':v[1])+button('album '+n,'返回相册','primary'))
}
function dress(n=0){
 show('换装间',tabs([['dress 0','服装与发型'],['dress 1','场景']],n)+'<div class="grid">'+(n?A.scenes:closet()).map(([t,x,y],i)=>{
 const l=n?y:0,on=(n?s.bg:s.dress)===i
 return button('wear '+n+' '+i,'<img src="'+path(n?x:y)+'"><b>'+t+'</b><small>'+(level()<l?B.stages[l]+' 解锁':(n?'':x+' · ')+(on?'使用中':'换上'))+'</small>',on?'chosen':'',level()<l)
 }).join('')+'</div>')
}
function settings(){
 let manual
 try{manual=localStorage.getItem(slot)}catch{}
 show('设置与存档',row('toggle anim','star','动画与逐字显示','',s.anim?'开':'关')+row('toggle sound','bell','轻触音效','',s.sound?'开':'关')+hint(blocked?'本地自动存档不可读，暂未覆盖。可导入有效文件或重置。':'进度自动保存在当前浏览器中。手动存档单独保留一份。')+
 '<div class="grid saves">'+button('manual','手动保存')+button('load','读取存档','',!manual)+button('export','导出 JSON')+button('import','导入 JSON')+'</div>'+hint('换浏览器、移动文件夹或清理数据前，请先导出。')+button('reset','重置存档','danger'))
}
function confirm(title,tip,go,label='确认'){
 show(title,hint(tip)+button(go,label,'primary')+button('close','取消','cancel'))
}
function sync(message){
 $('#aside').hidden=$('#effects').hidden=true
 dialog.close();showScene();pose();render();say(message);save()
 if(s.asleep)$('#goodnight').textContent=s.logs[0]?.line||'晚安。'
}
function prepare(raw){
 const next=G.validate(JSON.parse(raw))
 if(next.day>G.day())throw Error()
 pending=next
 confirm('读取这份存档？',next.day+' · '+B.people[next.id].name+' · '+B.stages[G.stage(next)]+' · 好感 '+next.love+' · 星币 '+next.coin+'。将替换当前进度，手动存档仍保留。','restore','确认读取')
}
function perform(a,i,j){
 const previous=Talk.feeling(s)
 const r=G.act(s,a,i,j)
 if(r.error)return toast(r.error)
 const mood=Talk.feeling(s)
 const t=r.line||Talk.reply(s,a,i,r.prev,mood==='开心'?previous:mood)
 $('#aside').hidden=true
 G.record(s,r,t);save();dialog.close();render();say(t)
 if(r.scene!==null){if(i===2){clearTimeout(sceneTimer);$('#scene').style.backgroundImage='url('+path('cinema')+')';sceneTimer=setTimeout(()=>showScene(),18000)}else showScene(r.scene)}
 const shy=['撒娇','低落','吃醋'].includes(mood)
 pose(shy?'shy':'happy',mood==='低落'||mood==='吃醋'?'cloud':a==='date'?'love':a)
 sound(740)
 const msg=r.changes.concat(!r.bonus&&a!=='rest'?['今日好感已领完']:[]).join('　')
 clearTimeout(flashTimer)
 const fx=$('#effects')
 fx.textContent=msg||'休息了一会儿';fx.hidden=false
 if(s.anim)fx.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0',offset:.18},{opacity:1,offset:.82},{opacity:0,translate:'0 -20px'}],{duration:2350})
 flashTimer=setTimeout(()=>fx.hidden=true,2350)
 if(s.asleep)$('#goodnight').textContent=t
 if(a==='date'||a==='event'){
 const entry=(a==='date'?person().dates:person().events)[i]
 show(r.title,(a==='date'?(i===2?movie():picture(r.scene))+hint(entry[4+j][1]):'')+note(person().name,t)+hint(msg)+button(r.unlock?'newchapter':'close',r.unlock?'翻开新篇章':'收进相册','primary'))
 }else if(r.unlock)chapter(level(),true)
}

function advance(){
 if(!G.rollover(s))return false
 sync(Talk.greet(s));toast('新的一天，互动次数已更新');return true
}
function navigate(cmd){
 const [go,x,y,z]=cmd.split(' '),i=Number(x||0),j=Number(y||0)
 if(advance())return
 if(go==='skip')return skip()
 if(go==='close'||go==='newchapter'){
 const next=!!article.querySelector('[data-go="newchapter"]')
 if(next)chapter(level(),true);else {dialog.close();if(dialog.classList.contains('unlock')){say(person().chapters[level()][2]);pose(level()===2?'shy':'happy',['flower','star','mail','love'][level()])}}
 return
 }
 if(go==='view'){
 const hide=$('#app').classList.toggle('clear')
 $('#view').ariaLabel=hide?'显示界面':'隐藏界面';return
 }
 if(go==='do')return perform(x,j,Number(z||0))
 if(G.actions.includes(go)&&G.remaining(s,go))return toast('稍等 '+G.remaining(s,go)+' 秒，再试试吧')
 sound()
 switch(go){
 case 'switch':changeRole(i);break
 case 'mail':inbox();break
 case 'letter':
 if(!s.read.includes(i)){s.read.push(i);render();save()}
 show(person().chapters[i][0],note(s.chapters[i],person().letters[i])+hint('—— '+person().nick)+button('mail','返回收件箱','primary'));break
 case 'profile':
 show('苏蓝日记',note(person().name+' · '+person().nick+'　成年',person().bio)+hint('初见于 '+s.chapters[0]+'　·　当前好感 '+s.love+' / 600')+
 B.stages.map((t,k)=>row('chapter '+k,'love',t,B.thresholds[k]+' 好感',s.chapters[k]?'回看':icon('lock'),k>level())).join('')+hint('互动下方的彩点表示今天还能获得几次好感。点击右侧任务查看详情。'));break
 case 'daily':case 'task':daily();break
 case 'event':event();break
 case 'shop':case 'feed':case 'gift':shop(go==='gift');break
 case 'chat':show('聊点什么？',hint('好感 +3 · 心情 +5 · 今日好感剩余 '+(3-s.used.chat)+'/3')+B.topics.map(([t,id,v],k)=>row('do chat '+k,id,t,v)).join(''));break
 case 'pat':if(level())perform('pat',1,0);else{
 pose('shy','flower')
 show('可以摸摸头吗？',note(person().name,s.id?'可以呀，先生。小心左边的发夹。':'等一下，让人家准备好嘛……嗯，轻轻摸一下就好。')+hint('好感 +4 · 心情 +8 · 今日好感剩余 '+(3-s.used.pat)+'/3')+button('do pat 1','轻轻摸一下','primary')+button('close','挥挥手就好','cancel'))
 }break
 case 'rest':show('休息一下',hint('心情低于 60 时恢复到 60，更高时保持原值。休息不消耗星币。')+row('do rest','tea','小憩片刻','放松一下，继续互动')+row('do rest 1','rest','结束今天','合上日记，随时可以回来'));break
 case 'wake':s.asleep=false;sync(Talk.greet(s));break
 case 'date':dates();break
 case 'trip':trip(i);break
 case 'chapter':chapter(i);break
 case 'album':album(i);break
 case 'replay':replay(i,j);break
 case 'diary':show(person().name+'的日记',hint('最近的 200 条记录 · 初见于 '+s.chapters[0])+s.logs.map(l=>note(l.day+'　'+esc(l.title),esc(l.line))).join('')+note('初见',person().chapters[0][2]));break
 case 'award':show('成就手册',hint('已领取 '+Object.keys(s.claimed).length+' / '+G.achievements.length+' · 每项奖励限领一次')+G.achievements.map(([t,v,n,f],k)=>row('do award '+k,'award',t,v+' · '+n+' 星币',s.claimed[k]?'已领取':f(s)?'领取':'未完成',!f(s)||!!s.claimed[k])).join(''));break
 case 'dress':dress(i);break
 case 'wear':{
 s[i?'bg':'dress']=j
 const line=i?'换个地方，换个心情。':Talk.reply(s,'dress',j)
 if(!i)G.record(s,{title:'换装 · '+closet()[j][0]},line+'　'+B.people[1-s.id].name+'说：“'+Talk.reviews[s.id][j]+'”')
 sync(line)
 if(!i)aside(Talk.reviews[s.id][j])
 break
 }
 case 'settings':settings();break
 case 'toggle':s[x]=!s[x];save();render();skip();settings();break
 case 'manual':
 try{localStorage.setItem(slot,JSON.stringify(s.root));settings();toast('已保存到手动存档')}catch{toast('保存失败，请导出 JSON')}break
 case 'load':try{prepare(localStorage.getItem(slot))}catch{toast('手动存档无效，进度未变')}break
 case 'restore':if(pending){s=pending;pending=null;G.rollover(s);blocked=false;sync(Talk.greet(s));toast('读取成功')}break
 case 'export':{
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(s.root,null,2)],{type:'application/json'}));a.download='苏蓝日记-'+s.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);break
 }
 case 'import':$('#file').value='';$('#file').click();break
 case 'reset':confirm('要重新开始吗？','将清空两位角色的进度和手动存档。建议先导出 JSON。','again','继续重置');break
 case 'again':confirm('最后确认','所有本地日记、相册与成就会一起清空，无法撤销。','erase','确认清空');break
 case 'erase':
 try{localStorage.removeItem(slot);localStorage.removeItem(key)}catch{return toast('无法访问本地存储')}
 blocked=false;s=G.fresh();sync(person().chapters[0][2]);break
 }
}
$('#file').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 try{if(file.size>2000000)throw Error();prepare(await file.text())}
 catch{toast('无效或版本不符的存档，原进度未变')}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-go]')
 if(b&&!b.disabled)navigate(b.dataset.go)
 else if(e.target===dialog){
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)navigate('close')
 }else if($('#app').classList.contains('clear'))navigate('view')
})
dialog.oncancel=e=>{e.preventDefault();navigate('close')}
$('#settings').innerHTML=icon('settings');$('#view').innerHTML=icon('eye');$('#close').innerHTML=icon('close')
$('#effects').hidden=$('#notice').hidden=$('#toast').hidden=true
$('#petals').innerHTML=Array.from({length:13},(_,i)=>'<i style="left:'+((i*17)%100)+'%;animation-duration:'+(11+i%6)+'s;animation-delay:-'+((7*i)%16)+'s"></i>').join('')
try{
 const raw=localStorage.getItem(key)
 if(raw){s=G.validate(JSON.parse(raw));newPlayer=false}
}catch{blocked=true;toast('无法读取自动存档，已暂停覆盖。请打开设置。')}
s??=G.fresh();G.rollover(s)
sync(newPlayer?person().chapters[0][2]:Talk.greet(s))
if(s.asleep)$('#goodnight').textContent=s.logs[0]?.line||'晚安。'
for(const id of Object.values(A.faces))new Image().src=path(id)
let last=performance.now(),sinceSave=0,visible=!document.hidden
function clock(){
 const now=performance.now(),ms=Math.min(now-last,5000);last=now
 if(visible&&!s.asleep){
 const before=s.minutes;G.tick(s,ms);sinceSave+=ms
 if(before>s.minutes){render();save()}
 if(sinceSave>=15000){save();sinceSave=0}
 }
 if(!document.hidden){advance();cooldowns()}
}
setInterval(clock,500)
document.onvisibilitychange=()=>{clock();visible=!document.hidden;if(!visible)save()}
window.addEventListener('pagehide',()=>{clock();save()})
})()
