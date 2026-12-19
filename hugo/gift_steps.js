// Generated from Winter Games XMas update and draw routines.
export const tables={"4567228": "AAAAACU2aQAAAAAABQAAAAUAAAAFAAAABAAAAAQAAAADAAAAAgAAAAEAAAAAAAAAAwAAAAYAAAAIAAAACwAAAA0AAAAOAAAADwAAAA8AAAAPAAAADgAAAA0AAAALAAAACAAAAAYAAAADAAAAAAAAAAAAAAC+////w////8n////Q////2P///+D////i////4////+P////j////4////+P////j////4////+L////g////2P///9D////J////w////77///8AAAAA3P///+H////l////6v///+/////0////8/////L////z////9P////P////0////8/////T////0////9P////T////0////9P////T////0////9P////T////0////9P////T////y////7////+v////m////4P///9n///8BAAAAAQAAAAIAAAACAAAAAwAAAAMAAAAEAAAABAAAAAUAAAAFAAAABgAAAAYAAAAHAAAABwAAAAAAAAAAAAAAAQAAAAEAAAACAAAAAgAAAAMAAAADAAAABAAAAAQAAAAFAAAABQAAAAYAAAAGAAAABwAAAAcAAAAIAAAACAAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAJAAAACQAAAAkAAAAIAAAACAAAAAcAAAAHAAAAAAAAAAAAAAD+/////v///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7////+////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==", "4504868": "AAAAAM3MLEDNzCzAAACgQwAAyMIAANxCAADwQbjWRAA=", "4395532": "fBFDAAcSQwDyEEMA8hBDAAsRQwAvEUMA", "4397136": "gRJDAJ8XQwAeFUMAOhZDAHIUQwByFEMA", "4397880": "nBlDAL0aQwBNGkMAhRpDANcZQwASGkMA", "4398488": "2BxDAMIcQwDuHEMABB1DAJCQkJCQkJCQ", "4399908": "yyBDAIUgQwCQIEMAmyBDAIUgQwA=", "4400844": "jyRDAOElQwCBJkMA7yRDAA=="}
export function steps(host){
const v=new DataView(new ArrayBuffer(0x530000)),bytes=new Uint8Array(v.buffer),p=0x500000
for(const [off,str] of Object.entries(tables))bytes.set(Uint8Array.from(atob(str),c=>c.charCodeAt(0)),Number(off))
const R1=i=>v.getUint8(i),R2=i=>v.getUint16(i,true),R4=i=>v.getInt32(i,true),F4=i=>v.getFloat32(i,true),F8=i=>v.getFloat64(i,true)
const W1=(i,x)=>v.setUint8(i,x),W2=(i,x)=>v.setUint16(i,x,true),W4=(i,x)=>v.setInt32(i,x,true),P4=(i,x)=>v.setFloat32(i,x,true)
let eax=0,ebx=0,ecx=0,edx=0,esi=0,edi=0,ebp=0,esp=0x520000,z=0,L,B,tmp,cf=false,fw=0,fp=[]
const push=x=>W4(esp-=4,x),pop=()=>R4((esp+=4)-4),ret=n=>{let x=pop();esp+=n;return x}
// XMas configuration from 0x42f520. Distances are relative to sprite origins.
const params={0x45b964:20,0x45b958:48,0x45b94c:0,0x45b940:200,0x45b934:70,0x45b928:-10,0x45b918:-150,0x45b90c:230,0x45b8fc:312}
W4(p,0x100)
for(let i=8;i<=24;i+=4)W4(0x100+i,i)
for(let i=0x134;i<=0x148;i+=4)W4(p+i,-1)
for(let [k,n] of Object.entries({0x60:2,0x64:3,0x68:1,0x98:1,0xac:-2,0xd0:0x501000,0x128:0x502000,0x17c:1}))W4(p+Number(k),n)
P4(p+0x74,-150)
const objects={}
for(const offset of host.assets){
 const id=0x510000+offset*4
 W4(p+offset,id);W4(id,0x100)
 objects[id]={offset,x:0,y:0}
}
// Only handle the original drawing, sound, random and numeric calls.
function service(pc){
 if(pc===0x440040){eax=Math.trunc(fp.shift());return ret(0)}
 if(pc===0x43ff40){eax=host.random();return ret(0)}
 if(pc===24){eax=params[R4(esp+4)];return ret(4)}
 const o=objects[ecx],a=R4(esp+4)
 if(!o)throw Error('Winter Games call '+pc.toString(16)+' '+ecx.toString(16)+' '+R4(esp).toString(16))
 if(pc===12){
  if(host.sound(o.offset))return ret(4)
  o.x=a;o.y=R4(esp+8);return ret(8)
 }
 if(pc===8){host.paint(o.offset,a,o.x,o.y);return ret(o.offset===0xcc?0:4)}
 if(pc===16||pc===20){host.audio(o.offset,pc===20?-1:a);return ret(pc===20?0:4)}
 throw Error('Winter Games method '+pc)
}
const read=i=>R4(p+i)
// The update order includes the cart, packets, conveyor, character and candle.
function step(dir){
 W1(0x4af953,dir<0);W1(0x4af955,dir>0)
 W4(p+0x38,read(0x38)+1)
 for(let pc of [0x431230,0x431260,0x431b50,0x431e40,0x432450,0x431250,0x431870,0x431db0,0x431980,0x432050,0x431050]){
  ecx=p;push(0)
  for(let n=0;pc;n++){
   if(n>5000)throw Error('Winter Games frame')
   pc=blocks[pc]?blocks[pc]():service(pc)
  }
  if(esp!==0x520000)throw Error('Winter Games stack '+esp.toString(16))
 }
 return read(0x60)===4
}
step.read=read

const blocks={
4395088(){
push(ebx);
push(ebp);
push(esi);
esi=(ecx)|0;
push(edi);
eax=(R4(esi+0x17c))|0;
cf=false;z=(eax&(eax))|0;;
return z===0?0x4310dc:4395104;
},
4395104(){
eax=(R4(esi))|0;
push(0x45b964);
tmp=R4(eax+0x18);push(4395114);return tmp;
},
4395114(){
ecx=(eax)|0;
eax=(R4(esi+0x12c))|0;
eax=(eax+eax*2)|0;
cf=false;z=(eax<<(3))|0;eax=(z)|0;;
edx=eax>>31;
L=edx*4294967296+(eax>>>0);B=ecx;edx=(L%B)|0;eax=L/B|0;
ebp=(eax)|0;
eax=(eax&-256)|(((R1(esi+0x38))&255)<<0);
cf=false;z=(ebp<<(2))|0;ebp=(z)|0;;
cf=false;z=(((eax>>>0)&255)&(1))|0;z=z<<24;
return z===0?0x431097:4395143;
},
4395143(){
edx=(R4(esi+0x174))|0;
z=(edx+(1))|0;edx=(z)|0;;
cf=false;z=(edx&(3))|0;edx=(z)|0;;
W4(esi+0x174,edx);
return 4395159},
4395159(){
edi=(R4(esi+0x174))|0;
ecx=(R4(esi+0x484))|0;
edx=(R4(esi+0x480))|0;
ebx=(ebp)|0;
cf=false;z=(ebx+(edi))|0;ebx=(z)|0;;
edi=(R4(esi+0x488))|0;
push(ecx);
push(edx);
eax=(R4(edi))|0;
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4395196);return tmp;
},
4395196(){
eax=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(eax+8);push(4395204);return tmp;
},
4395204(){
L=ebp;B=0x60;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4310dc:4395209;
},
4395209(){
L=R4(esi+0x174);B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4310dc:4395218;
},
4395218(){
W4(esi+0x17c,0);
return 4395228},
4395228(){
eax=(R4(esi+0x94))|0;
L=eax;B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x431207:4395243;
},
4395243(){
return R4(eax*4+0x43120c);
},
4395250(){
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x48c))|0;
push(eax);
eax=(R4(esi+0x480))|0;
edx=(R4(ecx))|0;
push(eax);
tmp=R4(edx+0xc);push(4395275);return tmp;
},
4395275(){
edi=(R4(esi+0x48c))|0;
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4395302);return tmp;
},
4395302(){
edx=(R4(edi))|0;
push(2);
return 0x4311de;
},
4395311(){
edi=(R4(esi+0x48c))|0;
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4395338);return tmp;
},
4395338(){
edx=(R4(edi))|0;
push(0);
ecx=(edi)|0;
tmp=R4(edx+8);push(4395347);return tmp;
},
4395347(){
edi=(R4(esi+0x48c))|0;
ecx=(R4(esi+0x484))|0;
edx=(R4(esi+0x480))|0;
push(ecx);
eax=(R4(edi))|0;
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4395374);return tmp;
},
4395374(){
eax=(R4(edi))|0;
push(3);
ecx=(edi)|0;
tmp=R4(eax+8);push(4395383);return tmp;
},
4395383(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(0);
},
4395388(){
eax=(R4(esi+0x98))|0;
cf=(eax>>>0)<(0>>>0);z=(eax-(0))|0;eax=(z)|0;;
return z===0?0x4311b9:4395399;
},
4395399(){
z=(eax-(1))|0;eax=(z)|0;;
return z===0?0x4311bf:4395402;
},
4395402(){
z=(eax-(1))|0;eax=(z)|0;;
return z!==0?0x431207:4395405;
},
4395405(){
edi=(R4(esi+0x48c))|0;
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4395432);return tmp;
},
4395432(){
edx=(R4(edi))|0;
push(0);
ecx=(edi)|0;
tmp=R4(edx+8);push(4395441);return tmp;
},
4395441(){
L=R4(esi+0x60);B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431207:4395447;
},
4395447(){
return 0x4311e3;
},
4395449(){
L=R4(esi+0x60);B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4311e3:4395455;
},
4395455(){
edi=(R4(esi+0x48c))|0;
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4395482);return tmp;
},
4395482(){
edx=(R4(edi))|0;
push(0);
return 4395486},
4395486(){
ecx=(edi)|0;
tmp=R4(edx+8);push(4395491);return tmp;
},
4395491(){
edi=(R4(esi+0x48c))|0;
ecx=(R4(esi+0x484))|0;
edx=(R4(esi+0x480))|0;
push(ecx);
eax=(R4(edi))|0;
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4395518);return tmp;
},
4395518(){
eax=(R4(edi))|0;
push(1);
ecx=(edi)|0;
tmp=R4(eax+8);push(4395527);return tmp;
},
4395527(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(0);
},
4395568(){
eax=(R4(ecx+0x40))|0;
z=(eax+(1))|0;eax=(z)|0;;
L=eax;B=9;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(ecx+0x40,eax);
return z!==0?0x431243:4395580;
},
4395580(){
W4(ecx+0x40,0);
return 4395587},
4395587(){
return ret(0);
},
4395600(){
eax=(ecx)|0;
ecx=(R4(eax+0x44))|0;
eax=(R4(eax+0x40))|0;
push(eax);
edx=(R4(ecx))|0;
tmp=R4(edx+8);push(4395614);return tmp;
},
4395614(){
return ret(0);
},
4395616(){
push(ecx);
push(ebx);
push(ebp);
push(esi);
esi=(ecx)|0;
ebp=(5)|0;
push(edi);
eax=(R4(esi+0x94))|0;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x43184a:4395642;
},
4395642(){
return R4(eax*4+0x431850);
},
4395649(){
eax=(eax&-256)|(((R1(0x4af953))&255)<<0);
ebx=(ebx&-256)|(((R1(0x4af955))&255)<<0);
cf=false;z=(((eax>>>0)&255)&(((eax>>>0)&255)))|0;z=z<<24;
return z===0?0x431298:4395664;
},
4395664(){
cf=false;z=(((ebx>>>0)&255)&(((ebx>>>0)&255)))|0;z=z<<24;
return z!==0?0x43184a:4395672;
},
4395672(){
ecx=(ecx&-256)|(((R1(0x4afa53))&255)<<0);
edx=(edx&-256)|(((R1(0x4afa55))&255)<<0);
cf=false;z=(((ecx>>>0)&255)&(((ecx>>>0)&255)))|0;z=z<<24;
return z===0?0x4312b0:4395688;
},
4395688(){
cf=false;z=(((edx>>>0)&255)&(((edx>>>0)&255)))|0;z=z<<24;
return z!==0?0x43184a:4395696;
},
4395696(){
cf=false;z=(((eax>>>0)&255)&(((eax>>>0)&255)))|0;z=z<<24;
edi=(3)|0;
return z!==0?0x431347:4395709;
},
4395709(){
cf=false;z=(((ecx>>>0)&255)&(((ecx>>>0)&255)))|0;z=z<<24;
return z!==0?0x431347:4395717;
},
4395717(){
cf=false;z=(((ebx>>>0)&255)&(((ebx>>>0)&255)))|0;z=z<<24;
return z!==0?0x4312d1:4395721;
},
4395721(){
cf=false;z=(((edx>>>0)&255)&(((edx>>>0)&255)))|0;z=z<<24;
return z===0?0x4313bc:4395729;
},
4395729(){
L=R4(esi+0x98);B=2;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4312ef:4395738;
},
4395738(){
W4(esi+0x9c,0);
W4(esi+0x94,ebp);
return 0x4313bc;
},
4395759(){
L=R4(esi+0x60);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4313bc:4395768;
},
4395768(){
eax=(R4(esi+0xd8))|0;
cf=false;z=(ecx^(ecx))|0;ecx=(z)|0;;
L=eax;B=ecx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x9c,ecx);
W4(esi+0x94,edi);
return z<=0?0x4313bc:4395796;
},
4395796(){
eax=(R4(esi+0xd0))|0;
return 4395802},
4395802(){
eax=(R4(eax+ecx*4))|0;
W4(eax+0x20,0);
eax=(R4(esi+0xd0))|0;
edx=(R4(eax+ecx*4))|0;
ebx=(R4(edx+0x24))|0;
cf=false;z=(ebx&(ebx))|0;;
return z!==0?0x43133a:4395828;
},
4395828(){
z=(R4(esi+0xa0)+(1))|0;W4(esi+0xa0,z);;
return 4395834},
4395834(){
edx=(R4(esi+0xd8))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
L=ecx;B=edx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x43131a:4395845;
},
4395845(){
return 0x4313bc;
},
4395847(){
eax=(R4(esi+0x98))|0;
cf=false;z=(eax&(eax))|0;;
return z===0?0x431367:4395857;
},
4395857(){
W4(esi+0x9c,0);
W4(esi+0x94,4);
return 0x4313bc;
},
4395879(){
eax=(R4(esi+0x60))|0;
edx=(1)|0;
L=eax;B=edx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4313bc:4395891;
},
4395891(){
eax=(R4(esi+0xd8))|0;
cf=false;z=(ecx^(ecx))|0;ecx=(z)|0;;
L=eax;B=ecx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x9c,ecx);
W4(esi+0x94,2);
return z<=0?0x4313bc:4395919;
},
4395919(){
eax=(R4(esi+0xd0))|0;
return 4395925},
4395925(){
eax=(R4(eax+ecx*4))|0;
W4(eax+0x20,edx);
eax=(R4(esi+0xd0))|0;
ebx=(R4(eax+ecx*4))|0;
ebp=(R4(ebx+0x24))|0;
cf=false;z=(ebp&(ebp))|0;;
return z!==0?0x4313b1:4395947;
},
4395947(){
z=(R4(esi+0xa0)+(1))|0;W4(esi+0xa0,z);;
return 4395953},
4395953(){
ebx=(R4(esi+0xd8))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
L=ecx;B=ebx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x431395:4395964;
},
4395964(){
L=R4(esi+0xd8);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z>=0?0x431456:4395976;
},
4395976(){
eax=(R4(esi+0x98))|0;
cf=(eax>>>0)<(0>>>0);z=(eax-(0))|0;eax=(z)|0;;
return z===0?0x4313e7:4395987;
},
4395987(){
z=(eax-(1))|0;eax=(z)|0;;
return z===0?0x4313e0:4395990;
},
4395990(){
z=(eax-(1))|0;eax=(z)|0;;
return z!==0?0x4313eb:4395993;
},
4395993(){
ebx=(2)|0;
return 0x4313ef;
},
4396000(){
ebx=(1)|0;
return 0x4313ef;
},
4396007(){
cf=false;z=(ebx^(ebx))|0;ebx=(z)|0;;
return 0x4313ef;
},
4396011(){
ebx=(R4(esp+0x10))|0;
return 4396015},
4396015(){
edx=(R4(esi))|0;
push(0x45b964);
ecx=(esi)|0;
cf=false;z=(ebp^(ebp))|0;ebp=(z)|0;;
tmp=R4(edx+0x18);push(4396029);return tmp;
},
4396029(){
cf=false;z=(eax&(eax))|0;;
return z<=0?0x43184a:4396037;
},
4396037(){
cf=false;z=(edi^(edi))|0;edi=(z)|0;;
return 4396039},
4396039(){
edx=(R4(esi+0x128))|0;
eax=(edi)|0;
cf=false;z=(eax+(edx))|0;eax=(z)|0;;
L=R4(eax+0x28);B=2;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43143c:4396055;
},
4396055(){
L=R4(eax+0x10);B=ebx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43143c:4396060;
},
4396060(){
L=R4(eax+4);B=-0x10;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<=0?0x43143c:4396066;
},
4396066(){
W4(esi+0xd4,eax);
W4(esi+0x94,1);
W4(esi+0x9c,0);
return 4396092},
4396092(){
eax=(R4(esi))|0;
push(0x45b964);
ecx=(esi)|0;
z=(ebp+(1))|0;ebp=(z)|0;;
cf=false;z=(edi+(0x2c))|0;edi=(z)|0;;
tmp=R4(eax+0x18);push(4396108);return tmp;
},
4396108(){
L=ebp;B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x431407:4396112;
},
4396112(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396118(){
ecx=(R4(esi+0x38))|0;
cf=false;z=(ecx&(7))|0;ecx=(z)|0;;
L=((ecx>>>0)&255);B=7;cf=(L>>>0)<(B>>>0);z=(L<<24)-(B<<24);
return z!==0?0x43184a:4396133;
},
4396133(){
cf=false;z=(R4(esi+0x9c)^(1))|0;W4(esi+0x9c,z);;
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396146(){
ecx=(R4(esi+0x9c))|0;
L=ecx;B=7;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4314f0:4396157;
},
4396157(){
ecx=(eax)|0;
ebx=(R4(esi+0xa8))|0;
cf=(ecx>>>0)<(4>>>0);z=(ecx-(4))|0;ecx=(z)|0;;
cf=false;z=(edx^(edx))|0;edx=(z)|0;;
cf=(ecx!==0);z=(-ecx)|0;ecx=(z)|0;;
z=(ecx-(ecx)-Number(cf))|0;ecx=(z)|0;;
W4(esi+0x9c,edx);
cf=false;z=(ecx&(0x60))|0;ecx=(z)|0;;
cf=false;z=(ecx+(-0x30))|0;ecx=(z)|0;;
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(R4(esi+0x98))|0;
cf=(ecx>>>0)<(edx>>>0);z=(ecx-(edx))|0;ecx=(z)|0;;
W4(esi+0xa8,ebx);
return z===0?0x4314da:4396204;
},
4396204(){
z=(ecx-(1))|0;ecx=(z)|0;;
return z===0?0x4314be:4396207;
},
4396207(){
z=(ecx-(1))|0;ecx=(z)|0;;
return z===0?0x4314da:4396210;
},
4396210(){
W4(esi+0x94,edx);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396222(){
cf=(eax>>>0)<(4>>>0);z=(eax-(4))|0;eax=(z)|0;;
W4(esi+0x94,edx);
cf=(eax!==0);z=(-eax)|0;eax=(z)|0;;
z=(eax-(eax)-Number(cf))|0;eax=(z)|0;;
cf=false;z=(eax&(2))|0;eax=(z)|0;;
W4(esi+0x98,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396250(){
W4(esi+0x98,1);
W4(esi+0x94,edx);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396272(){
cf=false;z=(R1(esi+0x38)&(1))|0;z=z<<24;
return z===0?0x43184a:4396282;
},
4396282(){
eax=(ecx+1)|0;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x9c,eax);
return z!==0?0x43184a:4396299;
},
4396299(){
ecx=(R4(esi+0xe0))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4396312);return tmp;
},
4396312(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396318(){
eax=(R4(esi+0x9c))|0;
L=eax;B=0x10;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43153d:4396329;
},
4396329(){
cf=false;z=(eax^(eax))|0;eax=(z)|0;;
W4(esi+0x9c,eax);
W4(esi+0x94,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396349(){
cf=false;z=(R1(esi+0x38)&(1))|0;z=z<<24;
return z===0?0x43184a:4396359;
},
4396359(){
ecx=(R4(esi+0xd8))|0;
cf=false;z=(edi^(edi))|0;edi=(z)|0;;
L=ecx;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431793:4396375;
},
4396375(){
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4315c5:4396380;
},
4396380(){
L=eax;B=8;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431793:4396389;
},
4396389(){
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax+8))|0;
W4(ecx,0xffffffe4);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx+8))|0;
W4(eax+4,0x26);
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx+8))|0;
W4(edx+0x28,ebp);
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax+8))|0;
W4(ecx+8,edi);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx+8))|0;
W4(eax+0x10,1);
eax=(R4(esi+0x9c))|0;
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+0xd8,edi);
W4(esi+0x9c,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396485(){
ecx=(R4(esi+0xe4))|0;
push(edi);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4396497);return tmp;
},
4396497(){
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax))|0;
W4(ecx,0xffffffe4);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx))|0;
W4(eax+4,0x26);
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx))|0;
W4(edx+0x28,ebp);
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax))|0;
W4(ecx+8,edi);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx))|0;
W4(eax+0x10,2);
eax=(R4(esi+0xd8))|0;
z=(eax-(1))|0;eax=(z)|0;;
W4(esi+0xd8,eax);
return z===0?0x431793:4396582;
},
4396582(){
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx+4))|0;
W4(edx,0xffffffe8);
return 0x43174d;
},
4396602(){
eax=(R4(esi+0x9c))|0;
L=eax;B=0x10;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431659:4396613;
},
4396613(){
cf=false;z=(eax^(eax))|0;eax=(z)|0;;
W4(esi+0x9c,eax);
W4(esi+0x94,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396633(){
cf=false;z=(R1(esi+0x38)&(1))|0;z=z<<24;
return z===0?0x43184a:4396643;
},
4396643(){
ecx=(R4(esi+0xd8))|0;
cf=false;z=(edi^(edi))|0;edi=(z)|0;;
L=ecx;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431793:4396659;
},
4396659(){
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4316e1:4396664;
},
4396664(){
L=eax;B=8;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431793:4396673;
},
4396673(){
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax+8))|0;
W4(ecx,0xa6);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx+8))|0;
W4(eax+4,0x26);
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx+8))|0;
W4(edx+0x28,ebp);
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax+8))|0;
W4(ecx+8,edi);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx+8))|0;
W4(eax+0x10,1);
eax=(R4(esi+0x9c))|0;
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+0xd8,edi);
W4(esi+0x9c,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396769(){
ecx=(R4(esi+0xe4))|0;
push(edi);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4396781);return tmp;
},
4396781(){
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax))|0;
W4(ecx,0xa6);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx))|0;
W4(eax+4,0x26);
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx))|0;
W4(edx+0x28,ebp);
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax))|0;
W4(ecx+8,edi);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx))|0;
W4(eax+0x10,2);
eax=(R4(esi+0xd8))|0;
z=(eax-(1))|0;eax=(z)|0;;
W4(esi+0xd8,eax);
return z===0?0x431793:4396862;
},
4396862(){
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx+4))|0;
W4(edx,0xa4);
return 4396877},
4396877(){
eax=(R4(esi+0xd0))|0;
ecx=(R4(eax+4))|0;
W4(ecx+4,0x24);
edx=(R4(esi+0xd0))|0;
eax=(R4(edx+4))|0;
W4(eax+0x28,ebp);
ecx=(R4(esi+0xd0))|0;
eax=(1)|0;
edx=(R4(ecx+4))|0;
W4(edx+8,eax);
ecx=(R4(esi+0xd0))|0;
edx=(R4(ecx+4))|0;
W4(edx+0x10,eax);
eax=(R4(esi+0xd8))|0;
z=(eax-(1))|0;eax=(z)|0;;
W4(esi+0xd8,eax);
return 4396947},
4396947(){
z=(R4(esi+0x9c)+(1))|0;W4(esi+0x9c,z);;
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4396959(){
L=R4(esi+0x9c);B=9;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4317f1:4396968;
},
4396968(){
ecx=(R4(esi+0xd8))|0;
edx=(R4(esi+0xd0))|0;
edi=(R4(esi+0xd4))|0;
cf=false;z=(eax^(eax))|0;eax=(z)|0;;
W4(esi+0x9c,eax);
W4(esi+0x94,eax);
W4(edx+ecx*4,edi);
edx=(R4(esi+0xd8))|0;
z=(edx+(1))|0;edx=(z)|0;;
ecx=(edx)|0;
W4(esi+0xd8,edx);
L=ecx;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43184a:4397023;
},
4397023(){
ecx=(R4(esi+0xe8))|0;
push(eax);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4397035);return tmp;
},
4397035(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4397041(){
eax=(R4(esi+0xd4))|0;
L=R4(eax+4);B=0xf;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x431804:4397053;
},
4397053(){
W4(eax+0x28,0);
return 4397060},
4397060(){
cf=false;z=(R1(esi+0x38)&(1))|0;z=z<<24;
return z===0?0x43184a:4397066;
},
4397066(){
ecx=(R4(esi+0x9c))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
eax=(ecx)|0;
W4(esi+0x9c,ecx);
L=eax;B=4;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43184a:4397086;
},
4397086(){
eax=(R4(esi+0xd4))|0;
L=R4(eax+0x24);B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43183d:4397098;
},
4397098(){
ecx=(R4(esi+0xf0))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4397111);return tmp;
},
4397111(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4397117(){
ecx=(R4(esi+0xec))|0;
push(0);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4397130);return tmp;
},
4397130(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4397168(){
cf=(esp>>>0)<(0xc>>>0);z=(esp-(0xc))|0;esp=(z)|0;;
push(ebx);
push(ebp);
push(esi);
push(edi);
edi=(ecx)|0;
cf=false;z=(esi^(esi))|0;esi=(z)|0;;
push(0x45b964);
W4(esp+0x18,esi);
eax=(R4(edi))|0;
W4(esp+0x1c,esi);
tmp=R4(eax+0x18);push(4397197);return tmp;
},
4397197(){
cf=false;z=(eax&(eax))|0;;
return z<=0?0x43194e:4397205;
},
4397205(){
W4(esp+0x10,esi);
return 4397209},
4397209(){
esi=(R4(edi+0x128))|0;
ecx=(R4(esp+0x10))|0;
cf=false;z=(esi+(ecx))|0;esi=(z)|0;;
L=R4(esi+0x28);B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431924:4397227;
},
4397227(){
eax=(R4(edi+0x484))|0;
ecx=(R4(esi+4))|0;
ebx=(R4(edi+0x8c))|0;
cf=false;z=(eax+(ecx))|0;eax=(z)|0;;
ecx=(R4(edi+0x480))|0;
ebp=(R4(esi+0x1c))|0;
edx=(R4(ebx))|0;
push(eax);
cf=false;z=(ecx+(R4(esi)))|0;ecx=(z)|0;;
push(ecx);
ecx=(ebx)|0;
tmp=R4(edx+0xc);push(4397264);return tmp;
},
4397264(){
edx=(R4(ebx))|0;
push(ebp);
ecx=(ebx)|0;
tmp=R4(edx+8);push(4397272);return tmp;
},
4397272(){
eax=(R4(esi+8))|0;
edx=(R4(esi+4))|0;
ecx=(eax)|0;
cf=false;z=(ecx>>(1))|0;ecx=(z)|0;;
cf=false;z=(edx+(ecx))|0;edx=(z)|0;;
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+8,eax);
eax=(R4(esi+0x20))|0;
cf=false;z=(eax&(eax))|0;;
eax=(R4(esi+0x10))|0;
W4(esi+4,edx);
return z===0?0x4318f7:4397301;
},
4397301(){
cf=(eax!==0);z=(-eax)|0;eax=(z)|0;;
return 4397303},
4397303(){
edx=(R4(esi))|0;
ecx=(R4(esp+0x14))|0;
cf=false;z=(edx+(eax))|0;edx=(z)|0;;
eax=(R4(esi+4))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
L=eax;B=0x82;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi,edx);
W4(esp+0x14,ecx);
return z<=0?0x431924:4397328;
},
4397328(){
ecx=(R4(edi+0x118))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4397341);return tmp;
},
4397341(){
W4(esi+0x28,0);
return 4397348},
4397348(){
esi=(R4(esp+0x18))|0;
ebx=(R4(esp+0x10))|0;
eax=(R4(edi))|0;
z=(esi+(1))|0;esi=(z)|0;;
cf=false;z=(ebx+(0x2c))|0;ebx=(z)|0;;
push(0x45b964);
ecx=(edi)|0;
W4(esp+0x1c,esi);
W4(esp+0x14,ebx);
tmp=R4(eax+0x18);push(4397380);return tmp;
},
4397380(){
L=esi;B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x431899:4397388;
},
4397388(){
cf=false;z=(esi^(esi))|0;esi=(z)|0;;
return 4397390},
4397390(){
L=R4(esp+0x14);B=esi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431966:4397396;
},
4397396(){
W4(edi+0xdc,1);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
cf=false;z=(esp+(0xc))|0;esp=(z)|0;;
return ret(0);
},
4397414(){
W4(edi+0xdc,esi);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
cf=false;z=(esp+(0xc))|0;esp=(z)|0;;
return ret(0);
},
4397440(){
push(ebx);
push(ebp);
push(esi);
esi=(ecx)|0;
push(edi);
eax=(R4(esi+0x94))|0;
L=eax;B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x431b14:4397461;
},
4397461(){
return R4(eax*4+0x431b38);
},
4397468(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397480);return tmp;
},
4397480(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397502);return tmp;
},
4397502(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xb0))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 0x431af3;
},
4397527(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397539);return tmp;
},
4397539(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397561);return tmp;
},
4397561(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xb4))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 0x431af3;
},
4397586(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397598);return tmp;
},
4397598(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397620);return tmp;
},
4397620(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xb8))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 0x431af3;
},
4397645(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397657);return tmp;
},
4397657(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397679);return tmp;
},
4397679(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xbc))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 0x431af3;
},
4397701(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397713);return tmp;
},
4397713(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397735);return tmp;
},
4397735(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xc0))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 0x431af3;
},
4397757(){
eax=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4397769);return tmp;
},
4397769(){
ecx=(R4(esi+0xac))|0;
edx=(R4(esi))|0;
ebx=(eax)|0;
push(0x45b958);
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4397791);return tmp;
},
4397791(){
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xc4))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
return 4397811},
4397811(){
ecx=(R4(esi+0x484))|0;
edx=(R4(edi))|0;
cf=false;z=(ecx+(ebx))|0;ecx=(z)|0;;
push(ecx);
ecx=(R4(esi+0x480))|0;
cf=false;z=(ecx+(eax))|0;ecx=(z)|0;;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4397836);return tmp;
},
4397836(){
edx=(R4(edi))|0;
push(ebp);
ecx=(edi)|0;
tmp=R4(edx+8);push(4397844);return tmp;
},
4397844(){
ecx=(R4(esi+0xcc))|0;
push(0xa9);
push(0x57);
eax=(R4(ecx))|0;
tmp=R4(eax+0xc);push(4397862);return tmp;
},
4397862(){
ecx=(R4(esi+0xcc))|0;
edx=(R4(ecx))|0;
tmp=R4(edx+8);push(4397873);return tmp;
},
4397873(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(0);
},
4397904(){
push(ecx);
push(esi);
esi=(ecx)|0;
push(edi);
cf=false;z=(edi^(edi))|0;edi=(z)|0;;
L=R4(esi+0xdc);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431d92:4397923;
},
4397923(){
eax=(R4(esi+0x94))|0;
L=eax;B=2;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431d92:4397938;
},
4397938(){
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431d92:4397947;
},
4397947(){
eax=(R4(esi+0x68))|0;
L=eax;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431ca6:4397958;
},
4397958(){
fp.unshift(F4(esi+0x6c));
L=fp[0];B=F4(0x44bd24);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(0x41))|0;z=z<<24;
return z===0?0x431b9e:4397974;
},
4397974(){
eax=(R4(esi+0x64))|0;
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431bbe:4397982;
},
4397982(){
fp.unshift(F4(esi+0x6c));
L=fp[0];B=F4(0x44bd24);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(1))|0;z=z<<24;
return z!==0?0x431c61:4398002;
},
4398002(){
eax=(R4(esi+0x64))|0;
L=eax;B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431c61:4398014;
},
4398014(){
L=R4(esi+0x158);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431c19:4398022;
},
4398022(){
fp.unshift(F4(esi+0x74));
L=eax;B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431bd6:4398030;
},
4398030(){
fp[0]=fp[0]-F4(0x44bd28);
return 0x431bdc;
},
4398038(){
fp[0]=fp[0]-F4(0x44bd2c);
return 4398044},
4398044(){
P4(esi+0x74,fp[0]);fp.shift();
fp.unshift(F4(esi+0x74));
L=fp[0];B=F4(0x44bd30);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(0x41))|0;z=z<<24;
return z===0?0x431c03:4398063;
},
4398063(){
fp.unshift(F4(esi+0x74));
L=fp[0];B=F4(0x44bd34);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(0x41))|0;z=z<<24;
return z===0?0x431d92:4398083;
},
4398083(){
ecx=(R4(esi+0x11c))|0;
eax=(R4(ecx))|0;
tmp=R4(eax+0x14);push(4398094);return tmp;
},
4398094(){
W4(esi+0x60,4);
edi=(pop())|0;
esi=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4398105(){
ecx=(R4(esi+0x11c))|0;
edx=(R4(ecx))|0;
tmp=R4(edx+0x14);push(4398116);return tmp;
},
4398116(){
eax=(R4(esi+0x64))|0;
edx=(R4(esi))|0;
push(0x45b940);
ecx=(esi)|0;
W4(esi+0x60,eax);
tmp=R4(edx+0x18);push(4398134);return tmp;
},
4398134(){
W4(esi+0x68,eax);
eax=(R4(esi+0x60))|0;
z=(eax-(1))|0;eax=(z)|0;;
W4(esi+0x70,edi);
return z===0?0x431c56:4398146;
},
4398146(){
cf=(eax>>>0)<(2>>>0);z=(eax-(2))|0;eax=(z)|0;;
return z!==0?0x431d92:4398155;
},
4398155(){
W4(esi+0x64,1);
edi=(pop())|0;
esi=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4398166(){
W4(esi+0x64,3);
edi=(pop())|0;
esi=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4398177(){
fp.unshift(F4(esi+0x74));
fp[0]=fp[0]+F4(esi+0x7c);
fp.unshift(F4(esi+0x6c));
fp[0]=fp[0]-F4(esi+0x7c);
eax=(R4(esi+0x38))|0;
fp.unshift(fp[1]);
cf=false;z=(eax&(1))|0;eax=(z)|0;;
P4(esi+0x74,fp[0]);fp.shift();
L=((eax>>>0)&255);B=1;cf=(L>>>0)<(B>>>0);z=(L<<24)-(B<<24);
P4(esi+0x6c,fp[0]);fp.shift();
return z!==0?0x431c83:4398207;
},
4398207(){
cf=false;z=(R4(esi+0x70)^(1))|0;W4(esi+0x70,z);;
return 4398211},
4398211(){
fp[0]=fp[0]-F4(0x44bd38);
esi=(R4(esi+0x11c))|0;
edi=(R4(esi))|0;
fp[0]=fp[0]*F4(0x44bd3c);
tmp=0x440040;push(4398236);return tmp;
},
4398236(){
push(eax);
ecx=(esi)|0;
tmp=R4(edi+0xc);push(4398242);return tmp;
},
4398242(){
edi=(pop())|0;
esi=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4398246(){
z=(eax-(1))|0;eax=(z)|0;;
L=eax;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x68,eax);
return z!==0?0x431d62:4398258;
},
4398258(){
eax=(R4(esi+0x64))|0;
z=(eax-(1))|0;eax=(z)|0;;
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x431d1e:4398267;
},
4398267(){
return R4(eax*4+0x431d98);
},
4398274(){
edx=(R4(esi))|0;
push(0x45b918);
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4398286);return tmp;
},
4398286(){
W4(esp+8,eax);
fp.unshift(R4(esp+8));
return 0x431d18;
},
4398296(){
eax=(R4(esi))|0;
push(0x45b928);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4398308);return tmp;
},
4398308(){
W4(esp+8,eax);
fp.unshift(R4(esp+8));
return 0x431d18;
},
4398318(){
edx=(R4(esi))|0;
push(0x45b90c);
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4398330);return tmp;
},
4398330(){
W4(esp+8,eax);
fp.unshift(R4(esp+8));
return 0x431d18;
},
4398340(){
eax=(R4(esi))|0;
push(0x45b8fc);
ecx=(esi)|0;
tmp=R4(eax+0x18);push(4398352);return tmp;
},
4398352(){
W4(esp+8,eax);
fp.unshift(R4(esp+8));
return 4398360},
4398360(){
fp[0]=fp[0]-F4(esi+0x74);
P4(esi+0x6c,fp[0]);fp.shift();
return 4398366},
4398366(){
fp.unshift(F4(esi+0x6c));
L=fp[0];B=F4(0x44bd24);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(1))|0;z=z<<24;
return z===0?0x431d37:4398382;
},
4398382(){
W4(esi+0x7c,0xc02ccccd);
return 0x431d53;
},
4398391(){
fp.unshift(F4(esi+0x6c));
L=fp[0];B=F4(0x44bd24);fw=L<B?256:L===B?16384:0;fp.shift();
eax=(eax&-65536)|(((fw)&65535)<<0);
cf=false;z=(((eax>>>8)&255)&(0x41))|0;z=z<<24;
return z!==0?0x431d50:4398407;
},
4398407(){
W4(esi+0x7c,0x402ccccd);
return 0x431d53;
},
4398416(){
W4(esi+0x7c,edi);
return 4398419},
4398419(){
ecx=(R4(esi+0x11c))|0;
W4(esi+0x60,edi);
push(edi);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4398434);return tmp;
},
4398434(){
L=R4(esi+0x158);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431d92:4398442;
},
4398442(){
L=R4(esi+0x60);B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431d79:4398448;
},
4398448(){
W4(esi+0x64,1);
return 0x431d80;
},
4398457(){
W4(esi+0x64,3);
return 4398464},
4398464(){
ecx=(R4(esi+0x11c))|0;
W4(esi+0x68,edi);
W4(esi+0x6c,edi);
push(edi);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4398482);return tmp;
},
4398482(){
edi=(pop())|0;
esi=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4398512(){
push(ebx);
push(ebp);
push(esi);
esi=(ecx)|0;
push(edi);
eax=(R4(esi+0x78))|0;
edx=(R4(esi+0x484))|0;
edi=(R4(esi+0x80))|0;
ebx=(R4(esi+0x70))|0;
fp.unshift(F4(esi+0x74));
ebp=(R4(edi))|0;
cf=false;z=(eax+(edx))|0;eax=(z)|0;;
push(eax);
tmp=0x440040;push(4398549);return tmp;
},
4398549(){
edx=(R4(esi+0x480))|0;
ecx=(edi)|0;
cf=false;z=(eax+(edx))|0;eax=(z)|0;;
push(eax);
tmp=R4(ebp+0xc);push(4398563);return tmp;
},
4398563(){
edx=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(edx+8);push(4398571);return tmp;
},
4398571(){
edi=(R4(esi+0x84))|0;
ecx=(R4(esi+0x484))|0;
edx=(R4(esi+0x480))|0;
push(ecx);
eax=(R4(edi))|0;
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4398598);return tmp;
},
4398598(){
eax=(R4(edi))|0;
push(0);
ecx=(edi)|0;
tmp=R4(eax+8);push(4398607);return tmp;
},
4398607(){
edi=(R4(esi+0x84))|0;
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4398634);return tmp;
},
4398634(){
edx=(R4(edi))|0;
push(1);
ecx=(edi)|0;
tmp=R4(edx+8);push(4398643);return tmp;
},
4398643(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(0);
},
4398656(){
push(ebp);
push(esi);
esi=(ecx)|0;
push(edi);
cf=false;z=(edi^(edi))|0;edi=(z)|0;;
L=R4(esi+0x158);B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43204b:4398675;
},
4398675(){
ebp=(R4(esi+0x130))|0;
eax=(R4(esi))|0;
z=(ebp+(1))|0;ebp=(z)|0;;
push(0x45b934);
W4(esi+0x130,ebp);
tmp=R4(eax+0x18);push(4398698);return tmp;
},
4398698(){
L=R4(esi+0x130);B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431e8f:4398706;
},
4398706(){
W4(esi+0x130,edi);
tmp=0x43ff40;push(4398717);return tmp;
},
4398717(){
cf=false;z=(((eax>>>0)&255)&(1))|0;z=z<<24;
return z===0?0x431e89:4398721;
},
4398721(){
W4(esi+0x134,edi);
return 0x431e8f;
},
4398729(){
W4(esi+0x138,edi);
return 4398735},
4398735(){
eax=(R4(esi+0x134))|0;
cf=false;z=(ebp|(0xffffffff))|0;ebp=(z)|0;;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
edi=(0x17)|0;
return z===0?0x431f1d:4398753;
},
4398753(){
z=(eax+(1))|0;eax=(z)|0;;
L=eax;B=0x20;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x134,eax);
return z!==0?0x431ebf:4398765;
},
4398765(){
W4(esi+0x134,ebp);
W4(esi+0x13c,0);
return 0x431f1d;
},
4398783(){
L=eax;B=4;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431ed3:4398788;
},
4398788(){
ecx=(R4(esi+0x104))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4398801);return tmp;
},
4398801(){
return 0x431f1d;
},
4398803(){
L=eax;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431f1d:4398807;
},
4398807(){
edx=(R4(esi+0x144))|0;
z=(edx+(1))|0;edx=(z)|0;;
eax=(edx)|0;
W4(esi+0x144,edx);
L=eax;B=6;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431f02:4398827;
},
4398827(){
push(1);
ecx=(esi)|0;
W4(esi+0x144,ebp);
W4(esi+0x134,edi);
tmp=0x432340;push(4398848);return tmp;
},
4398848(){
return 0x431f1d;
},
4398850(){
cf=false;z=(eax&(eax))|0;;
return z!==0?0x431f13:4398854;
},
4398854(){
ecx=(R4(esi+0x100))|0;
push(0);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4398867);return tmp;
},
4398867(){
W4(esi+0x134,0x16);
return 4398877},
4398877(){
eax=(R4(esi+0x138))|0;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431fa3:4398887;
},
4398887(){
z=(eax+(1))|0;eax=(z)|0;;
L=eax;B=0x20;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi+0x138,eax);
return z!==0?0x431f45:4398899;
},
4398899(){
W4(esi+0x138,ebp);
W4(esi+0x140,0);
return 0x431fa3;
},
4398917(){
L=eax;B=4;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431f59:4398922;
},
4398922(){
ecx=(R4(esi+0x104))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4398935);return tmp;
},
4398935(){
return 0x431fa3;
},
4398937(){
L=eax;B=edi;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431fa3:4398941;
},
4398941(){
edx=(R4(esi+0x148))|0;
z=(edx+(1))|0;edx=(z)|0;;
eax=(edx)|0;
W4(esi+0x148,edx);
L=eax;B=6;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431f88:4398961;
},
4398961(){
push(0);
ecx=(esi)|0;
W4(esi+0x148,ebp);
W4(esi+0x138,edi);
tmp=0x432340;push(4398982);return tmp;
},
4398982(){
return 0x431fa3;
},
4398984(){
cf=false;z=(eax&(eax))|0;;
return z!==0?0x431f99:4398988;
},
4398988(){
ecx=(R4(esi+0x100))|0;
push(0);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4399001);return tmp;
},
4399001(){
W4(esi+0x138,0x16);
return 4399011},
4399011(){
eax=(R4(esi+0x13c))|0;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x431ff7:4399021;
},
4399021(){
L=eax;B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431fbf:4399026;
},
4399026(){
ecx=(R4(esi+0x10c))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4399039);return tmp;
},
4399039(){
ecx=(R4(esi+0x13c))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
eax=(ecx)|0;
W4(esi+0x13c,ecx);
L=eax;B=0x15;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431ff7:4399059;
},
4399059(){
eax=(R4(esi))|0;
push(0x45b964);
ecx=(esi)|0;
W4(esi+0x13c,ebp);
tmp=R4(eax+0x18);push(4399077);return tmp;
},
4399077(){
L=R4(esi+0x12c);B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x431ff7:4399085;
},
4399085(){
W4(esi+0x158,1);
return 4399095},
4399095(){
eax=(R4(esi+0x140))|0;
L=eax;B=ebp;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x43204b:4399105;
},
4399105(){
L=eax;B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x432013:4399110;
},
4399110(){
ecx=(R4(esi+0x10c))|0;
push(0);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4399123);return tmp;
},
4399123(){
ecx=(R4(esi+0x140))|0;
z=(ecx+(1))|0;ecx=(z)|0;;
eax=(ecx)|0;
W4(esi+0x140,ecx);
L=eax;B=0x15;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43204b:4399143;
},
4399143(){
eax=(R4(esi))|0;
push(0x45b964);
ecx=(esi)|0;
W4(esi+0x140,ebp);
tmp=R4(eax+0x18);push(4399161);return tmp;
},
4399161(){
L=R4(esi+0x12c);B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43204b:4399169;
},
4399169(){
W4(esi+0x158,1);
return 4399179},
4399179(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
return ret(0);
},
4399184(){
push(ecx);
push(ebx);
push(ebp);
push(esi);
esi=(ecx)|0;
push(edi);
cf=false;z=(ebp^(ebp))|0;ebp=(z)|0;;
eax=(R4(esi))|0;
push(0x45b964);
W4(esp+0x14,ebp);
tmp=R4(eax+0x18);push(4399207);return tmp;
},
4399207(){
cf=false;z=(eax&(eax))|0;;
return z<=0?0x4320e7:4399211;
},
4399211(){
ecx=(R4(esi+0x128))|0;
eax=(ebp+ecx)|0;
ecx=(R4(ebp+ecx+0x28))|0;
L=ecx;B=4;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x4320cb:4399230;
},
4399230(){
return R4(ecx*4+0x432324);
},
4399237(){
ebx=(R4(eax+0x14))|0;
edi=(R4(esi+0x88))|0;
return 0x4320a9;
},
4399248(){
ebx=(R4(eax+0x1c))|0;
edi=(R4(esi+0x8c))|0;
return 0x4320a9;
},
4399259(){
ebx=(R4(eax+0x18))|0;
ecx=(R4(eax+8))|0;
edi=(R4(esi+0x90))|0;
cf=false;z=(ebx+(ecx))|0;ebx=(z)|0;;
return 4399273},
4399273(){
ecx=(R4(esi+0x484))|0;
edx=(R4(edi))|0;
cf=false;z=(ecx+(R4(eax+4)))|0;ecx=(z)|0;;
push(ecx);
ecx=(R4(esi+0x480))|0;
cf=false;z=(ecx+(R4(eax)))|0;ecx=(z)|0;;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399299);return tmp;
},
4399299(){
edx=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399307);return tmp;
},
4399307(){
edi=(R4(esp+0x10))|0;
eax=(R4(esi))|0;
z=(edi+(1))|0;edi=(z)|0;;
push(0x45b964);
ecx=(esi)|0;
W4(esp+0x14,edi);
cf=false;z=(ebp+(0x2c))|0;ebp=(z)|0;;
tmp=R4(eax+0x18);push(4399331);return tmp;
},
4399331(){
L=edi;B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x43206b:4399335;
},
4399335(){
L=R4(esi+0x94);B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x432147:4399344;
},
4399344(){
edx=(R4(esi))|0;
push(0x45b94c);
ecx=(esi)|0;
tmp=R4(edx+0x18);push(4399356);return tmp;
},
4399356(){
edx=(R4(esi+0xac))|0;
ebx=(eax)|0;
eax=(R4(esi))|0;
push(0x45b958);
ecx=(esi)|0;
cf=false;z=(ebx+(edx))|0;ebx=(z)|0;;
tmp=R4(eax+0x18);push(4399378);return tmp;
},
4399378(){
ecx=(R4(esi+0x484))|0;
ebp=(R4(esi+0xa8))|0;
edi=(R4(esi+0xc8))|0;
cf=false;z=(ecx+(ebx))|0;ecx=(z)|0;;
push(ecx);
ecx=(R4(esi+0x480))|0;
edx=(R4(edi))|0;
cf=false;z=(eax+(ebp))|0;eax=(z)|0;;
ebp=(R4(esi+0x9c))|0;
cf=false;z=(ecx+(eax))|0;ecx=(z)|0;;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399423);return tmp;
},
4399423(){
edx=(R4(edi))|0;
push(ebp);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399431);return tmp;
},
4399431(){
ecx=(R4(esi+0x484))|0;
edi=(R4(esi+0x160))|0;
edx=(R4(esi+0x480))|0;
ebx=(R4(esi+0x154))|0;
eax=(R4(edi))|0;
cf=false;z=(ecx+(0x1c))|0;ecx=(z)|0;;
cf=false;z=(edx+(0xae))|0;edx=(z)|0;;
push(ecx);
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4399473);return tmp;
},
4399473(){
eax=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(eax+8);push(4399481);return tmp;
},
4399481(){
eax=(R4(esi+0x484))|0;
ecx=(R4(esi+0x480))|0;
edi=(R4(esi+0x160))|0;
ebx=(R4(esi+0x150))|0;
cf=false;z=(eax+(0x1c))|0;eax=(z)|0;;
cf=false;z=(ecx+(0x7f))|0;ecx=(z)|0;;
edx=(R4(edi))|0;
push(eax);
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399520);return tmp;
},
4399520(){
edx=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399528);return tmp;
},
4399528(){
ecx=(R4(esi+0x484))|0;
edi=(R4(esi+0x160))|0;
edx=(R4(esi+0x480))|0;
ebx=(R4(esi+0x14c))|0;
eax=(R4(edi))|0;
cf=false;z=(ecx+(0x1c))|0;ecx=(z)|0;;
cf=false;z=(edx+(0x50))|0;edx=(z)|0;;
push(ecx);
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4399567);return tmp;
},
4399567(){
eax=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(eax+8);push(4399575);return tmp;
},
4399575(){
eax=(R4(esi+0x134))|0;
L=eax;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x43220f:4399586;
},
4399586(){
eax=(R4(eax*4+0x45b188))|0;
ecx=(R4(esi+0x484))|0;
edi=(R4(esi+0x15c))|0;
cf=false;z=(eax+(ecx))|0;eax=(z)|0;;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399622);return tmp;
},
4399622(){
edx=(R4(edi))|0;
push(0);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399631);return tmp;
},
4399631(){
eax=(R4(esi+0x138))|0;
L=eax;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x432247:4399642;
},
4399642(){
eax=(R4(eax*4+0x45b188))|0;
ecx=(R4(esi+0x484))|0;
edi=(R4(esi+0x15c))|0;
cf=false;z=(eax+(ecx))|0;eax=(z)|0;;
ecx=(R4(esi+0x480))|0;
push(eax);
edx=(R4(edi))|0;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399678);return tmp;
},
4399678(){
edx=(R4(edi))|0;
push(1);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399687);return tmp;
},
4399687(){
ebx=(R4(esi+0x144))|0;
L=ebx;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x432278:4399698;
},
4399698(){
ecx=(R4(esi+0x484))|0;
edi=(R4(esi+0x164))|0;
edx=(R4(esi+0x480))|0;
cf=(ecx>>>0)<(0xd>>>0);z=(ecx-(0xd))|0;ecx=(z)|0;;
eax=(R4(edi))|0;
push(ecx);
push(edx);
ecx=(edi)|0;
tmp=R4(eax+0xc);push(4399728);return tmp;
},
4399728(){
eax=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(eax+8);push(4399736);return tmp;
},
4399736(){
eax=(R4(esi+0x148))|0;
L=eax;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4322ac:4399747;
},
4399747(){
edi=(R4(esi+0x164))|0;
ecx=(R4(esi+0x480))|0;
ebx=(eax+6)|0;
eax=(R4(esi+0x484))|0;
edx=(R4(edi))|0;
cf=(eax>>>0)<(0xd>>>0);z=(eax-(0xd))|0;eax=(z)|0;;
push(eax);
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399780);return tmp;
},
4399780(){
edx=(R4(edi))|0;
push(ebx);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399788);return tmp;
},
4399788(){
eax=(R4(esi+0x13c))|0;
L=eax;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4322e4:4399799;
},
4399799(){
edi=(R4(esi+0x168))|0;
eax=(R4(eax*4+0x45b130))|0;
ebx=(R4(esi+0x480))|0;
ecx=(R4(esi+0x484))|0;
edx=(R4(edi))|0;
cf=false;z=(eax+(ebx))|0;eax=(z)|0;;
push(ecx);
push(eax);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399835);return tmp;
},
4399835(){
edx=(R4(edi))|0;
push(0);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399844);return tmp;
},
4399844(){
eax=(R4(esi+0x140))|0;
L=eax;B=-1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x43231c:4399855;
},
4399855(){
ecx=(R4(esi+0x484))|0;
ebx=(R4(eax*4+0x45b130))|0;
edi=(R4(esi+0x168))|0;
push(ecx);
ecx=(R4(esi+0x480))|0;
edx=(R4(edi))|0;
cf=(ecx>>>0)<(ebx>>>0);z=(ecx-(ebx))|0;ecx=(z)|0;;
push(ecx);
ecx=(edi)|0;
tmp=R4(edx+0xc);push(4399891);return tmp;
},
4399891(){
edx=(R4(edi))|0;
push(1);
ecx=(edi)|0;
tmp=R4(edx+8);push(4399900);return tmp;
},
4399900(){
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
},
4399936(){
push(ebx);
push(ebp);
push(esi);
push(edi);
edi=(ecx)|0;
eax=(R4(edi+0x12c))|0;
ecx=(eax+eax*4)|0;
edx=(eax+ecx*2)|0;
eax=(R4(edi+0x128))|0;
esi=(eax+edx*4)|0;
tmp=0x43ff40;push(4399968);return tmp;
},
4399968(){
ecx=(eax+eax*2)|0;
eax=(0x80010003)|0;
cf=false;z=(ecx<<(2))|0;ecx=(z)|0;;
L=BigInt(eax|0)*BigInt(ecx|0);eax=Number(L&0xffffffffn)|0;edx=Number(L>>32n)|0;
cf=false;z=(edx+(ecx))|0;edx=(z)|0;;
cf=false;z=(edx>>(0xe))|0;edx=(z)|0;;
ecx=(edx)|0;
cf=false;z=(ecx>>>(0x1f))|0;ecx=(z)|0;;
cf=false;z=(edx+(ecx))|0;edx=(z)|0;;
ebx=(edx)|0;
tmp=0x43ff40;push(4400000);return tmp;
},
4400000(){
ecx=(eax)|0;
eax=(0x80010003)|0;
cf=false;z=(ecx<<(2))|0;ecx=(z)|0;;
L=BigInt(eax|0)*BigInt(ecx|0);eax=Number(L&0xffffffffn)|0;edx=Number(L>>32n)|0;
cf=false;z=(edx+(ecx))|0;edx=(z)|0;;
ebp=(R4(esp+0x14))|0;
cf=false;z=(edx>>(0xe))|0;edx=(z)|0;;
eax=(edx)|0;
ecx=(ebx+ebx)|0;
cf=false;z=(eax>>>(0x1f))|0;eax=(z)|0;;
cf=false;z=(edx+(eax))|0;edx=(z)|0;;
W4(esi+0x28,1);
W4(esi+0x1c,edx);
W4(esi+0x20,ebp);
cf=false;z=(edx<<(3))|0;edx=(z)|0;;
W4(esi+0x14,ecx);
W4(esi+0x18,edx);
tmp=0x43ff40;push(4400058);return tmp;
},
4400058(){
ecx=(1)|0;
cf=false;z=(edx^(edx))|0;edx=(z)|0;;
cf=false;z=(eax&(ecx))|0;eax=(z)|0;;
W4(esi+8,ecx);
cf=false;z=(ebp&(ebp))|0;;
edx=(edx&-256)|(((+(z===0))&255)<<0);
cf=false;z=(eax+(edx))|0;eax=(z)|0;;
W4(esi+0x10,eax);
eax=(R4(esi+0x14))|0;
L=eax;B=4;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4323e6:4400088;
},
4400088(){
L=eax;B=0xc;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4323e6:4400093;
},
4400093(){
W4(esi+0x24,0);
return 0x4323f7;
},
4400102(){
W4(esi+0x24,ecx);
W4(esi+0x1c,5);
W4(esi+0x18,0x28);
return 4400119},
4400119(){
cf=false;z=(ebp&(ebp))|0;;
return z===0?0x432422:4400123;
},
4400123(){
W4(esi,0xffffffae);
eax=(R4(eax*4+0x45b2e0))|0;
cf=(eax>>>0)<(0x50>>>0);z=(eax-(0x50))|0;eax=(z)|0;;
W4(esi+4,eax);
eax=(R4(edi+0x12c))|0;
z=(eax+(1))|0;eax=(z)|0;;
W4(edi+0x12c,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(4);
},
4400162(){
W4(esi,0xaa);
ecx=(R4(eax*4+0x45b2e0))|0;
cf=(ecx>>>0)<(0x50>>>0);z=(ecx-(0x50))|0;ecx=(z)|0;;
W4(esi+4,ecx);
eax=(R4(edi+0x12c))|0;
z=(eax+(1))|0;eax=(z)|0;;
W4(edi+0x12c,eax);
edi=(pop())|0;
esi=(pop())|0;
ebp=(pop())|0;
ebx=(pop())|0;
return ret(4);
},
4400208(){
push(ecx);
push(ebx);
push(edi);
edi=(ecx)|0;
cf=false;z=(ebx^(ebx))|0;ebx=(z)|0;;
push(0x45b964);
W4(esp+0xc,ebx);
eax=(R4(edi))|0;
tmp=R4(eax+0x18);push(4400229);return tmp;
},
4400229(){
cf=false;z=(eax&(eax))|0;;
return z<=0?0x4326c7:4400237;
},
4400237(){
push(esi);
push(ebp);
cf=false;z=(ebp^(ebp))|0;ebp=(z)|0;;
return 4400241},
4400241(){
edx=(R4(edi+0x128))|0;
esi=(ebp)|0;
cf=false;z=(esi+(edx))|0;esi=(z)|0;;
eax=(R4(esi+0x28))|0;
z=(eax-(1))|0;eax=(z)|0;;
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return !cf&&z!==0?0x4326a5:4400264;
},
4400264(){
return R4(eax*4+0x4326cc);
},
4400271(){
L=R4(esi+0x20);B=ebx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z===0?0x4324b8:4400276;
},
4400276(){
eax=(R4(edi+0x13c))|0;
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<=0?0x4326a5:4400291;
},
4400291(){
ecx=(R4(eax*4+0x45b0bc))|0;
edx=(R4(esi))|0;
cf=false;z=(edx+(ecx))|0;edx=(z)|0;;
W4(esi,edx);
eax=(R4(edi+0x13c))|0;
return 0x4324da;
},
4400312(){
eax=(R4(edi+0x140))|0;
L=eax;B=3;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<=0?0x4326a5:4400327;
},
4400327(){
edx=(R4(eax*4+0x45b0bc))|0;
ecx=(R4(esi))|0;
cf=(ecx>>>0)<(edx>>>0);z=(ecx-(edx))|0;ecx=(z)|0;;
W4(esi,ecx);
eax=(R4(edi+0x140))|0;
return 4400346},
4400346(){
L=eax;B=0xa;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4326a5:4400355;
},
4400355(){
W4(esi+0x28,4);
return 0x4326a5;
},
4400367(){
L=R4(esi+0x10);B=1;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x432523:4400373;
},
4400373(){
eax=(R4(esi))|0;
L=eax;B=0x2d;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43250d:4400380;
},
4400380(){
eax=(R4(esi+8))|0;
ecx=(R4(esi+4))|0;
cf=false;z=(ecx+(eax))|0;ecx=(z)|0;;
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+4,ecx);
W4(esi+8,eax);
return 0x43257f;
},
4400397(){
ecx=(R4(esi+0x20))|0;
cf=(ecx!==0);z=(-ecx)|0;ecx=(z)|0;;
z=(ecx-(ecx)-Number(cf))|0;ecx=(z)|0;;
cf=false;z=(ecx&(2))|0;ecx=(z)|0;;
z=(ecx-(1))|0;ecx=(z)|0;;
cf=false;z=(eax+(ecx))|0;eax=(z)|0;;
L=eax;B=0x2d;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi,eax);
return z!==0?0x43257f:4400417;
},
4400417(){
return 0x432573;
},
4400419(){
eax=(R4(esi+0x20))|0;
ecx=(R4(esi))|0;
edx=(eax)|0;
cf=(edx!==0);z=(-edx)|0;edx=(z)|0;;
z=(edx-(edx)-Number(cf))|0;edx=(z)|0;;
cf=false;z=(edx&(0xffffffa2))|0;edx=(z)|0;;
cf=false;z=(edx+(0x5c))|0;edx=(z)|0;;
L=edx;B=ecx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x432549:4400440;
},
4400440(){
eax=(R4(esi+8))|0;
ecx=(R4(esi+4))|0;
cf=false;z=(ecx+(eax))|0;ecx=(z)|0;;
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+4,ecx);
W4(esi+8,eax);
return 0x43257f;
},
4400457(){
edx=(eax)|0;
cf=(edx!==0);z=(-edx)|0;edx=(z)|0;;
z=(edx-(edx)-Number(cf))|0;edx=(z)|0;;
cf=false;z=(edx&(2))|0;edx=(z)|0;;
z=(edx-(1))|0;edx=(z)|0;;
cf=false;z=(ecx+(edx))|0;ecx=(z)|0;;
L=eax;B=ebx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
W4(esi,ecx);
return z===0?0x43256e:4400475;
},
4400475(){
L=ecx;B=-2;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43256e:4400480;
},
4400480(){
ecx=(R4(edi+0x108))|0;
push(ebx);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4400492);return tmp;
},
4400492(){
return 0x43257f;
},
4400494(){
L=ecx;B=0x5c;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43257f:4400499;
},
4400499(){
ecx=(R4(edi+0x108))|0;
push(ebx);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4400511);return tmp;
},
4400511(){
L=R4(esi+8);B=8;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4326a5:4400521;
},
4400521(){
eax=(R4(esi+0x10))|0;
W4(esi+0x28,2);
cf=(eax>>>0)<(ebx>>>0);z=(eax-(ebx))|0;eax=(z)|0;;
W4(esi+8,ebx);
return z===0?0x4325c3:4400538;
},
4400538(){
z=(eax-(1))|0;eax=(z)|0;;
return z===0?0x4325a5:4400541;
},
4400541(){
W4(esi,0x73);
return 0x4325c9;
},
4400549(){
W4(esi,0x44);
ecx=(R4(edi+0x110))|0;
push(ebx);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4400567);return tmp;
},
4400567(){
W4(esi+4,0xffffffe2);
return 0x4326a5;
},
4400579(){
W4(esi,0x15);
return 4400585},
4400585(){
ecx=(R4(edi+0x110))|0;
push(ebx);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4400597);return tmp;
},
4400597(){
W4(esi+4,0xffffffe2);
return 0x4326a5;
},
4400609(){
eax=(R4(esi+8))|0;
L=eax;B=0x36;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z>=0?0x432646:4400617;
},
4400617(){
ecx=(R4(esi+0x10))|0;
edx=(R4(eax*4+0x45b208))|0;
W4(edi+ecx*4+0x14c,edx);
edx=(R4(esi+8))|0;
z=(edx+(1))|0;edx=(z)|0;;
eax=(edx)|0;
W4(esi+8,edx);
L=eax;B=0x10;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<=0?0x43260f:4400648;
},
4400648(){
W4(esi+4,0xffffffe8);
return 4400655},
4400655(){
L=eax;B=0x23;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4326a5:4400664;
},
4400664(){
esi=(R4(esi+0x10))|0;
cf=(esi>>>0)<(ebx>>>0);z=(esi-(ebx))|0;esi=(z)|0;;
return z===0?0x432638:4400671;
},
4400671(){
ecx=(R4(edi+0x114))|0;
z=(esi-(1))|0;esi=(z)|0;;
return z===0?0x432630:4400680;
},
4400680(){
eax=(R4(ecx))|0;
push(ebx);
tmp=R4(eax+0x10);push(4400686);return tmp;
},
4400686(){
return 0x4326a5;
},
4400688(){
edx=(R4(ecx))|0;
push(ebx);
tmp=R4(edx+0x10);push(4400694);return tmp;
},
4400694(){
return 0x4326a5;
},
4400696(){
ecx=(R4(edi+0x114))|0;
push(ebx);
eax=(R4(ecx))|0;
tmp=R4(eax+0x10);push(4400708);return tmp;
},
4400708(){
return 0x4326a5;
},
4400710(){
ecx=(R4(esi+4))|0;
L=ecx;B=0x50;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x432667:4400718;
},
4400718(){
eax=(R4(esi))|0;
W4(esi+8,ebx);
cf=false;z=(eax+(0x27))|0;eax=(z)|0;;
cf=false;z=(ecx+(0x28))|0;ecx=(z)|0;;
W4(esi,eax);
W4(esi+4,ecx);
W4(esi+0x28,3);
return 0x4326a5;
},
4400743(){
edx=(R4(esi+0xc))|0;
ecx=(ecx+eax-0x31)|0;
z=(edx+(1))|0;edx=(z)|0;;
W4(esi+4,ecx);
ecx=(edx)|0;
W4(esi+0xc,edx);
L=ecx;B=5;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x4326a5:4400764;
},
4400764(){
W4(esi+0xc,ebx);
return 0x4326a1;
},
4400769(){
eax=(R4(esi+8))|0;
L=eax;B=7;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43268e:4400777;
},
4400777(){
W4(esi+0x28,ebx);
return 0x4326a5;
},
4400782(){
L=eax;B=ebx;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z!==0?0x43269e:4400786;
},
4400786(){
ecx=(R4(edi+0xfc))|0;
push(ebx);
edx=(R4(ecx))|0;
tmp=R4(edx+0x10);push(4400798);return tmp;
},
4400798(){
eax=(R4(esi+8))|0;
return 4400801},
4400801(){
z=(eax+(1))|0;eax=(z)|0;;
W4(esi+8,eax);
return 4400805},
4400805(){
esi=(R4(esp+0x10))|0;
eax=(R4(edi))|0;
z=(esi+(1))|0;esi=(z)|0;;
push(0x45b964);
ecx=(edi)|0;
W4(esp+0x14,esi);
cf=false;z=(ebp+(0x2c))|0;ebp=(z)|0;;
tmp=R4(eax+0x18);push(4400829);return tmp;
},
4400829(){
L=esi;B=eax;cf=(L>>>0)<(B>>>0);z=(L<<0)-(B<<0);
return z<0?0x432471:4400837;
},
4400837(){
ebp=(pop())|0;
esi=(pop())|0;
return 4400839},
4400839(){
edi=(pop())|0;
ebx=(pop())|0;
ecx=(pop())|0;
return ret(0);
}}
return step
}
