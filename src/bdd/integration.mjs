// Single persisted authority: M V2 library. N and S projections are disposable.
import * as M from './structureModel.mjs';
import * as N from './n-features/features.mjs';
import { mAdapter } from './s/m-model-adapter.mjs';
import { engine } from './s/relationship-engine.mjs';
import { commands } from './s/relationship-commands.mjs';
const copy=x=>JSON.parse(JSON.stringify(x));
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const portKinds={proxyPort:"proxy",fullPort:"full",ordinaryPort:"ordinary"};
const byId=(a,id)=>a.find(x=>x.id===id);
const bounds=f=>({lower:f.lower??f.bounds?.lower??1,upper:f.upper??f.bounds?.upper??1});
function nFeature(lib,f){
 const portKind=portKinds[f.kind],kind=portKind?"port":f.kind;
 if(!N.kinds.includes(kind)||(kind==="parameter"&&byId(lib.features,f.ownerId)?.kind!=="operation"))return null;
 const out={...copy(f),kind};
 if(N.typed.includes(kind))out.bounds=bounds(f);
 if(kind==="port")out.portKind=portKind??f.portKind??"ordinary";
 if(kind==="constraint")out.expression=f.expression??"";
 if(f.redefinesId)out.redefinedIds=[...new Set([...(f.redefinedIds??[]),f.redefinesId])];
 return out;
}
export function projectN(lib){
 const definitions=lib.definitions.map(d=>({...copy(d),ownerId:byId(lib.definitions,d.ownerId)?d.ownerId:undefined,baseIds:lib.relationships.filter(r=>r.kind==="generalization"&&r.sourceId===d.id).map(r=>r.targetId)}));
 return {definitions,features:lib.features.map(f=>nFeature(lib,f)).filter(Boolean),uses:copy(lib.uses??[])};
}
function canonicalFeature(f,old={}){
 const next={...old,...copy(f)};
 if(f.bounds){next.lower=f.bounds.lower;next.upper=f.bounds.upper;delete next.bounds}
 if(f.redefinedIds){delete next.redefinesId;if(f.redefinedIds.length===1)next.redefinesId=f.redefinedIds[0]}
 return next;
}
export function featureLines(lib,id,viewId){
 const n=projectN(lib),v=byId(lib.views,viewId),d=byId(lib.definitions,id);
 const groups=N.compartments(n,id,v?.compartments?.[id]??{});
 const extra=M.inheritedFeatures(lib,id).filter(f=>!nFeature(lib,f)).map(f=>M.featureText(lib,f));
 const special=[d.abstract?"{abstract}":null,...(d.stereotypes??[]).map(x=>"«"+x+"»"),...Object.entries(d.tags??{}).map(([k,v])=>k+" = "+String(v)),d.unitId?"unit: "+byId(lib.definitions,d.unitId)?.name:null,d.quantityKindId?"quantity: "+byId(lib.definitions,d.quantityKindId)?.name:null,...(d.expressions??[])];
 return [...special.filter(Boolean),...(d.legacyText?[d.legacyText]:[]),...extra,...groups.flatMap(g=>["— "+g.name+" —",...g.rows.map(row=>row.text)])].flatMap(x=>String(x).split(/\r?\n/));
}
export function projectS(lib,viewId){
 const s=mAdapter.projectM(M,lib,viewId,{featureLines:(p,id)=>featureLines(p,id,viewId)});
 return {...s,frame:M.generateBDD(lib,viewId).frame,definitions:s.definitions.map(d=>({...d,abstract:!!byId(lib.definitions,d.id)?.abstract}))};
}
export function occurrenceId(roleId,path){return "port:"+JSON.stringify([roleId,path])}
export function projectIBD(lib,contextId){
 const context=byId(lib.ibdContexts??[],contextId);check(context,"Unknown IBD context");
 const n=projectN(lib),subject=byId(lib.definitions,context.subjectId);check(subject?.kind==="block","Invalid IBD subject");
 const name=id=>byId(lib.definitions,id)?.name??"";
 const parts=N.effective(n,subject.id).filter(f=>f.kind==="part"&&f.state!=="proposed").map((f,i)=>({id:f.id,name:f.name,type:name(f.localTypeId??f.typeId),x:60+(i%3)*240,y:70+Math.floor(i/3)*180,...(context.partGeometry?.[f.id]??{})}));
 const ports=[];
 const addPorts=(roleId,typeId)=>{
  const walk=(list,path=[])=>{for(const p of list.filter(f=>f.kind==="port"&&f.state!=="proposed")){
   const next=[...path,p.id],id=occurrenceId(roleId,next);
   const side=context.portSides?.[id]??"right";check(["left","right","top","bottom"].includes(side),"Invalid port side");
   ports.push({id,partId:roleId,name:next.map(id=>byId(n.features,id)?.name).join("."),type:(p.conjugated?"~":"")+name(p.typeId),side,roleId,portPath:next});
   walk(n.features.filter(f=>f.ownerId===p.id),next);
  }};walk(N.effective(n,typeId));
 };
 addPorts(null,subject.id);
 for(const p of parts){const role=byId(n.features,p.id);addPorts(p.id,role.localTypeId??role.typeId)}
 const endpoints=new Set([...parts,...ports].map(p=>p.id));
 const key=e=>e.portPath?.length?occurrenceId(e.roleId??null,e.portPath):e.roleId;
 const connectors=(context.connectors??[]).map(c=>{const source=key(c.source),target=key(c.target);check(endpoints.has(source)&&endpoints.has(target)&&source!==target,"Dangling IBD connector "+c.id);return {id:c.id,name:c.name??"",source,target}});
 return {format:"internal-block-diagram",version:1,blockName:subject.name,parts,ports,connectors};
}
export function validateIntegrated(lib){
 M.validate(lib);N.validate(projectN(lib));
 const ids=new Set([...lib.packages,...lib.definitions,...lib.features,...lib.relationships,...lib.views].map(x=>x.id));
 for(const r of [...(lib.uses??[]),...(lib.generalizationSets??[]),...(lib.ibdContexts??[]),...lib.relationships.flatMap(r=>r.ends??[])]){check(typeof r.id==="string"&&r.id&&!ids.has(r.id),"Duplicate or missing global ID "+r.id);ids.add(r.id)}
 for(const c of lib.ibdContexts??[]){const seen=new Set();for(const link of c.connectors??[]){check(typeof link.id==="string"&&link.id&&!seen.has(link.id),"Duplicate connector");seen.add(link.id)}projectIBD(lib,c.id)}
 for(const v of lib.views)projectS(lib,v.id);
 return lib;
}
export function transact(lib,edits){return validateIntegrated(M.transact(lib,edits))}
export function applyNProjection(lib,next){
 N.validate(next);const old=projectN(lib),nextIds=new Set(next.features.map(f=>f.id)),managed=new Set(old.features.map(f=>f.id));
 check(next.definitions.length===old.definitions.length&&old.definitions.every(d=>byId(next.definitions,d.id)),"N cannot replace classifier authority");
 const out=copy(lib);out.features=out.features.filter(f=>!managed.has(f.id)||nextIds.has(f.id));
 for(const f of next.features){const prev=byId(out.features,f.id),canonical=canonicalFeature(f,prev);if(prev)out.features[out.features.indexOf(prev)]=canonical;else out.features.push(canonical)}
 for(const d of out.definitions)d.name=byId(next.definitions,d.id).name;
 out.uses=copy(next.uses);
 const removed=new Set(old.features.filter(f=>!nextIds.has(f.id)).map(f=>f.id));
 out.relationships=out.relationships.filter(r=>!r.ends?.some(e=>removed.has(e.propertyId)));
 for(const r of out.relationships){
  const ends=r.ends??[];for(let i=0;i<ends.length;i++){const e=ends[i];if(!e.propertyId)continue;
   const f=byId(out.features,e.propertyId);check(f,"Missing linked property");
   const wasSource=ends.length===2?i===0:r.sourceId!==r.targetId&&e.typeId===r.sourceId;
   e.typeId=f.typeId;e.role=f.name;e.ownerId=f.ownerId;Object.assign(e,bounds(f));
   if(wasSource)r.sourceId=f.typeId;else r.targetId=f.typeId;
  }
 }
 for(const f of out.features.filter(f=>f.kind==="part"&&f.state!=="proposed")){
  if(out.relationships.some(r=>r.kind==="composition"&&r.ends?.some(e=>e.propertyId===f.id)))continue;
  const id="composition:"+f.id;check(!byId(out.relationships,id),"Composition ID collision");
  out.relationships.push({id,kind:"composition",sourceId:f.ownerId,targetId:f.typeId,ends:[{id:id+":whole",typeId:f.ownerId},{id:id+":part",typeId:f.typeId,propertyId:f.id,role:f.name,ownerId:f.ownerId,...bounds(f)}]});
 }
 const live=new Set(out.relationships.map(r=>r.id));
 out.generalizationSets=(out.generalizationSets??[]).map(g=>({...g,relationshipIds:g.relationshipIds.filter(id=>live.has(id))})).filter(g=>g.relationshipIds.length>=2);
 for(const v of out.views){const sv=v.sRelationshipView;if(sv){sv.branches=(sv.branches??[]).map(g=>({...g,relationshipIds:g.relationshipIds.filter(id=>live.has(id))})).filter(g=>g.relationshipIds.length>=2);for(const id of Object.keys(sv.links??{}))if(!live.has(id))delete sv.links[id]}}
 return validateIntegrated(out);
}
export function editFeature(lib,action){return applyNProjection(lib,N.change(projectN(lib),action))}
export function editRelationship(lib,viewId,command){
 if(command.type==="sets"){const s=commands.apply(projectS(lib,viewId),command);return validateIntegrated({...copy(lib),generalizationSets:s.sets})}
 return validateIntegrated(mAdapter.applyM(M,lib,viewId,command));
}
export function updateCompartment(lib,viewId,definitionId,settings){
 const v=byId(lib.views,viewId);check(v&&byId(lib.definitions,definitionId),"Unknown view/definition");
 return transact(lib,[{op:"update",collection:"views",id:viewId,patch:{compartments:{...v.compartments,[definitionId]:copy(settings)}}}]);
}
export function editPortSide(lib,contextId,portId,side){
 const out=copy(lib),c=byId(out.ibdContexts??[],contextId);check(projectIBD(lib,contextId).ports.some(p=>p.id===portId),"Unknown port occurrence");
 c.portSides={...c.portSides,[portId]:side};return validateIntegrated(out);
}
export function read(text){return validateIntegrated(M.readLibrary(text))}
export function write(lib){return M.writeLibrary(validateIntegrated(lib))}
export function svg(lib,viewId){const p=projectS(lib,viewId);return engine.exportSvg(p.records,p.definitions,p.view,{sets:p.sets,frame:p.frame})}

export function createIBDContext(lib,id,subjectId){
 const out=copy(lib);out.ibdContexts=[...(out.ibdContexts??[]),{id,subjectId,connectors:[],portSides:{},partGeometry:{}}];return validateIntegrated(out);
}
export function editIBDContext(lib,contextId,patch){
 const out=copy(lib),c=byId(out.ibdContexts??[],contextId);check(c,"Unknown context");
 check(Object.keys(patch).every(k=>["partGeometry","portSides","connectors"].includes(k)),"Immutable context identity");
 Object.assign(c,copy(patch));
 const p=projectIBD(out,contextId);
 for(const a of Object.values(c.partGeometry??{}))check(Number.isFinite(a.x)&&Number.isFinite(a.y),"Invalid IBD geometry");
 const connectorIds=new Set([...p.parts,...p.ports].map(a=>a.id));
 for(const link of p.connectors){check(!connectorIds.has(link.id),"Duplicate IBD identity");connectorIds.add(link.id)}
 return validateIntegrated(out);
}
