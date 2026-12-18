(function(root){const ECC_CW=[-1,10,16,26,18,24,16,18,22,22,26,30,22,22,24,24,28];const ECC_BL=[-1,1,1,1,2,2,4,4,4,5,5,5,8,9,9,10,10];const N1=3,N2=3,N3=40,N4=10;function bit(x,i){return((x>>>i)&1)!==0;}
function pushBits(val,n,bb){for(let i=n-1;i>=0;i--)bb.push((val>>>i)&1);}
function rawModules(ver){let n=(16*ver+128)*ver+64;if(ver>=2){const a=Math.floor(ver/7)+2;n-=(25*a-10)*a-55;if(ver>=7)n-=36;}
return n;}
function dataCW(ver){return Math.floor(rawModules(ver)/8)-ECC_CW[ver]*ECC_BL[ver];}
function rsMul(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11D);z^=((y>>>i)&1)*x;}
return z;}
function rsDivisor(deg){const g=[];for(let i=0;i<deg-1;i++)g.push(0);g.push(1);let root=1;for(let i=0;i<deg;i++){for(let j=0;j<g.length;j++){g[j]=rsMul(g[j],root);if(j+1<g.length)g[j]^=g[j+1];}
root=rsMul(root,2);}
return g;}
function rsRem(data,div){const r=div.map(()=>0);for(const b of data){const f=b^r.shift();r.push(0);div.forEach((c,i)=>{r[i]^=rsMul(c,f);});}
return r;}
function encodeBytes(bytes){let ver=1;for(;ver<=16;ver++){const cap=dataCW(ver)*8;const cnt=ver<=9?8:16;if(4+cnt+bytes.length*8<=cap)break;}
if(ver>16)throw new Error("qr too long");const bb=[];pushBits(0b0100,4,bb);pushBits(bytes.length,ver<=9?8:16,bb);for(const b of bytes)pushBits(b,8,bb);const cap=dataCW(ver)*8;pushBits(0,Math.min(4,cap-bb.length),bb);pushBits(0,(8-bb.length%8)%8,bb);for(let pad=0xEC;bb.length<cap;pad^=0xEC^0x11)pushBits(pad,8,bb);const data=[];while(data.length*8<bb.length)data.push(0);bb.forEach((b,i)=>{data[i>>>3]|=b<<(7-(i&7));});return{ver,data:interleave(data,ver)};}
function interleave(data,ver){const nblocks=ECC_BL[ver];const eccLen=ECC_CW[ver];const raw=Math.floor(rawModules(ver)/8);const nshort=nblocks-raw%nblocks;const shortLen=Math.floor(raw/nblocks);const div=rsDivisor(eccLen);const blocks=[];for(let i=0,k=0;i<nblocks;i++){const dat=data.slice(k,k+shortLen-eccLen+(i<nshort?0:1));k+=dat.length;const ecc=rsRem(dat,div);if(i<nshort)dat.push(0);blocks.push(dat.concat(ecc));}
const out=[];for(let i=0;i<blocks[0].length;i++){blocks.forEach((block,j)=>{if(i!==shortLen-eccLen||j>=nshort)out.push(block[i]);});}
return out;}
function alignPos(ver,size){if(ver===1)return[];const num=Math.floor(ver/7)+2;const step=Math.floor((ver*8+num*3+5)/(num*4-4))*2;const r=[6];for(let pos=size-7;r.length<num;pos-=step)r.splice(1,0,pos);return r;}
function setFn(mod,fn,x,y,dark){mod[y][x]=dark;fn[y][x]=true;}
function drawFinder(mod,fn,size,cx,cy){for(let dy=-4;dy<=4;dy++){for(let dx=-4;dx<=4;dx++){const x=cx+dx,y=cy+dy;if(x<0||y<0||x>=size||y>=size)continue;const d=Math.max(Math.abs(dx),Math.abs(dy));setFn(mod,fn,x,y,d!==2&&d!==4);}}}
function drawFormat(mod,fn,size,mask){let rem=mask;for(let i=0;i<10;i++)rem=(rem<<1)^((rem>>>9)*0x537);const bits=(mask<<10|rem)^0x5412;for(let i=0;i<=5;i++)setFn(mod,fn,8,i,bit(bits,i));setFn(mod,fn,8,7,bit(bits,6));setFn(mod,fn,8,8,bit(bits,7));setFn(mod,fn,7,8,bit(bits,8));for(let i=9;i<15;i++)setFn(mod,fn,14-i,8,bit(bits,i));for(let i=0;i<8;i++)setFn(mod,fn,size-1-i,8,bit(bits,i));for(let i=8;i<15;i++)setFn(mod,fn,8,size-15+i,bit(bits,i));setFn(mod,fn,8,size-8,true);}
function drawVersion(mod,fn,size,ver){if(ver<7)return;let rem=ver;for(let i=0;i<12;i++)rem=(rem<<1)^((rem>>>11)*0x1F25);const bits=ver<<12|rem;for(let i=0;i<18;i++){const c=bit(bits,i);const a=size-11+i%3;const b=Math.floor(i/3);setFn(mod,fn,a,b,c);setFn(mod,fn,b,a,c);}}
function drawFunctions(mod,fn,size,ver){for(let i=0;i<size;i++){setFn(mod,fn,6,i,i%2===0);setFn(mod,fn,i,6,i%2===0);}
drawFinder(mod,fn,size,3,3);drawFinder(mod,fn,size,size-4,3);drawFinder(mod,fn,size,3,size-4);const ap=alignPos(ver,size);for(let i=0;i<ap.length;i++){for(let j=0;j<ap.length;j++){if(i===0&&j===0||i===0&&j===ap.length-1||i===ap.length-1&&j===0)continue;for(let dy=-2;dy<=2;dy++){for(let dx=-2;dx<=2;dx++){setFn(mod,fn,ap[i]+dx,ap[j]+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1);}}}}
drawFormat(mod,fn,size,0);drawVersion(mod,fn,size,ver);}
function drawCode(mod,fn,size,data){let i=0;for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<size;vert++){for(let j=0;j<2;j++){const x=right-j;const up=((right+1)&2)===0;const y=up?size-1-vert:vert;if(!fn[y][x]&&i<data.length*8){mod[y][x]=bit(data[i>>>3],7-(i&7));i++;}}}}}
function applyMask(mod,fn,size,mask){for(let y=0;y<size;y++){for(let x=0;x<size;x++){let inv=false;if(mask===0)inv=(x+y)%2===0;else if(mask===1)inv=y%2===0;else if(mask===2)inv=x%3===0;else if(mask===3)inv=(x+y)%3===0;else if(mask===4)inv=(Math.floor(x/3)+Math.floor(y/2))%2===0;else if(mask===5)inv=x*y%2+x*y%3===0;else if(mask===6)inv=(x*y%2+x*y%3)%2===0;else inv=((x+y)%2+x*y%3)%2===0;if(!fn[y][x]&&inv)mod[y][x]=!mod[y][x];}}}
function histPush(run,hist,size){if(hist[0]===0)run+=size;hist.pop();hist.unshift(run);}
function finderHits(hist){const n=hist[1];const core=n>0&&hist[2]===n&&hist[3]===n*3&&hist[4]===n&&hist[5]===n;return(core&&hist[0]>=n*4&&hist[6]>=n?1:0)
+(core&&hist[6]>=n*4&&hist[0]>=n?1:0);}
function finderEnd(dark,run,hist,size){if(dark){histPush(run,hist,size);run=0;}
histPush(run+size,hist,size);return finderHits(hist);}
function penalty(mod,size){let s=0;for(let y=0;y<size;y++){let color=false,run=0,hist=[0,0,0,0,0,0,0];for(let x=0;x<size;x++){if(mod[y][x]===color){run++;if(run===5)s+=N1;else if(run>5)s++;}else{histPush(run,hist,size);if(!color)s+=finderHits(hist)*N3;color=mod[y][x];run=1;}}
s+=finderEnd(color,run,hist,size)*N3;}
for(let x=0;x<size;x++){let color=false,run=0,hist=[0,0,0,0,0,0,0];for(let y=0;y<size;y++){if(mod[y][x]===color){run++;if(run===5)s+=N1;else if(run>5)s++;}else{histPush(run,hist,size);if(!color)s+=finderHits(hist)*N3;color=mod[y][x];run=1;}}
s+=finderEnd(color,run,hist,size)*N3;}
for(let y=0;y<size-1;y++){for(let x=0;x<size-1;x++){const c=mod[y][x];if(c===mod[y][x+1]&&c===mod[y+1][x]&&c===mod[y+1][x+1])s+=N2;}}
let dark=0;for(const row of mod)for(const v of row)if(v)dark++;const total=size*size;const k=Math.ceil(Math.abs(dark*20-total*10)/total)-1;return s+k*N4;}
function matrix(text){const bytes=Array.from(new TextEncoder().encode(String(text)));const{ver,data}=encodeBytes(bytes);const size=ver*4+17;const mod=Array.from({length:size},()=>Array(size).fill(false));const fn=Array.from({length:size},()=>Array(size).fill(false));drawFunctions(mod,fn,size,ver);drawCode(mod,fn,size,data);let best=0,bestS=1e12;for(let m=0;m<8;m++){applyMask(mod,fn,size,m);drawFormat(mod,fn,size,m);const p=penalty(mod,size);if(p<bestS){bestS=p;best=m;}
applyMask(mod,fn,size,m);}
applyMask(mod,fn,size,best);drawFormat(mod,fn,size,best);return mod;}
function svg(text,opts){const m=matrix(text);const n=m.length;const q=4;const ring=(opts&&opts.ring)||"#22d3ee";const ink=(opts&&opts.ink)||"#0b0f19";const pad=3;const inner=n+q*2;const s=inner+pad*2;let d="";for(let y=0;y<n;y++){for(let x=0;x<n;x++){if(m[y][x])d+="M"+(x+q)+" "+(y+q)+"h1v1h-1z";}}
return('<svg viewBox="0 0 '+s+" "+s+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+'<rect width="'+s+'" height="'+s+'" rx="5" fill="'+ink+'"/>'+'<rect x="'+pad+'" y="'+pad+'" width="'+inner+'" height="'+inner+'" rx="4" fill="#fff"/>'+'<rect x="'+(pad+1)+'" y="'+(pad+1)+'" width="'+(inner-2)+'" height="'+(inner-2)+'" rx="3" fill="none" stroke="'+ring+'" stroke-width="1.25" opacity="0.55"/>'+'<g transform="translate('+pad+','+pad+')"><path fill="'+ink+'" d="'+d+'"/></g>'+"</svg>");}
function check(){const m=matrix("HELLO");if(m.length!==21)throw new Error("qr size");for(let i=0;i<7;i++){if(!m[0][i]||!m[i][0]||!m[6][i]||!m[i][6])throw new Error("qr finder");}
if(m[1][1]||!m[3][3])throw new Error("qr finder core");if(!m[13][8])throw new Error("qr dark");if(matrix("x".repeat(90)).length<41)throw new Error("qr long");}
check();root.NV_QR={matrix,svg};if(typeof module!=="undefined")module.exports=root.NV_QR;})(typeof window!=="undefined"?window:globalThis);
