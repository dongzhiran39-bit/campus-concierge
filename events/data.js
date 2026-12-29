// Fictional, public Spring 2027 event listings. No attendee data.
export const events = [
 {id:"EV101",title:"Hello, Harborview!",date:"2027-01-22",start:"15:00",end:"17:00",location:"Student Commons",category:"Welcome",international:true,registrationRequired:true,description:"Meet other new students over a relaxed campus welcome. Free entry; 40 sandbox places.",capacity:40},
 {id:"EV102",title:"Coast & Campus Walk",date:"2027-01-23",start:"10:00",end:"11:30",location:"Meet at Harbor Hall steps",category:"Outdoors",international:true,registrationRequired:false,description:"Get your bearings with a student-led walk along the waterfront. Free; no registration.",capacity:null},
 {id:"EV103",title:"Global Table",date:"2027-01-27",start:"18:00",end:"19:30",location:"Harbor Kitchen",category:"Culture",international:true,registrationRequired:true,description:"Share stories and discover campus food traditions. Free entry; 24 sandbox places. Ask the kitchen about allergens.",capacity:24},
 {id:"EV104",title:"Make Something Together",date:"2027-01-28",start:"16:00",end:"18:00",location:"Arts Studio 2",category:"Creative",international:false,registrationRequired:true,description:"A beginner-friendly collaborative print workshop. Materials included, free entry; 16 sandbox places.",capacity:16},
 {id:"EV105",title:"Study Skills, Fresh Start",date:"2027-02-02",start:"12:00",end:"13:00",location:"Lighthouse Library",category:"Learning",international:true,registrationRequired:false,description:"Find a study rhythm and learn where to ask for help. Free; drop in without registration.",capacity:null},
 {id:"EV106",title:"Clubs by the Harbor",date:"2027-02-04",start:"14:00",end:"17:00",location:"Commons Courtyard",category:"Welcome",international:false,registrationRequired:false,description:"Meet the people behind student clubs and find your next interest. Free; no registration.",capacity:null}
];
export function searchEvents({date="",category="",internationalOnly=false}={}) {
 if(typeof date!=="string" || (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(new Date(`${date}T12:00:00Z`)) || new Date(`${date}T12:00:00Z`).toISOString().slice(0,10)!==date))) return {ok:false,reason:"Use a valid date in YYYY-MM-DD format."};
 if(typeof category!=="string" || typeof internationalOnly!=="boolean") return {ok:false,reason:"Invalid event filters."};
 return {ok:true,events:structuredClone(events.filter(e=>(!date||e.date===date)&&(!category||e.category.toLowerCase()===category.toLowerCase())&&(!internationalOnly||e.international)))};
}
export function publicState(){return {ok:true,today:new Date().toISOString().slice(0,10),term:"Spring 2027",events:structuredClone(events),campusLink:"http://[::1]:8090/",policy:"All listings are fictional. Free entry. Registration is a tab-only simulation; no real place is reserved. International-friendly labels do not restrict attendance."};}
