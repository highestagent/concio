// Copies the prebuilt three-live bundles into public/vendor so the browser can
// load them as plain scripts. three-live runs generated scenes in a sandboxed
// worker that boots from its own bundle, so it must be served as-is rather
// than re-bundled by Vite.
import {copyFileSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'node_modules', 'three-live', 'dist');
const dest = join(root, 'public', 'vendor', 'three-live');

const files = [
  'three-live-full.min.js',
  'three-live-kit-science.min.js',
  'three-live-kit-mechanical.min.js',
];

mkdirSync(dest, {recursive: true});
for (const file of files) copyFileSync(join(src, file), join(dest, file));

// Theme: three-live tints the selected mesh light blue in its fragment shader.
// In Concio blue means "the AI is speaking" and focus is signal orange, so the
// tint is swapped for a warm one. Fails loudly if a new three-live version
// changes the shader, rather than silently shipping the wrong color.
const full = join(dest, 'three-live-full.min.js');
const BLUE_TINT = 'vec3(uEmissive*0.35,uEmissive*0.5,uEmissive*0.7)';
const SIGNAL_TINT = 'vec3(uEmissive*0.42,uEmissive*0.14,uEmissive*0.02)';
let code = readFileSync(full, 'utf8');
const count = code.split(BLUE_TINT).length - 1;
if (count === 0) throw new Error('three-live: selection tint not found; check the theme patch in scripts/copy-vendor.mjs');
code = code.replaceAll(BLUE_TINT, SIGNAL_TINT);

// Fix section-plane picking: three-live's GPU pick shader and CPU triangle refinement
// otherwise ignore `section-plane`, causing clicks/drags on sliced models to hit the
// invisible clipped-away outer shell instead of the exposed interior structure.
const SECTION_PICK_PATCHES = [
  [
    'var Dp=`#version 300 es\nlayout(location=0) in vec3 aPosition;\nuniform mat4 uMVP;\nvoid main(){gl_Position=uMVP*vec4(aPosition,1.0);}`,Bp=`#version 300 es\nprecision highp float;\nuniform vec4 uColorId;\nout vec4 fragColor;\nvoid main(){fragColor=uColorId;}`;',
    'var Dp=`#version 300 es\nlayout(location=0) in vec3 aPosition;\nuniform mat4 uMVP,uModel;\nout vec3 vWorldPos;\nvoid main(){vWorldPos=(uModel*vec4(aPosition,1.0)).xyz;gl_Position=uMVP*vec4(aPosition,1.0);}`,Bp=`#version 300 es\nprecision highp float;\nin vec3 vWorldPos;\nuniform vec4 uColorId,uSectionPlane;\nuniform int uSectionEnabled;\nout vec4 fragColor;\nvoid main(){if(uSectionEnabled==1&&dot(vWorldPos,uSectionPlane.xyz)>uSectionPlane.w)discard;fragColor=uColorId;}`;',
  ],
  [
    'this.uPick=qa(e,this.pickProg,["uMVP","uColorId"])',
    'this.uPick=qa(e,this.pickProg,["uMVP","uModel","uColorId","uSectionPlane","uSectionEnabled"])',
  ],
  [
    'let l=[],o=Math.max(0,Math.min(n-1,e)),c=Math.max(0,Math.min(a-1,a-1-t));',
    'let __sp=Iu(this),l=[],o=Math.max(0,Math.min(n-1,e)),c=Math.max(0,Math.min(a-1,a-1-t));',
  ],
  [
    'i.useProgram(this.pickProg);for(let S=0;S<this.meshes.length;S++){let A=this.meshes[S];if(A.visible===!1||A.isPluginMesh)continue;let P=S+1,R=(P&255)/255,_=(P>>8&255)/255,C=(P>>16&255)/255;i.uniform4f(this.uPick.uColorId,R,_,C,1),Gt(this.modelMatrix,this.modelRootMatrix,A.transform);let k=A.instanceMatrices;if(k&&k.length>=16){let I=k.length>>4,F=zt();for(let V of A.primitives){i.bindVertexArray(V.vao);for(let ue=0;ue<I;ue++)Gt(F,this.modelMatrix,k.subarray(ue*16,ue*16+16)),Gt(this.mvpMatrix,s,F),i.uniformMatrix4fv(this.uPick.uMVP,!1,this.mvpMatrix),Ha(i,V,F)}}else{Gt(this.mvpMatrix,s,this.modelMatrix),i.uniformMatrix4fv(this.uPick.uMVP,!1,this.mvpMatrix);for(let I of A.primitives)i.bindVertexArray(I.vao),Ha(i,I,this.modelMatrix)}}',
    'i.useProgram(this.pickProg),i.uniform1i(this.uPick.uSectionEnabled,__sp?1:0),__sp&&i.uniform4f(this.uPick.uSectionPlane,__sp.normal[0],__sp.normal[1],__sp.normal[2],__sp.constant);for(let S=0;S<this.meshes.length;S++){let A=this.meshes[S];if(A.visible===!1||A.isPluginMesh)continue;let P=S+1,R=(P&255)/255,_=(P>>8&255)/255,C=(P>>16&255)/255;i.uniform4f(this.uPick.uColorId,R,_,C,1),Gt(this.modelMatrix,this.modelRootMatrix,A.transform);let k=A.instanceMatrices;if(k&&k.length>=16){let I=k.length>>4,F=zt();for(let V of A.primitives){i.bindVertexArray(V.vao);for(let ue=0;ue<I;ue++)Gt(F,this.modelMatrix,k.subarray(ue*16,ue*16+16)),Gt(this.mvpMatrix,s,F),i.uniformMatrix4fv(this.uPick.uMVP,!1,this.mvpMatrix),i.uniformMatrix4fv(this.uPick.uModel,!1,F),Ha(i,V,F)}}else{Gt(this.mvpMatrix,s,this.modelMatrix),i.uniformMatrix4fv(this.uPick.uMVP,!1,this.mvpMatrix),i.uniformMatrix4fv(this.uPick.uModel,!1,this.modelMatrix);for(let I of A.primitives)i.bindVertexArray(I.vao),Ha(i,I,this.modelMatrix)}}',
  ],
  [
    'lp(C[0],C[1],C[2],le,W,pe,re[H],re[H+1],re[H+2],re[J],re[J+1],re[J+2],re[D],re[D+1],re[D+2],K,1e-4,he.doubleSided===!1)',
    '(()=>{let __t={distance:K.distance,point:[0,0,0],normal:[0,1,0]};if(lp(C[0],C[1],C[2],le,W,pe,re[H],re[H+1],re[H+2],re[J],re[J+1],re[J+2],re[D],re[D+1],re[D+2],__t,1e-4,he.doubleSided===!1)){if(__sp){let __m=this.modelMatrix,__p=__t.point,__x=__m[0]*__p[0]+__m[4]*__p[1]+__m[8]*__p[2]+__m[12],__y=__m[1]*__p[0]+__m[5]*__p[1]+__m[9]*__p[2]+__m[13],__z=__m[2]*__p[0]+__m[6]*__p[1]+__m[10]*__p[2]+__m[14];if(__x*__sp.normal[0]+__y*__sp.normal[1]+__z*__sp.normal[2]>__sp.constant)return}K.distance=__t.distance,K.point=__t.point,K.normal=__t.normal}})()',
  ],
];

for (const [from, to] of SECTION_PICK_PATCHES) {
  if (!code.includes(from)) {
    throw new Error(`three-live: section-plane pick patch target missing (${from.slice(0, 48)}…)`);
  }
  code = code.replace(from, to);
}

writeFileSync(full, code);

console.log(`three-live: copied ${files.length} bundles to public/vendor/three-live (selection tint themed in ${count} shaders, section-plane picking patched)`);
