import test from 'node:test';
import assert from 'node:assert/strict';
import {CampusPage,overlaps} from '../script.js';
import {courses} from '../data.js';
import {registerActions as registerShared} from '../bridge/bridge-actions.js';

test('course filters handle credits, prerequisites, format, text and conflicts without changing state',()=>{
 const page=new CampusPage();const before=page.getState();
 assert.deepEqual(page.searchCourses({credits:3,category:'Elective',avoidCourseId:'CS201'}).courses.map(c=>c.id),['ART110','COM140','HIS130']);
 assert.deepEqual(page.searchCourses({query:'coastal',mode:'Hybrid'}).courses.map(c=>c.id),['ENV120']);
 assert.equal(page.searchCourses({avoidCourseId:'missing'}).ok,false);
 assert.equal(page.searchCourses({credits:0}).ok,false);
 assert.deepEqual(page.checkPrerequisites({id:'CS201'}).missing,['CS101']);
 assert.equal(page.checkPrerequisites({id:'MATH210',completed:['MATH101']}).eligible,true);
 assert.equal(page.checkPrerequisites({id:'ART110'}).eligible,true);
 assert.equal(page.checkPrerequisites({id:'CS201',completed:['unknown']}).ok,false);
 assert.equal(page.checkPrerequisites({id:'unknown'}).ok,false);
 assert.deepEqual(page.getState(),before);
 // Back-to-back classes are allowed; an asynchronous course never overlaps.
 assert.equal(overlaps(courses[0],{days:['Mon'],start:'11:15',end:'12:00'}),false);
 assert.equal(overlaps(courses[0],courses[5]),false);
});
test('dining uses date, closed weekends, dietary labels and allergens, without mutation',()=>{
 const page=new CampusPage();const before=page.getState();
 const weekday=page.getDiningMenu({date:'2027-01-25',diet:'Vegetarian'});
 assert.equal(weekday.venues.length,2);
 assert(weekday.venues.every(v=>v.menu.every(m=>m.tags.includes('Vegetarian'))));
 assert.deepEqual(weekday.venues[0].menu[0].allergens,['Sesame']);
 assert.equal(page.getDiningMenu({date:'2027-01-23',diet:'Vegan'}).venues.length,1);
 assert.equal(page.getDiningMenu({date:'2027-02-30'}).ok,false);
 assert.equal(page.getDiningMenu({diet:'invalid'}).ok,false);
 assert.deepEqual(page.getState(),before);
});
test('plan writes are reversible; refused operations are atomic; returned state is detached',()=>{
 const page=new CampusPage();page.addCourseToPlan({id:'ART110'});assert.equal(page.getState().credits,3);
 const before=page.getState();for(const args of [{id:'ART110'},{id:'unknown'}]){assert.equal(page.addCourseToPlan(args).ok,false);assert.deepEqual(page.getState(),before);}
 assert.equal(page.removeCourseFromPlan({id:'CS201'}).ok,false);assert.deepEqual(page.getState(),before);
 const detached=page.getState();detached.plan.push('CS201');detached.courses[0].credits=100;assert.deepEqual(page.getState(),before);
 assert.equal(page.removeCourseFromPlan({id:'ART110'}).ok,true);assert.equal(page.getState().credits,0);
 assert.equal(page.setCompleted(['bad']).ok,false);
});
test('locking rejects empty, stale, conflict and missing-prerequisite drafts, then locks exactly once',()=>{
 const page=new CampusPage();assert.match(page.checkPlan({expectedVersion:0}).reason,/at least one/);
 page.addCourseToPlan({id:'CS201'});assert.match(page.checkPlan({expectedVersion:page.version}).reason,/prerequisites/);
 page.setCompleted(['CS101']);page.addCourseToPlan({id:'ENV120'});assert.deepEqual(page.conflicts(),['CS201 overlaps ENV120']);assert.match(page.checkPlan({expectedVersion:page.version}).reason,/conflicts/);
 page.removeCourseFromPlan({id:'ENV120'});page.addCourseToPlan({id:'COM140'});page.addCourseToPlan({id:'HIS130'});
 const before=page.getState();for(const expectedVersion of [-1,page.version-1,page.version+1]){assert.equal(page.submitPlan({expectedVersion}).ok,false);assert.deepEqual(page.getState(),before);}
 assert.equal(page.checkPlan({expectedVersion:page.version}).credits,9);
 const receipt=page.submitPlan({expectedVersion:page.version});assert.equal(receipt.ok,true);assert.equal(receipt.credits,9);assert.deepEqual(receipt.courses,['CS201','COM140','HIS130']);
 const locked=page.getState();for(const op of [()=>page.addCourseToPlan({id:'ART110'}),()=>page.removeCourseFromPlan({id:'CS201'}),()=>page.setCompleted([]),()=>page.submitPlan({expectedVersion:page.version})]){assert.equal(op().ok,false);assert.deepEqual(page.getState(),locked);}
 // >18 credits cannot occur without a time conflict in this six-course catalog.
 // The service still enforces the 18-credit boundary for future catalog changes.
});
test('campus bridge exposes public data to the exact partner, never tab state or writes',()=>{
 const shared=[];registerShared({register:d=>shared.push(d)});assert.equal(shared.length,1);
 const d=shared[0];assert.equal(d.effect,'read');assert.deepEqual(d.callerOrigins,['http://[::1]:8091']);
 const data=d.execute();for(const key of ['plan','completed','version','locked'])assert.equal(Object.hasOwn(data,key),false);
 assert.equal(data.courses.length,6);assert.equal(data.eventsLink,'http://[::1]:8091/');
});
