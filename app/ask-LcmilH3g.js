import{cJ as $,U as g}from"./index-BWEmrBRF.js";const S=3,y=e=>{const s=new Date(e);return`${s.getFullYear()}-${String(s.getMonth()+1).padStart(2,"0")}-${String(s.getDate()).padStart(2,"0")}`},h=e=>`${Math.floor(e/60)}:${String(Math.floor(e%60)).padStart(2,"0")}`;function k(e,s,o=1500){var d,f,p,u;let n=`## [note:${e.id}] ${e.title} (${y(e.createdAt)})
`;e.summary&&(n+=`Summary: ${e.summary}
`),e.keyPoints.length&&(n+=`Key points: ${e.keyPoints.join("; ")}
`),(d=e.meeting)!=null&&d.decided.length&&(n+=`Decisions: ${e.meeting.decided.join("; ")}
`),(f=e.meeting)!=null&&f.openQuestions.length&&(n+=`Open questions: ${e.meeting.openQuestions.join("; ")}
`);const i=(p=e.meeting)==null?void 0:p.mine;i!=null&&i.length&&(n+=`My own notes from the meeting: ${i.join("; ")}
`);const r=t=>t.doneAt?"[done]":"[open]",a=s.filter(t=>t.kind!=="others_promised"),c=s.filter(t=>t.kind==="others_promised");a.length&&(n+="Tasks: "+a.map(t=>`${r(t)} ${t.title}${t.kind==="you_promised"&&t.person?` (promised to ${t.person})`:""}`).join("; ")+`
`),c.length&&(n+="Follow-ups: "+c.map(t=>`${r(t)} ${t.title}${t.person?` (${t.person} promised)`:""}`).join("; ")+`
`),e.ideas.length&&(n+=`Ideas: ${e.ideas.join("; ")}
`);const m=((u=e.meeting)==null?void 0:u.whoSaid.flatMap(t=>t.lines.map(l=>({at:l.at,line:`(${h(l.at)}) ${t.name}: ${l.text}`}))))??[];return m.length?n+=`Transcript:
${m.sort((t,l)=>t.at-l.at).map(t=>t.line).join(`
`).slice(0,o)}
`:e.transcript&&(n+=`Transcript: ${e.transcript.slice(0,o)}
`),n}function j(e,s,o=30){const n=new Map;for(const i of s)n.set(i.noteId,[...n.get(i.noteId)??[],i]);return[...e].sort((i,r)=>r.createdAt.localeCompare(i.createdAt)).slice(0,o).map(i=>k(i,n.get(i.id)??[])).join(`
`)}function A(e,s){var c;const o=((c=e.meeting)==null?void 0:c.mine)??[],i=((o.length?`My own notes from the meeting: ${o.join("; ")}

`:"")+(e.transcript??"")).slice(0,4e4),r=s.map(m=>m.title);let a=`## [note:${e.id}] ${e.title}
`;return e.summary&&(a+=`Summary: ${e.summary}
`),e.keyPoints.length&&(a+=`Key points: ${e.keyPoints.join("; ")}
`),r.length&&(a+=`Actions: ${r.join("; ")}
`),i&&(a+=`Transcript: ${i}
`),{note:{id:e.id,title:e.title,summary:e.summary,key_points:e.keyPoints,actions:r,transcript:i},context:a}}async function _(e){const s={question:e.question,context:e.context,history:e.history??[]};e.note&&(s.scope="note",s.note=e.note);const o=await $(e.note?"note_ask":"ask",()=>g("ask-notes",s),n=>e.note||Array.isArray(n.sources)&&n.sources.length?"answered":"answered_no_sources");return{answer:String(o.answer??"").trim(),sources:Array.isArray(o.sources)?o.sources.filter(n=>typeof n=="string"):[],freeLeft:typeof o.free_left=="number"?o.free_left:void 0}}export{S as F,_ as a,j as b,A as n};
//# sourceMappingURL=ask-LcmilH3g.js.map
