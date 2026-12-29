import * as THREE from "three";
import type { PrecinctEnvironmentProfile } from "./environmentProfiles";

/** Builds low-poly context outside the 520 × 420 m franchise property envelope. */
export function createPrecinctEnvironmentScenery(profile: PrecinctEnvironmentProfile): THREE.Group {
  const root = new THREE.Group();
  root.name = `Environment scenery · ${profile.id}`;
  const mat = (color:number, roughness=0.92) => new THREE.MeshStandardMaterial({color,roughness});
  const terrainColors = {urban:0x59615e,green:0x66865c,sand:0xc7b58a,town:0x879071,paddock:0x9a965e,arid:0xa7835d};
  const base = new THREE.Mesh(new THREE.PlaneGeometry(1250,1050),mat(terrainColors[profile.scenery.terrain]));
  base.rotation.x=-Math.PI/2; base.position.y=-0.34; base.receiveShadow=true; root.add(base);
  const box=(x:number,y:number,z:number,w:number,h:number,d:number,color:number)=>{
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color)); mesh.position.set(x,y,z); mesh.castShadow=true; mesh.receiveShadow=true; root.add(mesh); return mesh;
  };
  const tree=(x:number,z:number,scale=1,kind=profile.scenery.vegetation)=>{
    const trunk=mat(kind==="coastal"?0x8b7654:0x60452f);
    const crown=kind==="coastal"?0x668b68:kind==="scrub"?0x6c7046:kind==="sparse"?0x6d7947:0x39734b;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.28*scale,.42*scale,3.4*scale,7),trunk);stem.position.set(x,1.7*scale,z);stem.castShadow=true;root.add(stem);
    const canopy=new THREE.Mesh(kind==="scrub"?new THREE.DodecahedronGeometry(1.8*scale,0):new THREE.IcosahedronGeometry(2.5*scale,1),mat(crown));
    canopy.position.set(x,4.1*scale,z);canopy.scale.set(1,kind==="coastal"?.65:1,1);canopy.castShadow=true;root.add(canopy);
  };
  const building=(x:number,z:number,w:number,h:number,d:number,color:number,roofColor:number)=>{
    box(x,h/2,z,w,h,d,color); box(x,h+.45,z,w+1,.9,d+1,roofColor);
    const cols=Math.max(2,Math.floor(w/7)), rows=Math.max(1,Math.floor(h/5));
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const wx=x-w*.36+c*(w*.72/Math.max(1,cols-1));
      box(wx,2.3+r*4.2,z+d/2+.06,1.4,1.8,.12,0x8ab5bd);
    }
  };
  // Context roads are deliberately placed beyond the playable property edge.
  const roadColor=profile.scenery.roadStyle==="track"?0x987b59:0x343b3a;
  box(0,.015,-275,1040,.12,12,roadColor); box(-275,.016,0,12,.12,840,roadColor);
  if(profile.scenery.roadStyle!=="track"){
    for(let x=-490;x<500;x+=24)box(x,.09,-275,10,.025,.16,0xe6d8a0);
  }
  if(profile.scenery.terrain==="sand"){
    box(0,-.05,-390,1150,.12,210,0xd4c18e);
    box(0,-.11,-505,1150,.08,70,0x438fa5);
  }
  if(profile.scenery.terrain==="paddock"){
    for(let i=0;i<7;i++)box(-430+i*140,-.08,365,112,.08,170,i%2?0x9a985f:0xaaa36a);
    for(let x=-480;x<480;x+=80)box(x,.2,280,.22,.4,125,0x756c4a);
  }
  if(profile.scenery.builtForm==="tower"){
    const specs=[[-430,-360,48,82,42],[-330,-390,58,118,48],[-210,-365,44,68,40],[360,-380,55,102,48],[450,-330,42,74,38],[-430,350,50,88,44],[390,360,54,96,46]];
    for(let i=0;i<specs.length;i++){const [x,z,w,h,d]=specs[i];building(x,z,w,h,d,i%2?0x68777a:0x7c8989,0x424d50);}
  }else if(profile.scenery.builtForm==="house"){
    const homes=[[-400,-350],[-310,-365],[-220,-350],[300,-360],[400,-340],[-400,350],[-300,365],[340,350],[430,365]];
    for(let i=0;i<homes.length;i++){const [x,z]=homes[i];building(x,z,24,6,17,i%2?0xb9b09a:0xd0c5ae,0x565c59);}
  }else if(profile.scenery.builtForm==="low-rise"){
    for(let i=0;i<6;i++)building(-420+i*165,-370,48, i%2?12:8,30,i%2?0xb7b3a0:0xc7bda6,0x686b61);
  }else if(profile.scenery.builtForm==="farm-shed"){
    for(const [x,z] of [[-400,-365],[370,-350],[-390,355],[390,350]]){building(x,z,38,7,26,0x9b927b,0x7c4f3c);}
  }
  const trees = profile.scenery.vegetation==="street"?[[-475,-250],[-410,-250],[-345,-250],[345,-250],[410,-250],[475,-250],[-475,250],[-410,250],[410,250],[475,250]]:
    profile.scenery.vegetation==="park"?[[-420,-350],[-350,-360],[-280,-350],[280,-350],[350,-360],[420,-350],[-420,350],[-350,360],[350,350],[420,360]]:
    profile.scenery.vegetation==="coastal"?[[-440,-320],[-350,-360],[350,-360],[440,-320],[-430,330],[430,330]]:
    profile.scenery.vegetation==="mixed"?[[-450,-340],[-340,-360],[350,-350],[450,-330],[-430,340],[430,350]]:
    profile.scenery.vegetation==="sparse"?[[-430,-360],[420,-340],[-440,350],[390,360]]:
    [[-440,-350],[420,-360],[-410,360],[440,340]];
  for(let i=0;i<trees.length;i++){const [x,z]=trees[i];tree(x,z,profile.scenery.vegetation==="scrub"?.58:profile.scenery.vegetation==="sparse"?.8:1);}
  return root;
}
