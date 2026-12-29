// RFC 5545 floating local times: the fictional campus has no real-world time zone.
const escapeText=value=>String(value??'').replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
function fold(line){let result='',chunk='';for(const char of line){if(new TextEncoder().encode(chunk+char).length>75){result+=chunk+'\r\n';chunk=' ';}chunk+=char;}return result+chunk;}
export function calendarText(items){
 const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Campus Concierge//Fictional campus//EN','CALSCALE:GREGORIAN'];
 for(const item of items){const date=item.date.replaceAll('-','');lines.push('BEGIN:VEVENT',`UID:${escapeText(item.id)}-${date}@harborview.example`,`DTSTAMP:${stamp}`,`DTSTART:${date}T${item.start.replace(':','')}00`,`DTEND:${date}T${item.end.replace(':','')}00`,`SUMMARY:${escapeText(item.title)}`,`LOCATION:${escapeText(item.location)}`,`DESCRIPTION:${escapeText(item.description)}`,'END:VEVENT');}
 return [...lines,'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n';
}
export function downloadCalendar(text,filename){const url=URL.createObjectURL(new Blob([text],{type:'text/calendar;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
