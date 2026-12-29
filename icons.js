'use strict'
// 48px 本地图标，渐变只声明一次
const icon=(()=>{
const p=(d,f='none',s='currentColor',w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const c=(x,y,r,f='#fff')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>'
const colors={pink:['#ffb0c6','#ff709c','#d65580'],blue:['#9cdeff','#659ff5','#467ed3'],gold:['#ffe793','#ffb441','#dc872f'],plum:['#dcc5ff','#ab8bed','#8966c5'],mint:['#94efe2','#54cbbf','#3ca59e'],peach:['#ffccb0','#ff947b','#db725b']}
const shape=(d,k)=>p(d,'url(#'+k+')',colors[k][2],1.55)
const white=d=>p(d,'none','white',2.6)
const heart=shape('M24 42C18 37 4 29 4 17C4 6 18 3 24 13C30 3 44 6 44 17C44 29 30 37 24 42Z','pink')+white('M10 18Q10 13 15 13')
const star=shape('M22 6Q24 2 26 6L31 16L42 18Q46 19 43 22L35 30L37 41Q37 44 33 42L24 37L14 42Q11 44 11 40L13 30L5 22Q2 18 6 18L17 16Z','gold')
const scale=(str,x,y,z)=>'<g transform="translate('+x+' '+y+') scale('+z+')">'+str+'</g>'
const bow=shape('M24 23Q6 5 6 19V32Q6 40 24 26Q43 41 42 31V18Q42 6 24 23Z','pink')+c(24,24,6,'#ffdee4')
const flower=Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+' 24 24)">'+shape('M24 27C-3 11 30 -9 32 13Q33 20 24 27','pink')+'</g>').join('')+c(24,24,7,'#fff6b2')
const tray=shape('M6 17H42V38Q42 42 38 42H10Q6 42 6 38Z','blue')
const calendar=tray+p('M7 20H41V37Q41 41 37 41H11Q7 41 7 37Z','#fffeff','none')+shape('M6 21V14Q6 10 10 10H38Q42 10 42 14V21Z','blue')+p('M15 6V14M33 6V14','none','#5879bb',4)+scale(heart,14,21,.42)
const cake=shape('M5 26L41 18V36Q35 43 5 40Z','gold')+p('M6 32Q26 34 40 29','none','#fff5ec',4)+shape('M5 25L30 11Q43 14 42 22V27Q38 32 34 27Q30 35 24 29Q17 35 15 30H5Z','pink')+p('M5 25L30 11Q44 14 41 21Q28 27 5 25Z','#fff9ee','#f0959c',1.3)+shape('M21 20Q14 5 27 6Q39 9 29 20Q25 23 21 20Z','pink')+p('M26 8L22 4M26 8L31 4','none','#65bf97',3)+c(23,13,1.6)
const mail=shape('M4 16Q4 12 8 12H40Q44 12 44 16V36Q44 40 40 40H8Q4 40 4 36Z','plum')+p('M5 15L24 30L43 15M6 38L19 26M42 38L29 26','none','white',2)+scale(heart,11,11,.54)
const gift=shape('M8 19H40V38Q40 42 36 42H12Q8 42 8 38Z','pink')+scale(bow,0,-10,1)+shape('M5 17H43V25H5Z','peach')+p('M21 17H27V42H21Z','#fff1a0','none')+c(24,15,4,'#ffe597')
const moon=shape('M33 5A20 20 0 1 0 44 31Q16 38 33 5Z','plum')+scale(star,27,7,.46)+white('M10 24Q10 17 16 14')
const cloud=shape('M13 39C0 39 0 22 10 21C9 7 29 3 33 17C47 14 50 38 37 39Z','blue')
const icons={love:heart,star,bow,flower,calendar,gift,rest:moon,cloud,feed:cake,cake,mail,date:mail,
chat:shape('M24 5C49 5 52 36 26 38L14 44L15 37C-4 29 1 5 24 5Z','blue')+scale(p('M24 42C-22 12 11 -3 24 13C37 -3 70 12 24 42','#fff','none'),13,10,.46),
pat:shape('M9 32L4 24C1 18 7 16 11 21L15 25L12 11Q12 5 18 8L21 19L20 7Q21 1 26 6L28 18L29 8Q32 4 35 9L34 21L38 14Q43 12 43 18L40 33Q36 46 23 43Q14 41 9 32Z','peach')+scale(heart,17,21,.4)+white('M13 32L16 35'),
coin:shape('M24 3A21 21 0 1 1 23.99 3','gold')+c(24,24,16,'#ffb636')+scale(p('M24 4L30 16L44 18L34 28L36 42L24 36L12 42L14 28L4 18L18 16Z','#fff9c4','none'),7,7,.7)+white('M8 17L11 12'),
mood:shape('M24 4A20 20 0 1 1 23.99 4','gold')+c(17,20,2,'#905a3a')+c(31,20,2,'#905a3a')+p('M16 28Q24 38 32 28','none','#905a3a',3),
food:shape('M21 10Q23 14 29 10C46 4 47 29 36 40Q30 45 24 41Q18 45 12 40C0 29 1 3 21 10','mint')+p('M23 12Q23 0 34 3Q34 11 23 12','#57b48d','none')+white('M11 22Q10 17 15 16'),
shop:shape('M8 17H40L43 39Q43 43 38 43H10Q5 43 5 39Z','pink')+p('M16 20V13A8 8 0 0 1 32 13V20','none','#a66f99',3)+scale(star,14,20,.42),
diary:shape('M12 5H38V42H11Q6 42 6 37V11Q6 5 12 5','blue')+white('M13 11V37M10 38H36')+p('M33 37V44L29 41L25 44V37','#ff889f','none')+scale(star,14,11,.48),
album:shape('M3 11L35 4L41 36L9 43Z','plum')+p('M12 8L45 13L40 44L7 39Z','#fff','#9c84d9')+p('M15 12L41 16L38 37L11 33Z','#a2ddff','none')+c(32,22,4,'#fff6bb')+p('M11 33L21 22L27 31L33 27L38 37Z','#7cbac2','none'),
award:shape('M13 18Q1 20 3 10H13M35 18Q47 20 45 10H35M21 28H27V37H21Z','gold')+shape('M10 6H38Q38 29 24 31Q10 29 10 6M14 37H34L36 42H12Z','gold')+scale(p('M24 4L30 16L44 18L34 28L36 42L24 36L12 42L14 28L4 18L18 16Z','#fff','none'),14,7,.42),
dress:shape('M14 4L20 6Q24 14 28 6L34 4L41 15L34 19L31 16Q29 23 43 37Q24 47 5 37Q18 23 17 16L14 19L7 15Z','plum')+white('M16 23H32M14 36Q26 40 35 35')+scale(bow,14,13,.42),
task:shape('M8 9H40V42H8Z','mint')+p('M12 13H36V38H12Z','#fff','none')+shape('M17 6H31V14H17Z','gold')+p('M17 25L22 30L32 20','none','#46b9a8',3.5),
event:scale(mail,0,5,1)+scale(star,19,-2,.62),
tea:shape('M8 14H40L35 42H13Z','gold')+p('M27 17L34 4M7 14H41','none','#bc899b',4)+c(20,35,3,'#956352')+c(29,33,3,'#956352'),
rice:p('M16 10Q24 1 32 10L44 32Q47 42 37 42H11Q1 42 4 32Z','#fff','#93a4c2')+p('M17 26H31V42H17Z','#51637c','none'),
settings:p('M20 4H28L30 10L35 12L40 11L44 18L40 23V26L44 30L40 37L34 36L30 39L28 44H20L18 39L13 36L8 37L4 30L8 25V22L4 18L8 11L14 12L18 10ZM31 24A7 7 0 1 0 17 24A7 7 0 1 0 31 24','none','currentColor',3.5),
lock:p('M13 22V16A11 11 0 0 1 35 16V22M9 22H39V42H9ZM24 29V34','none','currentColor',4),
close:p('M13 13L35 35M35 13L13 35','none','currentColor',4),
eye:p('M3 24Q24 -5 45 24Q24 53 3 24ZM31 24A7 7 0 1 0 17 24A7 7 0 1 0 31 24','none','currentColor',3.5)}
Object.assign(icons,{daily:calendar,leaf:icons.food,shell:star,bell:star,bear:icons.mood,sun:icons.mood,sign:calendar})
document.body.insertAdjacentHTML('afterbegin','<svg width="0" height="0" style="position:absolute"><defs>'+Object.entries(colors).map(([k,v])=>'<linearGradient id="'+k+'" x2="0" y2="1"><stop stop-color="'+v[0]+'"/><stop offset="1" stop-color="'+v[1]+'"/></linearGradient>').join('')+'</defs></svg>')
return k=>'<svg aria-hidden="true" class="icon" viewBox="0 0 48 48" stroke-linecap="round" stroke-linejoin="round">'+(icons[k]||star)+'</svg>'
})()
