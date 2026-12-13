const test=require("node:test"),assert=require("node:assert/strict");
const {webpSize}=require("../scripts/build.cjs");
const {parseOptions,registrationMode}=require("../scripts/register-visual.cjs");
// Real 1200x800 static lossless WebP generated from a solid-color synthetic QA image; not an educational asset.
const real=Buffer.from("UklGRkwAAABXRUJQVlA4TEAAAAAvr8THAAdQoY50rP8BAUnS//2BEf3P+M9//vOf//znP//5z3/+85///Oc///nPf/7zn//85z//+c9//vOf/28D","base64");
function chunk(tag,bytes){
 const h=Buffer.alloc(8);h.write(tag);h.writeUInt32LE(bytes.length,4);
 return Buffer.concat([h,bytes,Buffer.alloc(bytes.length%2)]);
}
function riff(...chunks){
 const payload=Buffer.concat([Buffer.from("WEBP"),...chunks]),h=Buffer.alloc(8);h.write("RIFF");h.writeUInt32LE(payload.length,4);return Buffer.concat([h,payload]);
}
function extended(width=1200,height=800,flags=0){
 const b=Buffer.alloc(10);b[0]=flags;b.writeUIntLE(width-1,4,3);b.writeUIntLE(height-1,7,3);return chunk("VP8X",b);
}
test("static WebP container checks reject header-only, animated, duplicate and truncated payloads",()=>{
 assert.deepEqual(webpSize(real),[1200,800]);
 assert.deepEqual(webpSize(riff(extended(),real.subarray(12))),[1200,800]);
 for(const invalid of [
  riff(extended()),riff(extended(1201),real.subarray(12)),
  riff(extended(1200,800,2),real.subarray(12)),riff(real.subarray(12),chunk("ANIM",Buffer.alloc(6))),
  riff(real.subarray(12),real.subarray(12)),real.subarray(0,-1),Buffer.concat([real,Buffer.from([0])]),
  riff(chunk("VP8L",Buffer.from([47,0,0,0,0]))),riff(chunk("VP8 ",Buffer.alloc(11))),
  riff(extended(),real.subarray(12),chunk("EXIF",Buffer.from([1])).subarray(0,-1))
 ])assert.throws(()=>webpSize(invalid));
});
test("visual registration requires explicit review and explicit replacement",()=>{
 const args=["--kind","guide","--target","cylinder","--file","a.webp","--gen-id","g1","--alt","器具","--note","参考","--reviewed"];
 assert.equal(parseOptions(args).reviewed,true);
 assert.equal(parseOptions([...args,"--replace"]).replace,true);
 assert.throws(()=>parseOptions(args.slice(0,-1)));
 assert.throws(()=>parseOptions([...args,"--kind","sim"]));
 assert.throws(()=>parseOptions([...args,"--reviewed"]));
 assert.throws(()=>parseOptions([...args,"--unknown"]));
 assert.throws(()=>parseOptions(args.map(x=>x==="cylinder"?"../bad":x)));
 const id="visual-guide-cylinder",empty={assets:[]},existing={assets:[{id}]};
 assert.doesNotThrow(()=>registrationMode(empty,id,false,false));
 assert.doesNotThrow(()=>registrationMode(existing,id,true,true));
 assert.throws(()=>registrationMode(existing,id,true,false));
 assert.throws(()=>registrationMode(empty,id,false,true));
 assert.throws(()=>registrationMode(empty,id,true,false));
 assert.throws(()=>registrationMode(existing,id,false,true));
});
