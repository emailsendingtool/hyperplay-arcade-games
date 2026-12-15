/* Small offline QR encoder for local payment receipts (QR-L, versions 1–8). */
(() => {
  const specs = [null,{ec:7,blocks:1,data:19},{ec:10,blocks:1,data:34},{ec:15,blocks:1,data:55},{ec:20,blocks:1,data:80},{ec:26,blocks:1,data:108},{ec:18,blocks:2,data:68},{ec:20,blocks:2,data:78},{ec:24,blocks:2,data:97}];
  const alignment = [null,[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42]];
  const mul = (x,y) => { let z=0; for(let i=0;i<8;i++){if(y&1)z^=x;const high=x&0x80;x=(x<<1)&0xff;if(high)x^=0x1d;y>>>=1;} return z; };
  function ecc(data,count){
    let gen=[1];
    for(let i=0;i<count;i++){const next=Array(gen.length+1).fill(0),root=pow2(i);for(let j=0;j<gen.length;j++){next[j]^=gen[j];next[j+1]^=mul(gen[j],root);}gen=next;}
    const rem=Array(count).fill(0);
    for(const byte of data){const factor=byte^rem[0];rem.shift();rem.push(0);for(let j=0;j<count;j++)rem[j]^=mul(gen[j+1],factor);}
    return rem;
  }
  function pow2(n){let x=1;for(let i=0;i<n;i++)x=mul(x,2);return x;}
  function codewords(text){
    const bytes=[...new TextEncoder().encode(text)];
    let version=1;while(version<=8 && 4+8+bytes.length*8>specs[version].data*specs[version].blocks*8)version++;
    if(version>8)throw new Error('Receipt is too long for the offline QR.');
    const spec=specs[version], bits=[];
    const push=(value,count)=>{for(let i=count-1;i>=0;i--)bits.push((value>>>i)&1);};
    push(4,4);push(bytes.length,8);for(const b of bytes)push(b,8);
    const capacity=spec.data*spec.blocks*8;for(let i=0;i<Math.min(4,capacity-bits.length);i++)bits.push(0);while(bits.length%8)bits.push(0);
    const data=[];for(let i=0;i<bits.length;i+=8){let b=0;for(let j=0;j<8;j++)b=(b<<1)|(bits[i+j]||0);data.push(b);}
    for(let pad=0;data.length<spec.data*spec.blocks;pad++)data.push(pad%2?0x11:0xec);
    const blocks=[];for(let i=0;i<spec.blocks;i++)blocks.push(data.slice(i*spec.data,(i+1)*spec.data));
    const ecBlocks=blocks.map(block=>ecc(block,spec.ec)), out=[];
    for(let i=0;i<spec.data;i++)for(const block of blocks)out.push(block[i]);
    for(let i=0;i<spec.ec;i++)for(const block of ecBlocks)out.push(block[i]);
    return {version,bits:out.flatMap(b=>Array.from({length:8},(_,i)=>(b>>(7-i))&1))};
  }
  function makeMatrix(text){
    const {version,bits}=codewords(text),size=17+4*version;
    const m=Array.from({length:size},()=>Array(size).fill(false)),f=Array.from({length:size},()=>Array(size).fill(false));
    const set=(r,c,dark)=>{if(r>=0&&r<size&&c>=0&&c<size){m[r][c]=!!dark;f[r][c]=true;}};
    const finder=(cy,cx)=>{for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(cy+dy,cx+dx,d<=3&&d!==2);}};
    finder(3,3);finder(3,size-4);finder(size-4,3);
    if(version>=2){for(const r of alignment[version])for(const c of alignment[version]){if(f[r][c])continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const d=Math.max(Math.abs(dx),Math.abs(dy));set(r+dy,c+dx,d!==1);}}}
    for(let i=8;i<size-8;i++){if(!f[6][i])set(6,i,i%2===0);if(!f[i][6])set(i,6,i%2===0);}
    const fmtA=[[0,8],[1,8],[2,8],[3,8],[4,8],[5,8],[7,8],[8,8],[8,7],[8,5],[8,4],[8,3],[8,2],[8,1],[8,0]];
    const fmtB=Array.from({length:15},(_,i)=>i<8?[8,size-1-i]:[size-15+i,8]);
    for(const [r,c] of [...fmtA,...fmtB])f[r][c]=true;
    set(size-8,8,true);
    if(version>=7){let versionInfo=version<<12,vr=versionInfo;for(let i=17;i>=12;i--)if((vr>>>i)&1)vr^=0x1f25<<(i-12);versionInfo|=vr;for(let i=0;i<18;i++){const dark=((versionInfo>>>i)&1)!==0,a=size-11+(i%3),b=Math.floor(i/3);set(b,a,dark);set(a,b,dark);}}
    let bit=0,up=true;
    for(let right=size-1;right>=1;right-=2){if(right===6)right=5;for(let step=0;step<size;step++){const r=up?size-1-step:step;for(let j=0;j<2;j++){const c=right-j;if(f[r][c])continue;const raw=bits[bit++]||0;m[r][c]=!!(raw^(((r+c)%2===0)?1:0));}}up=!up;}
    const data=(1<<3)|0;let rem=data<<10;for(let i=14;i>=10;i--)if((rem>>>i)&1)rem^=0x537<<(i-10);const format=((data<<10)|rem)^0x5412;
    fmtA.forEach(([r,c],i)=>m[r][c]=!!((format>>>i)&1));fmtB.forEach(([r,c],i)=>m[r][c]=!!((format>>>i)&1));m[size-8][8]=true;
    return m;
  }
  function svg(text){
    const matrix=makeMatrix(text),n=matrix.length,quiet=4,side=n+quiet*2;
    let cells='';for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(matrix[r][c])cells+=`<rect x="${c+quiet}" y="${r+quiet}" width="1" height="1"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 ${side} ${side}" role="img" aria-label="Scannable payment receipt QR code" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#fff"/><g fill="#111">${cells}</g></svg>`;
  }
  const api={svg,makeMatrix}; if(typeof module!=='undefined'&&module.exports)module.exports=api; else globalThis.KikaQR=api;
})();
