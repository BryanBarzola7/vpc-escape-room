const $=id=>document.getElementById(id);
const fields=['blackhole','nat','sg','acl','returnAcl'];
let index=0,checks=0;
const victories=new Set();
function config(){return {...missions[index],route:$('route').value,...Object.fromEntries(fields.map(id=>[id,$(id).checked]))};}
function load(){
 const m=missions[index];checks=0;
 $('mission').textContent=m.name;
 $('progress').textContent='Incident '+(index+1)+' of '+missions.length;
 $('target').textContent='10.0.1.5 → '+m.target+':'+m.port+' (TCP)';
 $('route').value=m.route;
 fields.forEach(id=>$(id).checked=m[id]);
 $('trace').textContent='Run the trace to find the first failure.';
 $('next').disabled=true;
 score();
}
function score(){$('score').textContent=victories.size+'/'+missions.length+' fixed';}
$('run').onclick=()=>{
 const c=config(),r=trace(c);checks++;
 $('trace').replaceChildren();
 for(const s of r){
  const row=document.createElement('div');row.className='step'+(s.ok?' ok':'');
  row.textContent=(s.ok?'PASS  ':'BLOCK  ')+s.name;
  const detail=document.createElement('span');detail.textContent=s.detail;row.append(detail);$('trace').append(row);
 }
 if(solved(c)){
  victories.add(index);score();
  const message=document.createElement('p');message.textContent='Connection restored in '+checks+' trace'+(checks===1?'':'s')+'.';$('trace').append(message);
  $('next').disabled=index===missions.length-1;
 }
};
$('next').onclick=()=>{if(index<missions.length-1){index++;load();}};
$('reset').onclick=load;
for(const id of ['route',...fields])$(id).onchange=()=>{$('trace').textContent='Configuration changed. Run the trace again.';$('next').disabled=true;};
load();
