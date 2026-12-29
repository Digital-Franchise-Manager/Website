import * as THREE from "three";
import type { PrecinctEnvironmentProfile } from "./environmentProfiles";

/** Low-poly context outside the 520 × 420 m property envelope, using shared resources and instanced trees. */
export function createPrecinctEnvironmentScenery(profile: PrecinctEnvironmentProfile): THREE.Group {
  const root = new THREE.Group();
  root.name = "Environment scenery · " + profile.id;
  const materials = new Map<string, THREE.MeshStandardMaterial>();
  const geometries = new Map<string, THREE.BufferGeometry>();
  const material = (color: number, roughness = 0.92) => {
    const key = String(color) + ":" + String(roughness);
    let value = materials.get(key);
    if (!value) { value = new THREE.MeshStandardMaterial({ color, roughness }); materials.set(key, value); }
    return value;
  };
  const boxGeometry = (w: number, h: number, d: number) => {
    const key = [w,h,d].join(":");
    let value = geometries.get(key);
    if (!value) { value = new THREE.BoxGeometry(w,h,d); geometries.set(key,value); }
    return value;
  };
  const addBox = (x:number,y:number,z:number,w:number,h:number,d:number,color:number) => {
    const mesh = new THREE.Mesh(boxGeometry(w,h,d),material(color));
    mesh.position.set(x,y,z); mesh.castShadow = true; mesh.receiveShadow = true; root.add(mesh); return mesh;
  };
  const terrainColors = {urban:0x59615e,green:0x66865c,sand:0xc7b58a,town:0x879071,paddock:0x9a965e,arid:0xa7835d};
  const base = new THREE.Mesh(new THREE.PlaneGeometry(1250,1050),material(terrainColors[profile.scenery.terrain]));
  base.rotation.x=-Math.PI/2; base.position.y=-0.34; base.receiveShadow=true; root.add(base);

  const treePositions: [number,number,number][] =
    profile.scenery.vegetation==="street"?[[-475,-250,1],[-410,-250,1],[-345,-250,1],[345,-250,1],[410,-250,1],[475,-250,1],[-475,250,1],[-410,250,1],[410,250,1],[475,250,1]]:
    profile.scenery.vegetation==="park"?[[-420,-350,1],[-350,-360,1],[-280,-350,1],[280,-350,1],[350,-360,1],[420,-350,1],[-420,350,1],[-350,360,1],[350,350,1],[420,360,1]]:
    profile.scenery.vegetation==="coastal"?[[-440,-320,1],[-350,-360,1],[350,-360,1],[440,-320,1],[-430,330,1],[430,330,1]]:
    profile.scenery.vegetation==="mixed"?[[-450,-340,1],[-340,-360,1],[350,-350,1],[450,-330,1],[-430,340,1],[430,350,1]]:
    profile.scenery.vegetation==="sparse"?[[-430,-360,.8],[420,-340,.8],[-440,350,.8],[390,360,.8]]:
    [[-440,-350,.58],[420,-360,.58],[-410,360,.58],[440,340,.58]];
  if (treePositions.length) {
    const coastal=profile.scenery.vegetation==="coastal", scrub=profile.scenery.vegetation==="scrub";
    const trunkGeometry=new THREE.CylinderGeometry(.28,.42,3.4,7);
    const crownGeometry=scrub?new THREE.DodecahedronGeometry(1.8,0):new THREE.IcosahedronGeometry(2.5,1);
    const trunkMaterial=material(coastal?0x8b7654:0x60452f);
    const crownMaterial=material(coastal?0x668b68:scrub?0x6c7046:profile.scenery.vegetation==="sparse"?0x6d7947:0x39734b);
    const trunks=new THREE.InstancedMesh(trunkGeometry,trunkMaterial,treePositions.length);
    const crowns=new THREE.InstancedMesh(crownGeometry,crownMaterial,treePositions.length);
    const dummy=new THREE.Object3D();
    treePositions.forEach(([x,z,scale],index)=>{
      dummy.position.set(x,1.7*scale,z); dummy.scale.setScalar(scale); dummy.updateMatrix(); trunks.setMatrixAt(index,dummy.matrix);
      dummy.position.set(x,4.1*scale,z); dummy.scale.set(1,(coastal?.65:1)*scale,scale); dummy.updateMatrix(); crowns.setMatrixAt(index,dummy.matrix);
    });
    trunks.instanceMatrix.needsUpdate=true; crowns.instanceMatrix.needsUpdate=true;
    trunks.castShadow=crowns.castShadow=true; root.add(trunks,crowns);
  }
  const building=(x:number,z:number,w:number,h:number,d:number,color:number,roofColor:number)=>{
    addBox(x,h/2,z,w,h,d,color); addBox(x,h+.45,z,w+1,.9,d+1,roofColor);
    const cols=Math.max(2,Math.floor(w/7)),rows=Math.max(1,Math.floor(h/5));
    for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
      const wx=x-w*.36+c*(w*.72/Math.max(1,cols-1));
      addBox(wx,2.3+r*4.2,z+d/2+.06,1.4,1.8,.12,0x8ab5bd);
    }
  };
  const roadColor=profile.scenery.roadStyle==="track"?0x987b59:0x343b3a;
  addBox(0,.015,-275,1040,.12,12,roadColor); addBox(-275,.016,0,12,.12,840,roadColor);
  if(profile.scenery.roadStyle!=="track")for(let x=-490;x<500;x+=24)addBox(x,.09,-275,10,.025,.16,0xe6d8a0);
  if(profile.scenery.terrain==="sand"){addBox(0,-.05,-390,1150,.12,210,0xd4c18e);addBox(0,-.11,-505,1150,.08,70,0x438fa5);}
  if(profile.scenery.terrain==="paddock"){
    for(let i=0;i<7;i++)addBox(-430+i*140,-.08,365,112,.08,170,i%2?0x9a985f:0xaaa36a);
    for(let x=-480;x<480;x+=80)addBox(x,.2,280,.22,.4,125,0x756c4a);
  }
  if(profile.scenery.builtForm==="tower"){
    const specs=[[-430,-360,48,82,42],[-330,-390,58,118,48],[-210,-365,44,68,40],[360,-380,55,102,48],[450,-330,42,74,38],[-430,350,50,88,44],[390,360,54,96,46]];
    specs.forEach(([x,z,w,h,d],i)=>building(x,z,w,h,d,i%2?0x68777a:0x7c8989,0x424d50));
  }else if(profile.scenery.builtForm==="house"){
    const homes=[[-400,-350],[-310,-365],[-220,-350],[300,-360],[400,-340],[-400,350],[-300,365],[340,350],[430,365]];
    homes.forEach(([x,z],i)=>building(x,z,24,6,17,i%2?0xb9b09a:0xd0c5ae,0x565c59));
  }else if(profile.scenery.builtForm==="low-rise"){
    for(let i=0;i<6;i++)building(-420+i*165,-370,48,i%2?12:8,30,i%2?0xb7b3a0:0xc7bda6,0x686b61);
  }else if(profile.scenery.builtForm==="farm-shed"){
    [[-400,-365],[370,-350],[-390,355],[390,350]].forEach(([x,z])=>building(x,z,38,7,26,0x9b927b,0x7c4f3c));
  }
  return root;
}
