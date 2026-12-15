/* S group relationship and view projection; integration contract is provisional. */
export function makeRelationshipEngine(){
  const kinds=["association","composition","aggregation","generalization","dependency","containment","realization","required-interface","provided-interface"];
  const endKinds=["association","composition","aggregation"];
  const fail=(m)=>{throw new Error(m)};
  const clone=v=>JSON.parse(JSON.stringify(v));
  const finite=v=>typeof v==="number"&&Number.isFinite(v);
  const id=v=>typeof v==="string"&&v.trim().length>0;
  const text=v=>typeof v==="string";
  const point=p=>p&&finite(p.x)&&finite(p.y);
  function makeEnd(eid,classifierId,extra={}){
    return {id:eid,classifierId,role:"",lower:1,upper:1,ownerId:null,propertyId:null,navigability:"unspecified",...extra};
  }
  function validate(r,definitions){
    if(!r||!id(r.id)||!kinds.includes(r.kind)||!text(r.name)||!text(r.stereotype)||!Array.isArray(r.ends)||r.ends.length!==2||r.ends[0].id===r.ends[1].id)fail("Invalid relationship");
    const ids=new Set(definitions.map(d=>d.id));
    for(const e of r.ends){
      if(!id(e.id)||!ids.has(e.classifierId)||!text(e.role)||!Number.isInteger(e.lower)||e.lower<0||!(e.upper==="*"||Number.isInteger(e.upper)&&e.upper>=e.lower)||!["navigable","non-navigable","unspecified"].includes(e.navigability)||!(e.ownerId===null||ids.has(e.ownerId))||!(e.propertyId===null||id(e.propertyId)))fail("Invalid end: "+e.id);
    }
    if(!endKinds.includes(r.kind)&&r.ends[0].classifierId===r.ends[1].classifierId)fail("Reflexive relation not allowed for this kind");
    if(r.kind==="composition"&&r.ends[0].classifierId===r.ends[1].classifierId)fail("Reflexive composition is not permitted");
    if(r.associationBlockId!=null&&!ids.has(r.associationBlockId))fail("Unknown association block");
    for(const field of ["participantPropertyIds","connectorPropertyIds"]){
      if(r[field]!=null&&(!Array.isArray(r[field])||!r[field].every(id)||new Set(r[field]).size!==r[field].length))fail("Invalid "+field);
    }
    const seen=new Set();
    for(const f of r.itemFlows??[]){
      if(!id(f.id)||seen.has(f.id)||!r.ends.some(e=>e.id===f.sourceEndId)||!r.ends.some(e=>e.id===f.targetEndId)||f.sourceEndId===f.targetEndId||!Array.isArray(f.conveyedTypeIds)||!f.conveyedTypeIds.length||!f.conveyedTypeIds.every(t=>ids.has(t)))fail("Invalid item flow");
      seen.add(f.id);
    }
    return r;
  }
  function addRelationship(records,definitions,{id:rid,kind,source,target,name="",stereotype="",sourceEnd={},targetEnd={},...extra}){
    if(records.some(r=>r.id===rid))fail("Duplicate relationship ID");
    const r={id:rid,kind,name,stereotype,ends:[makeEnd(rid+":source",source,sourceEnd),makeEnd(rid+":target",target,targetEnd)],...extra};
    validate(r,definitions);
    const existing=new Set(records.flatMap(x=>x.ends.map(e=>e.id)));
    if(r.ends.some(e=>existing.has(e.id)))fail("Duplicate relationship end ID");
    return [...records,clone(r)];
  }
  function editRelationship(records,definitions,rid,patch){
    const old=records.find(r=>r.id===rid);if(!old)fail("Unknown relationship");
    if("id" in patch||"ends" in patch)fail("Use editEnd; IDs are immutable");
    const next={...old,...clone(patch)};
    validate(next,definitions);
    return records.map(r=>r.id===rid?next:r);
  }
  function editEnd(records,definitions,rid,eid,patch){
    const old=records.find(r=>r.id===rid);if(!old||!old.ends.some(e=>e.id===eid))fail("Unknown relationship end");
    if("id" in patch)fail("End ID is immutable");
    const next={...old,ends:old.ends.map(e=>e.id===eid?{...e,...clone(patch)}:e)};
    validate(next,definitions);
    return records.map(r=>r.id===rid?next:r);
  }
  function validateSets(sets,records){
    const ids=new Set();
    for(const s of sets){
      if(!id(s.id)||ids.has(s.id)||!text(s.name)||typeof s.disjoint!=="boolean"||typeof s.complete!=="boolean"||!Array.isArray(s.relationshipIds)||s.relationshipIds.length<2||new Set(s.relationshipIds).size!==s.relationshipIds.length)fail("Invalid generalization set");
      const members=s.relationshipIds.map(rid=>records.find(r=>r.id===rid));
      if(members.some(r=>r?.kind!=="generalization")||new Set(members.map(r=>r.ends[1].classifierId)).size!==1)fail("Generalizations must share a parent");
      ids.add(s.id);
    }
    return sets;
  }
  function freshView(definitions,old={}){
    const boxes={...old.boxes}; const kept=new Set(definitions.map(d=>d.id));
    for(const k of Object.keys(boxes))if(!kept.has(k))delete boxes[k];
    const overlap=(a,b)=>a.x<b.x+b.width+30&&a.x+a.width+30>b.x&&a.y<b.y+b.height+30&&a.y+a.height+30>b.y;
    let slot=0;
    for(const d of definitions){
      const lines=d.lines??[];
      const w=Math.max(152,30+Math.max(d.name.length,...lines.map(x=>x.length))*8);
      const h=58+(lines.length?28+lines.length*18:0);
      const prev=boxes[d.id];
      if(prev){boxes[d.id]={...prev,width:Math.max(prev.width,w),height:Math.max(prev.height,h)};continue;}
      let box;do{box={x:40+(slot%3)*360,y:40+Math.floor(slot/3)*240,width:w,height:h};slot++}while(Object.values(boxes).some(b=>overlap(box,b)));
      boxes[d.id]=box;
    }
    return {...old,boxes,links:{...old.links},hidden:[...(old.hidden??[])]};
  }
  function editView(view,kind,key,patch){
    if(!["boxes","links"].includes(kind))fail("Unknown view collection");
    const next={...view[kind]?.[key],...clone(patch)};
    if(kind==="boxes"&&(!point(next)||!finite(next.width)||!finite(next.height)||next.width<=0||next.height<=0))fail("Invalid box");
    if(kind==="links"){
      if(next.bends&&(!Array.isArray(next.bends)||!next.bends.every(point)))fail("Invalid bends");
      for(const v of Object.values(next.labelOffsets??{}))if(!point(v))fail("Invalid label offset");
    }
    return {...view,[kind]:{...view[kind],[key]:next}};
  }
  const center=b=>({x:b.x+b.width/2,y:b.y+b.height/2});
  function anchor(b,p){const c=center(b),dx=p.x-c.x,dy=p.y-c.y;const q=Math.max(Math.abs(dx)/(b.width/2),Math.abs(dy)/(b.height/2));return q?{x:c.x+dx/q,y:c.y+dy/q}:{x:b.x+b.width,y:c.y};}
  function route(r,records,view){
    const [a,b]=r.ends.map(e=>view.boxes[e.classifierId]);if(!a||!b)return null;
    const source=r.ends[0].classifierId,target=r.ends[1].classifierId;
    const pair=records.filter(x=>{const [s,t]=x.ends.map(e=>e.classifierId);return s===source&&t===target||s===target&&t===source;}).sort((a,b)=>a.id.localeCompare(b.id));
    const i=pair.findIndex(x=>x.id===r.id),lane=(i-(pair.length-1)/2)*32;
    const manual=view.links?.[r.id]?.bends;
    if(manual?.length)return [anchor(a,manual[0]),...manual,anchor(b,manual.at(-1))];
    if(source===target){const c=center(a),delta=38+i*27;return [{x:a.x+a.width,y:c.y-10},{x:a.x+a.width+delta,y:c.y-10},{x:a.x+a.width+delta,y:a.y-delta},{x:c.x,y:a.y-delta},{x:c.x,y:a.y}];}
    const ca=center(a),cb=center(b),dx=cb.x-ca.x,dy=cb.y-ca.y,len=Math.hypot(dx,dy)||1;
    const direction=source.localeCompare(target)<=0?1:-1;
    if(!dx&&!dy)return [{x:a.x+a.width,y:ca.y},{x:a.x+a.width+50+i*24,y:ca.y},{x:b.x+b.width+50+i*24,y:b.y-35},{x:cb.x,y:b.y-35},{x:cb.x,y:b.y}];
    const nx=-dy/len*lane*direction,ny=dx/len*lane*direction;
    const mid1={x:ca.x+dx*.35+nx,y:ca.y+dy*.35+ny},mid2={x:ca.x+dx*.65+nx,y:ca.y+dy*.65+ny};
    return lane?[anchor(a,mid1),mid1,mid2,anchor(b,mid2)]:[anchor(a,cb),anchor(b,ca)];
  }
  function branchGeometry(records,view){
    const result=new Map(),trunks=[];
    const claimed=new Set();
    for(const group of view.branches??[]){
      const members=group.relationshipIds.map(id=>records.find(r=>r.id===id)).filter(Boolean);
      if(members.length<2||members.some(r=>claimed.has(r.id)))continue;
      const kind=members[0].kind;
      if(!["composition","aggregation","generalization"].includes(kind)||members.some(r=>r.kind!==kind))continue;
      const shared=kind==="generalization"?1:0,other=1-shared;
      const common=members[0].ends[shared].classifierId;
      if(members.some(r=>r.ends[shared].classifierId!==common))continue;
      const box=view.boxes[common],targets=members.map(r=>view.boxes[r.ends[other].classifierId]);
      if(!box||targets.some(b=>!b))continue;
      const c=center(box),avg=targets.map(center).reduce((a,b)=>({x:a.x+b.x/members.length,y:a.y+b.y/members.length}),{x:0,y:0});
      const dx=avg.x-c.x,dy=avg.y-c.y,n=Math.hypot(dx,dy);
      const unit=n?{x:dx/n,y:dy/n}:{x:1,y:0};
      const edge=anchor(box,{x:c.x+unit.x,y:c.y+unit.y});
      const hub=group.hub??{x:edge.x+unit.x*42,y:edge.y+unit.y*42};
      if(!point(hub)||Math.hypot(hub.x-edge.x,hub.y-edge.y)<1)continue;
      const trunk=shared===0?[edge,hub]:[hub,edge];
      trunks.push({id:group.id,kind,points:trunk});
      members.forEach((r,i)=>{
        const tip=anchor(targets[i],hub);
        // Offset branches with identical classifier endpoints so each role remains selectable.
        const peers=members.filter(x=>x.ends[other].classifierId===r.ends[other].classifierId);
        const lane=(peers.findIndex(x=>x.id===r.id)-(peers.length-1)/2)*24;
        const mid={x:(hub.x+tip.x)/2-unit.y*lane,y:(hub.y+tip.y)/2+unit.x*lane};
        const path=shared===0?[hub,mid,anchor(targets[i],mid)]:[anchor(targets[i],mid),mid,hub];
        result.set(r.id,{branch:path,full:shared===0?[edge,...path]:[...path,edge],shared});
        claimed.add(r.id);
      });
    }
    return {result,trunks};
  }
  function readSnapshot(value){
    const s=typeof value==="string"?JSON.parse(value):clone(value);
    if(!s||!Array.isArray(s.definitions)||!Array.isArray(s.records)||!Array.isArray(s.sets??[]))fail("Invalid S projection");
    const ids=new Set(),ends=new Set(),rels=new Set();
    for(const d of s.definitions){
      if(!id(d.id)||ids.has(d.id)||!text(d.name)||!(d.kind==null||text(d.kind))||!(d.lines==null||Array.isArray(d.lines)&&d.lines.every(text)))fail("Invalid definition projection");
      ids.add(d.id);
    }
    for(const r of s.records){
      validate(r,s.definitions);
      if(rels.has(r.id)||r.ends.some(e=>ends.has(e.id)))fail("Duplicate identity");
      rels.add(r.id);r.ends.forEach(e=>ends.add(e.id));
    }
    validateSets(s.sets??[],s.records);
    let view={boxes:{},links:{},hidden:[],branches:[]};
    for(const [key,b] of Object.entries(s.view?.boxes??{}))if(ids.has(key))view=editView(view,"boxes",key,b);
    for(const [key,l] of Object.entries(s.view?.links??{}))if(rels.has(key))view=editView(view,"links",key,l);
    const hidden=s.view?.hidden??[];
    if(!Array.isArray(hidden)||!hidden.every(id))fail("Invalid hidden IDs");
    view.hidden=hidden.filter(x=>ids.has(x)||rels.has(x));
    const branches=s.view?.branches??[],branchIds=new Set(),claimed=new Set();
    if(!Array.isArray(branches))fail("Invalid branches");
    for(const g of branches){
      if(!id(g.id)||branchIds.has(g.id)||!Array.isArray(g.relationshipIds)||g.relationshipIds.length<2||new Set(g.relationshipIds).size!==g.relationshipIds.length||g.relationshipIds.some(x=>!rels.has(x)||claimed.has(x))||!(g.hub==null||point(g.hub)))fail("Invalid branch group");
      const members=g.relationshipIds.map(x=>s.records.find(r=>r.id===x)),kind=members[0].kind,common=kind==="generalization"?1:0;
      if(!["composition","aggregation","generalization"].includes(kind)||members.some(r=>r.kind!==kind||r.ends[common].classifierId!==members[0].ends[common].classifierId))fail("Branch members must share the same kind and endpoint");
      branchIds.add(g.id);g.relationshipIds.forEach(x=>claimed.add(x));
    }
    view.branches=branches;
    return {...s,sets:s.sets??[],view:freshView(s.definitions,view)};
  }
  const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[c]));
  const path=pts=>pts.map((p,i)=>(i?"L":"M")+p.x+" "+p.y).join(" ");
  const markers={
    filled:'<path d="M0 0 L8 -5 L16 0 L8 5 Z" fill="#26374a" stroke="#26374a"/>',
    hollow:'<path d="M0 0 L8 -5 L16 0 L8 5 Z" fill="white" stroke="#26374a"/>',
    triangle:'<path d="M0 -7 L15 0 L0 7 Z" fill="white" stroke="#26374a"/>',
    arrow:'<path d="M0 -5 L12 0 L0 5" fill="none" stroke="#26374a"/>',
    cross:'<path d="M1 -5 L11 5 M1 5 L11 -5" stroke="#26374a"/>',
    circle:'<circle cx="6" cy="0" r="6" fill="white" stroke="#26374a"/>',
    socket:'<path d="M0 -7 A7 7 0 0 0 0 7" fill="none" stroke="#26374a" stroke-width="1.5"/>',
    plus:'<circle cx="7" cy="0" r="6" fill="white" stroke="#26374a"/><path d="M3 0 H11 M7 -4 V4" stroke="#26374a"/>'
  };
  function defs(prefix){
    return '<defs>'+Object.entries(markers).map(([k,v])=>'<marker id="'+prefix+'-'+k+'" viewBox="-2 -10 20 20" markerWidth="20" markerHeight="20" markerUnits="userSpaceOnUse" refX="'+(["filled","hollow","plus"].includes(k)?0:k==="triangle"?15:k==="arrow"?12:6)+'" refY="0" orient="'+(["filled","hollow","plus"].includes(k)?"auto":"auto-start-reverse")+'">'+v+'</marker>').join("")+'</defs>';
  }
  function renderRelationships(records,definitions,view,{prefix="s-bdd",sets=[],compactInterfaces=true,interactive=false}={}){
    if(!/^[A-Za-z][\w-]*$/.test(prefix))fail("Unsafe marker prefix");
    const byId=new Map(definitions.map(d=>[d.id,d]));
    const hidden=new Set(view.hidden??[]);
    const visible=records.filter(r=>!hidden.has(r.id)&&r.ends.every(e=>!hidden.has(e.classifierId)));
    const marker=(k,side)=>k?' marker-'+side+'="url(#'+prefix+'-'+k+')"':"";
    const label=(v,p,offset={},align="middle")=>v?'<text x="'+(p.x+(offset.x??0))+'" y="'+(p.y+(offset.y??0))+'" text-anchor="'+align+'" font-size="12" fill="#26374a" stroke="white" stroke-width="3" paint-order="stroke">'+esc(v)+'</text>':"";
    const endMarker=e=>e.navigability==="navigable"?"arrow":e.navigability==="non-navigable"?"cross":null;
    const branches=branchGeometry(visible,view);
    const lines=branches.trunks.map(t=>'<g data-bdd-branch="'+esc(t.id)+'"><path d="'+path(t.points)+'" fill="none" stroke="#26374a" stroke-width="1.5"'+(t.kind==="generalization"?marker("triangle","end"):marker(t.kind==="composition"?"filled":"hollow","start"))+'/></g>');
    for(const r of visible){
      const grouped=branches.result.get(r.id);
      const pts=grouped?.full??route(r,visible,view);if(!pts)continue;
      const [a,b]=r.ends,first=pts[0],last=pts.at(-1);
      const near=(p,q)=>{const dx=q.x-p.x,dy=q.y-p.y,n=Math.hypot(dx,dy)||1;return {x:p.x+dx/n*25,y:p.y+dy/n*25-9};};
      const offsets=view.links?.[r.id]?.labelOffsets??{};
      const mid={x:(pts[Math.floor((pts.length-1)/2)].x+pts[Math.ceil((pts.length-1)/2)].x)/2,y:(pts[Math.floor((pts.length-1)/2)].y+pts[Math.ceil((pts.length-1)/2)].y)/2-12};
      const start=r.kind==="composition"?"filled":r.kind==="aggregation"?"hollow":r.kind==="containment"?"plus":endKinds.includes(r.kind)?endMarker(a):null;
      const end=r.kind==="generalization"||r.kind==="realization"?"triangle":r.kind==="dependency"?"arrow":r.kind==="required-interface"?(compactInterfaces?"socket":"arrow"):r.kind==="provided-interface"?(compactInterfaces?"circle":"triangle"):endKinds.includes(r.kind)?endMarker(b):null;
      const dash=["dependency","realization","required-interface"].includes(r.kind)?' stroke-dasharray="6 4"':"";
      const mult=e=>e.lower===e.upper?String(e.lower):e.lower+".."+e.upper;
      const semantic=endKinds.includes(r.kind);
      const firstLabel=near(first,pts[1]),lastLabel=near(last,pts.at(-2));
      let content=(interactive?'<path d="'+path(grouped?.branch??pts)+'" fill="none" stroke="transparent" stroke-width="14" pointer-events="stroke"/>':"")+'<path d="'+path(grouped?.branch??pts)+'" fill="none" stroke="#26374a" stroke-width="1.5"'+dash+marker(grouped?.shared===0?null:start,"start")+marker(grouped?.shared===1?null:end,"end")+'/>';
      if(semantic){
        content+=label(a.role,firstLabel,offsets[a.id+":role"])+label(mult(a),{x:firstLabel.x,y:firstLabel.y+23},offsets[a.id+":multiplicity"])+label(b.role,lastLabel,offsets[b.id+":role"])+label(mult(b),{x:lastLabel.x,y:lastLabel.y+23},offsets[b.id+":multiplicity"]);
        for(const [e,p,q] of [[a,first,pts[1]],[b,last,pts.at(-2)]])if(e.ownerId===e.classifierId){const dot=near(p,q);content+='<circle cx="'+dot.x+'" cy="'+(dot.y+9)+'" r="3" fill="#26374a"/>';}
      }
      const interfaceLabel=["required-interface","provided-interface"].includes(r.kind)?byId.get(b.classifierId)?.name:"";
      content+=label([r.stereotype?"«"+r.stereotype+"»":"",r.name,interfaceLabel].filter(Boolean).join(" "),mid,offsets.name);
      for(const [index,f] of (r.itemFlows??[]).entries()){
        const arrow=f.sourceEndId===a.id?"▶":"◀";
        const names=f.conveyedTypeIds.map(t=>byId.get(t)?.name??t).join(", ");
        content+=label(arrow+" "+names,{x:mid.x,y:mid.y-17*(index+1)},offsets[f.id]);
      }
      if(r.associationBlockId&&view.boxes[r.associationBlockId]){
        const box=view.boxes[r.associationBlockId];content+='<path d="'+path([mid,anchor(box,mid)])+'" stroke="#26374a" fill="none" stroke-dasharray="3 3"/>';
      }
      lines.push('<g data-bdd-relationship="'+esc(r.id)+'"'+(interactive?' role="button" tabindex="0" aria-label="'+esc(r.name||r.kind)+'"':"")+'>'+content+'</g>');
    }
    for(const s of sets){const members=visible.filter(r=>s.relationshipIds.includes(r.id));if(members.length){const p=route(members[0],visible,view)?.at(-1);if(p)lines.push(label(s.name+" {"+(s.disjoint?"disjoint":"overlapping")+", "+(s.complete?"complete":"incomplete")+"}",{x:p.x+16,y:p.y-16},{},"start"));}}
    return defs(prefix)+lines.join("");
  }
  function renderSvg(records,definitions,view,options={}){
    const hidden=new Set(view.hidden??[]);
    const boxes=definitions.filter(d=>view.boxes[d.id]&&!hidden.has(d.id)).map(d=>({d,b:view.boxes[d.id]}));
    const points=boxes.flatMap(({b})=>[{x:b.x,y:b.y},{x:b.x+b.width,y:b.y+b.height}]);
    const visible=records.filter(r=>!hidden.has(r.id)&&r.ends.every(e=>!hidden.has(e.classifierId)));
    const branches=branchGeometry(visible,view);
    for(const r of visible)points.push(...(branches.result.get(r.id)?.full??route(r,visible,view)??[]));
    for(const link of Object.values(view.links??{}))for(const offset of Object.values(link.labelOffsets??{})){if(point(offset)&&points.length){const xs=points.map(p=>p.x),ys=points.map(p=>p.y);points.push({x:Math.min(...xs)+Math.min(0,offset.x),y:Math.min(...ys)+Math.min(0,offset.y)},{x:Math.max(...xs)+Math.max(0,offset.x),y:Math.max(...ys)+Math.max(0,offset.y)});}}
    if(!points.length)points.push({x:0,y:0},{x:100,y:100});
    const x=Math.min(...points.map(p=>p.x))-90,y=Math.min(...points.map(p=>p.y))-90,w=Math.max(Math.max(...points.map(p=>p.x))-x+90,options.frame?options.frame.length*8+48:0),h=Math.max(...points.map(p=>p.y))-y+90;
    const nodes=boxes.map(({d,b})=>'<g data-bdd-block="'+esc(d.id)+'" transform="translate('+b.x+' '+b.y+')"><rect width="'+b.width+'" height="'+b.height+'" fill="white" stroke="#26374a"/><text x="'+b.width/2+'" y="22" text-anchor="middle" font-size="13">«'+esc(d.kind??"block")+'»</text><text x="'+b.width/2+'" y="43" text-anchor="middle" font-size="15" font-weight="bold"'+(d.abstract?' font-style="italic"':'')+'>'+esc(d.name)+'</text>'+((d.lines??[]).length?'<line x1="0" x2="'+b.width+'" y1="58" y2="58" stroke="#26374a"/>'+d.lines.map((line,i)=>line.startsWith("— ")&&line.endsWith(" —")?'<line x1="0" x2="'+b.width+'" y1="'+(64+18*i)+'" y2="'+(64+18*i)+'" stroke="#b7c2ce"/><text x="'+b.width/2+'" y="'+(78+18*i)+'" font-size="11" text-anchor="middle">'+esc(line.slice(2,-2))+'</text>':'<text x="14" y="'+(78+18*i)+'" font-size="13">'+esc(line)+'</text>').join(""):"")+'</g>').join("");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[x,y,w,h].join(" ")+'" width="'+w+'" height="'+h+'" font-family="sans-serif">'+(options.frame?'<rect x="'+(x+8)+'" y="'+(y+8)+'" width="'+(w-16)+'" height="'+(h-16)+'" fill="none" stroke="#26374a"/><text x="'+(x+22)+'" y="'+(y+32)+'" font-size="14" font-weight="bold">'+esc(options.frame)+'</text>':'')+renderRelationships(records,definitions,view,options)+nodes+'</svg>';
  }
  function exportSvg(records,definitions,view,options={}){return renderSvg(records,definitions,view,{...options,interactive:false});}
  function migrateV1(doc){
    if(doc.version!==1||!Array.isArray(doc.blocks)||!Array.isArray(doc.relationships))fail("Expected legacy BDD");
    const definitions=doc.blocks.map(b=>({id:b.id,name:b.name,kind:"block",lines:String(b.values??"").split(/\r?\n/).filter(Boolean),legacyValues:b.values??""}));
    let records=[];for(const r of doc.relationships)records=addRelationship(records,definitions,{id:r.id,kind:r.kind,source:r.source,target:r.target,name:r.label});
    const initial=freshView(definitions);
    for(const b of doc.blocks)initial.boxes[b.id]={...initial.boxes[b.id],x:b.x,y:b.y};
    return {definitions,records,view:initial,sets:[]};
  }
  return {kinds,makeEnd,validate,addRelationship,editRelationship,editEnd,validateSets,freshView,editView,route,branchGeometry,readSnapshot,renderRelationships,renderSvg,exportSvg,migrateV1};
}
export const engine = makeRelationshipEngine();
