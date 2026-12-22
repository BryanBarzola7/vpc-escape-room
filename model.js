// Toy IPv4 VPC. A packet must satisfy routing, gateway and policy checks.
function ipv4(s) {
  const parts=s.split('.');
  if(parts.length!==4||parts.some(p=>!/^\d{1,3}$/.test(p)||+p>255))throw Error('Invalid IPv4 address');
  return parts.reduce((n,p)=>(n*256+Number(p))>>>0,0);
}
function matches(address,cidr) {
  const [network,bits,...extra]=cidr.split('/');
  if(extra.length||!/^\d{1,2}$/.test(bits)||+bits>32)throw Error('Invalid CIDR');
  const mask=+bits===0?0:(0xffffffff << (32-Number(bits)))>>>0;
  return (ipv4(address)&mask)===(ipv4(network)&mask);
}
function lookup(address,routes) {
  return routes.filter(r=>matches(address,r.cidr)).sort((a,b)=>+b.cidr.split('/')[1]-+a.cidr.split('/')[1])[0]??null;
}
const missions=[
  {name:'Private server cannot fetch updates',target:'198.51.100.10',port:443,sourcePublic:false,route:'igw',nat:true,sg:true,acl:true,returnAcl:true,blackhole:false},
  {name:'The database is unreachable',target:'10.0.2.10',port:5432,sourcePublic:false,route:'nat',nat:true,sg:false,acl:true,returnAcl:true,blackhole:false},
  {name:'HTTPS connects but replies disappear',target:'198.51.100.10',port:443,sourcePublic:false,route:'nat',nat:true,sg:true,acl:true,returnAcl:false,blackhole:false},
  {name:'One destination is blackholed',target:'198.51.100.10',port:443,sourcePublic:false,route:'nat',nat:true,sg:true,acl:true,returnAcl:true,blackhole:true},
  {name:'NAT gateway lost its uplink',target:'198.51.100.10',port:443,sourcePublic:false,route:'nat',nat:false,sg:true,acl:true,returnAcl:true,blackhole:false}
];
function trace(config) {
  const routes=[{cidr:'10.0.0.0/16',via:'local'}];
  if(config.route!=='none')routes.push({cidr:'0.0.0.0/0',via:config.route});
  if(config.blackhole)routes.push({cidr:'198.51.100.0/24',via:'blackhole'});
  const result=[];
  const step=(name,ok,detail)=>{result.push({name,ok,detail});return ok;};
  const route=lookup(config.target,routes);
  if(!step('Route table',!!route&&route.via!=='blackhole',route?route.cidr+' → '+route.via:'No matching route'))return result;
  if(!step('Gateway',route.via==='local'||(route.via==='igw'?config.sourcePublic:config.nat),route.via==='local'?'Within the VPC':route.via==='igw'?'Internet gateway requires a public IPv4 mapping':'NAT gateway needs a working internet-facing path'))return result;
  if(!step('Security groups',config.sg,'Outbound client and inbound destination rule for TCP '+config.port+'; reply is stateful'))return result;
  if(!step('Outbound network ACL',config.acl,'Stateless allow rule for TCP '+config.port))return result;
  step('Return network ACL',config.returnAcl,'Stateless reply rule for ephemeral destination port 49152');
  return result;
}
function solved(config){const r=trace(config);return r.length===5&&r.every(s=>s.ok);}
if(typeof module!=='undefined')module.exports={ipv4,matches,lookup,trace,solved,missions};
