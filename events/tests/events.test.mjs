import test from 'node:test';
import assert from 'node:assert/strict';
import {EventsPage} from '../script.js';
import {registerActions as registerShared} from '../bridge/bridge-actions.js';
const ActualDate=Date;
globalThis.Date=class extends ActualDate{constructor(...args){super(...(args.length?args:['2026-12-29T12:00:00Z']));}static now(){return new ActualDate('2026-12-29T12:00:00Z').valueOf();}};
test('all event filters query public records without changing selections',()=>{
 const page=new EventsPage();const before=page.getState();
 assert.deepEqual(page.searchEvents({date:'2027-01-27',category:'Culture',internationalOnly:true}).events.map(e=>e.id),['EV103']);
 assert.equal(page.searchEvents({category:'Creative',internationalOnly:true}).events.length,0);
 assert.equal(page.searchEvents({date:'2027-02-03'}).events.length,0);
 assert.equal(page.searchEvents({date:'bad date'}).ok,false);
 assert.equal(page.searchEvents({date:'2027-02-30'}).ok,false);
 assert.equal(page.searchEvents({internationalOnly:'yes'}).ok,false);
 assert.deepEqual(page.getState(),before);
});
test('saved events can be removed; invalid and duplicate writes keep the whole state',()=>{
 const page=new EventsPage();assert.equal(page.saveEvent({id:'EV102'}).ok,true);assert.deepEqual(page.getState().saved,['EV102']);const before=page.getState();
 assert.equal(page.saveEvent({id:'EV102'}).ok,false);assert.equal(page.saveEvent({id:'bad'}).ok,false);assert.equal(page.removeSavedEvent({id:'bad'}).ok,false);assert.deepEqual(page.getState(),before);
 assert.equal(page.removeSavedEvent({id:'EV102'}).ok,true);assert.deepEqual(page.getState().saved,[]);
});
test('registration validates event, drop-in policy and version, and prevents duplicates',()=>{
 const page=new EventsPage();let before=page.getState();
 for(const args of [{id:'bad',expectedVersion:0},{id:'EV102',expectedVersion:0},{id:'EV101',expectedVersion:-1},{id:'EV101',expectedVersion:1}]){assert.equal(page.registerEvent(args).ok,false);assert.deepEqual(page.getState(),before);}
 assert.equal(page.checkRegistration({id:'EV101',expectedVersion:0}).fee,'Free');
 assert.equal(page.registerEvent({id:'EV101',expectedVersion:0}).ok,true);assert.deepEqual(page.getState().registrations,['EV101']);before=page.getState();
 assert.equal(page.registerEvent({id:'EV101',expectedVersion:page.version}).ok,false);assert.deepEqual(page.getState(),before);
});
test('past events cannot be registered; event day remains valid',()=>{
 const page=new EventsPage();const FixedDate=Date;
 try{globalThis.Date=class extends ActualDate{constructor(...args){super(...(args.length?args:['2027-01-23T12:00:00Z']));}};
 assert.match(page.checkRegistration({id:'EV101',expectedVersion:0}).reason,/ended/);
 globalThis.Date=class extends ActualDate{constructor(...args){super(...(args.length?args:['2027-01-22T12:00:00Z']));}};
 assert.equal(page.checkRegistration({id:'EV101',expectedVersion:0}).ok,true);
 }finally{globalThis.Date=FixedDate;}
});
test('events bridge shares only public read actions with the exact campus origin',()=>{
 const shared=[];registerShared({register:d=>shared.push(d)});assert.deepEqual(shared.map(d=>d.name),['get_events_state','search_events']);
 for(const d of shared){assert.equal(d.effect,'read');assert.equal(d.availability,'bridge');assert.deepEqual(d.callerOrigins,['http://[::1]:8090']);const result=d.execute({});for(const key of ['saved','registrations','version'])assert.equal(Object.hasOwn(result,key),false);assert.equal(result.events.length,6);}
});

test('event calendar contains exact public event times and does not register or save',()=>{
 const page=new EventsPage();const before=page.getState();const result=page.exportCalendar({id:'EV103'});
 assert.equal(result.ok,true);assert.match(result.calendar,/DTSTART:20270127T180000/);assert.match(result.calendar,/DTEND:20270127T193000/);assert.match(result.calendar,/SUMMARY:Global Table/);
 assert.equal(page.exportCalendar({id:'bad'}).ok,false);assert.deepEqual(page.getState(),before);
});
