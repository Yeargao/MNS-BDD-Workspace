import React,{useState} from "react";
import {kinds,typed,change,effective,parameters,compartments,portContract} from "./features.mjs";
// Controlled component: parent supplies snapshot and persists valid changes through shared adapter.
export function FeatureInspector({store,ownerId,onChange,makeId,onNavigate,view={},onViewChange}){
 const [kind,setKind]=useState("value"),[id,setId]=useState(""),[error,setError]=useState("");
 const rows=effective(store,ownerId,view.inherited!==false),f=store.features.find(f=>f.id===id);
 const owned=f&&(f.ownerId===ownerId||rows.some(r=>r.id===f.ownerId&&r.origin==="declared"));
 const commit=a=>{try{onChange(change(store,a));setError("");return true}catch(e){setError(e.message);return false}};
 const edit=patch=>commit({type:"update",id,patch});
 const add=(k,parent=ownerId)=>{const d=store.definitions.find(d=>k==="reception"?d.kind==="signal":true),r={id:makeId(),name:k,kind:k,ownerId:parent,bounds:{lower:1,upper:1}};
 if(typed.includes(k))r.typeId=d?.id;
 if(k==="parameter"){r.direction="in";r.order=Math.max(-1,...parameters(store,parent).map(p=>p.order))+1}
 if(k==="port")r.portKind="ordinary";
 if(k==="flow")r.direction="in";
 if(k==="reception")r.signalId=d?.id;
 if(k==="constraint")r.expression="";
 if(k==="behavior"){r.behaviorId=d?.id;r.behaviorRole="owned"}
 if(k==="boundReference"){const p=store.features.find(p=>p.ownerId===parent&&["part","reference"].includes(p.kind));r.path=p?[p.id]:[];r.typeId=p?.typeId;r.pathBounds={lower:1,upper:1}}
 if(commit({type:"create",record:r}))setId(r.id)};
 const field=(title,v,fn)=><label>{title}<input value={v??""} onChange={e=>fn(e.target.value)}/></label>;
 const select=(title,v,opts,fn)=><label>{title}<select value={v??""} onChange={e=>fn(e.target.value)}>{opts.map(o=><option key={o}>{o}</option>)}</select></label>;
 const type=(title,key)=><label>{title}<select value={f[key]??""} onChange={e=>edit({[key]:e.target.value||null})}><option value="">—</option>{store.definitions.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select><button type="button" disabled={!f[key]} onClick={()=>onNavigate?.(f[key])}>Go to definition</button></label>;
 return <section aria-label="Structured feature inspector">
 {select("New declaration",kind,kinds.filter(k=>k!=="parameter"),setKind)}<button type="button" onClick={()=>add(kind)}>Add</button>
 {onViewChange&&<><label><input type="checkbox" checked={view.inherited!==false} onChange={e=>onViewChange({...view,inherited:e.target.checked})}/>Inherited</label>{compartments(store,ownerId,{...view,hidden:[]}).map(c=><label key={c.name}><input type="checkbox" checked={!(view.hidden??[]).includes(c.name)} onChange={e=>onViewChange({...view,hidden:e.target.checked?(view.hidden??[]).filter(x=>x!==c.name):[...(view.hidden??[]),c.name]})}/>{c.name}</label>)}</>}
 {rows.map(r=><div key={r.id}><button type="button" onClick={()=>setId(r.id)}>{r.name} · {r.origin} · {r.kind}</button>{store.features.filter(p=>p.ownerId===r.id).map(p=><button type="button" key={p.id} onClick={()=>setId(p.id)}>{p.name}</button>)}</div>)}
 {f&&<fieldset disabled={!owned}><legend>{f.kind} / {f.id}</legend>
 {field("Name",f.name,name=>edit({name}))}{select("Visibility",f.visibility,["","public","private","protected","package"],visibility=>edit({visibility}))}
 {typed.includes(f.kind)&&<>{type("Type","typeId")}{field("Lower",f.bounds.lower,v=>edit({bounds:{...f.bounds,lower:Number(v)}}))}{field("Upper",f.bounds.upper,v=>edit({bounds:{...f.bounds,upper:v==="*"?v:Number(v)}}))}{field("Default",f.defaultValue,defaultValue=>edit({defaultValue}))}</>}
 {select("Feature direction",f.featureDirection,["","provided","required","combined"],v=>edit({featureDirection:v||null}))}
 {["part","reference","boundReference","value"].includes(f.kind)&&<>{type("Local specialization","localTypeId")}{["derived","readOnly","ordered","unique","union"].map(m=><label key={m}><input type="checkbox" checked={(f.modifiers??[]).includes(m)} onChange={e=>edit({modifiers:e.target.checked?[...(f.modifiers??[]),m]:(f.modifiers??[]).filter(x=>x!==m)})}/>{m}</label>)}</>}
 {f.kind==="operation"&&<button type="button" onClick={()=>add("parameter",f.id)}>Add parameter</button>}
 {["parameter","flow"].includes(f.kind)&&select("Direction",f.direction,f.kind==="parameter"?["in","out","inout","return"]:["in","out","inout"],direction=>edit({direction}))}
 {f.kind==="parameter"&&[-1,1].map(delta=><button type="button" key={delta} onClick={()=>{const ids=parameters(store,f.ownerId).map(p=>p.id),i=ids.indexOf(f.id),j=i+delta;if(j>=0&&j<ids.length){[ids[i],ids[j]]=[ids[j],ids[i]];commit({type:"reorder",id:f.ownerId,ids})}}}>{delta<0?"Move up":"Move down"}</button>)}
 {f.kind==="reception"&&type("Signal","signalId")}
 {f.kind==="constraint"&&<>{field("Expression",f.expression,expression=>edit({expression}))}{field("Note",f.note,note=>edit({note}))}{type("Constraint type","typeId")}</>}
 {f.kind==="behavior"&&<>{type("Behavior","behaviorId")}{select("Role",f.behaviorRole,["classifier","owned"],behaviorRole=>edit({behaviorRole}))}</>}
 {f.kind==="port"&&<>{select("Port kind",f.portKind,["ordinary","proxy","full"],portKind=>edit({portKind}))}<label><input type="checkbox" checked={!!f.conjugated} onChange={e=>edit({conjugated:e.target.checked})}/>Conjugated</label><button type="button" onClick={()=>add("port",f.id)}>Add subport</button><button type="button" onClick={()=>add("flow",f.id)}>Add flow</button><ul>{portContract(store,f.id).map(r=><li key={r.id}>{r.text}</li>)}</ul></>}
 {f.state==="proposed"&&<button type="button" onClick={()=>edit({state:"declared"})}>Confirm proposal</button>}
 <button type="button" onClick={()=>{if(commit({type:"delete",id}))setId("")}}>Delete declaration</button></fieldset>}
 {error&&<p role="alert">{error}</p>}</section>
}
