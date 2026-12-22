const test=require('node:test'),assert=require('node:assert/strict');
const {lookup,matches,missions,trace,solved}=require('./model');
test('longest matching prefix beats default even when blackholed',()=>assert.equal(lookup('198.51.100.10',[{cidr:'0.0.0.0/0',via:'nat'},{cidr:'198.51.100.0/24',via:'blackhole'}]).via,'blackhole'));
test('CIDR boundaries',()=>{assert.equal(matches('10.0.255.255','10.0.0.0/16'),true);assert.equal(matches('10.1.0.0','10.0.0.0/16'),false);assert.throws(()=>matches('999.1.2.3','0.0.0.0/0'));});
test('each puzzle starts broken and can be solved with its intended repair',()=>{
  const repairs=[{route:'nat'},{sg:true},{returnAcl:true},{blackhole:false},{nat:true}];
  missions.forEach((m,i)=>{assert.equal(solved(m),false);assert.equal(solved({...m,...repairs[i]}),true);});
});
test('private source cannot use internet gateway directly',()=>assert.equal(trace(missions[0]).at(-1).name,'Gateway'));
