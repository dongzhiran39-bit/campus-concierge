import {courses,dates,dining,guides} from './data.js';
export function getDiningMenu({diet='',date=new Date().toISOString().slice(0,10)}={}) {
 const parsed=new Date(`${date}T12:00:00Z`);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||isNaN(parsed)||parsed.toISOString().slice(0,10)!==date)return {ok:false,reason:'Use a valid date in YYYY-MM-DD format.'};
 if(!['','Vegetarian','Vegan','Halal'].includes(diet))return {ok:false,reason:'Unknown dietary label.'};
 const weekend=[0,6].includes(parsed.getUTCDay());
 return {ok:true,date,basis:'UTC date; recurring fictional weekly menu. Shared kitchens: ask staff about cross-contact.',venues:structuredClone(dining.filter(v=>!weekend||v.name!=='Cedar Café').map(v=>({...v,menu:v.menu.filter(m=>!diet||m.tags.includes(diet))})))};
}
export function getFirstWeekContext({date='2027-01-27',start='',end='',diet=''}={}) {
 const menu=getDiningMenu({date,diet});if(!menu.ok)return menu;
 if((start||end)&&(!/^([01]\d|2[0-3]):[0-5]\d$/.test(start)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(end)||start>=end))return {ok:false,reason:'Provide both start and end as HH:MM, with end after start.'};
 const day=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(`${date}T12:00:00Z`).getUTCDay()];
 return structuredClone({ok:true,date,source:{name:'Campus Concierge',url:'http://[::1]:8090/'},basis:'Public catalog, not the visitor’s selected plan. Classes begin 2027-01-25; meeting patterns shown from then onward. Times are fictional campus local time; no travel-time estimate. Dining hours are venue hours, not a reservation.',
 courses:date<'2027-01-25'?[]:courses.filter(c=>c.days.includes(day)).map(c=>({...c,overlapsEvent:!!start&&c.start<end&&start<c.end})),asynchronous:courses.filter(c=>!c.days.length),dining:menu,dates,guides,eventWindow:start?{start,end}:null});
}
export const contextAction={name:'get_first_week_context',effect:'read',description:'One public read for a first-week day around an event: classes and overlaps, dietary menus, key dates and arrival guides. No plan changes or partner call.',inputSchema:{type:'object',properties:{date:{type:'string',format:'date',description:'Exact event date.'},start:{type:'string',description:'Event start HH:MM; provide end too.'},end:{type:'string',description:'Event end HH:MM.'},diet:{type:'string',enum:['Vegetarian','Vegan','Halal']}},required:['date'],additionalProperties:false}};
