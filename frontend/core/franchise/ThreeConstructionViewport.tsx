import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { validateAssetPlacement, type BuildingPlan, type CatalogueItem, type ConstructionAsset, type ConstructionMode, type ConstructionState, type PlacementMode } from "../../../backend/core/construction/construction.engine";
import { getPrecinctEnvironmentProfile, type PrecinctEnvironmentId } from "./precinct/environmentProfiles";
import { getRugbyFieldLayout } from "./precinct/rugbyFieldGeometry";
import { createPrecinctEnvironmentScenery } from "./precinct/environmentScenery";

type Props = {
  environmentId: PrecinctEnvironmentId;
  state: ConstructionState;
  selectedItem: CatalogueItem | null;
  buildingPlan: BuildingPlan | null;
  selectedAssetId: string | null;
  mode: ConstructionMode;
  placementMode: PlacementMode;
  placementRotation: number;
  onBuild: (itemId: string, x: number, z: number) => void;
  onMove: (assetId: string, x: number, z: number) => void;
  onSelect: (assetId: string) => void;
};

const lime = 0xa8f23d;
const makeMaterial = (color: number, roughness = 0.85, transparent = false) =>
  new THREE.MeshStandardMaterial({ color, roughness, transparent, opacity: transparent ? 0.52 : 1, depthWrite: !transparent });

function createAssetModel(asset: ConstructionAsset): THREE.Group {
  const group = new THREE.Group();
  group.name = asset.name;
  group.position.set(asset.position.x, 0, asset.position.z);
  group.rotation.y = asset.position.rotation;
  group.userData.assetId = asset.id;

  const addBox = (name: string, x: number, y: number, z: number, w: number, h: number, d: number, material: THREE.Material) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.assetId = asset.id;
    group.add(mesh);
    return mesh;
  };

  const addCylinder = (name: string, x: number, y: number, z: number, radiusTop: number, radiusBottom: number, height: number, material: THREE.Material, segments = 12) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), material);
    mesh.name = name;
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.userData.assetId = asset.id;
    group.add(mesh);
    return mesh;
  };

  const grass = makeMaterial(0x397c3f);
  const line = makeMaterial(0xf0f3e8);
  const concrete = makeMaterial(0x929b9c);
  const wall = makeMaterial(0xd8d1bd);
  const roof = makeMaterial(0x303b38);
  const glass = new THREE.MeshStandardMaterial({ color: 0x79b9ca, roughness: 0.18, metalness: 0.18 });
  const steel = makeMaterial(0x4a5554, 0.45, false);
  const limeMat = makeMaterial(lime);

  if (["facility-training-field", "facility-secondary-field", "facility-mini-field"].includes(asset.catalogueId)) {
    const f = asset.footprint;
    const field = getRugbyFieldLayout(f.width, f.depth);
    addBox("Playing surface", 0, 0.02, 0, field.overallLength, 0.12, field.width, grass);
    for (const x of field.endLineOffsets) addBox("In-goal end line", x, 0.105, 0, 0.18, 0.025, field.width, line);
    for (const x of field.tenMetreLineOffsets) addBox("Ten metre field marking", x, 0.105, 0, 0.12, 0.025, field.width, line);
    addBox("Halfway line", field.halfwayOffset, 0.105, 0, 0.2, 0.025, field.width, line);
    for (const z of [-field.width / 2, field.width / 2]) addBox("Touchline", 0, 0.105, z, field.overallLength, 0.025, 0.16, line);
    for (const x of field.goalLineOffsets) {
      addBox("Goal line", x, 0.11, 0, 0.24, 0.025, field.width, line);
      for (const z of [-2.75, 2.75]) addBox("Goal upright", x, 8, z, 0.32, 16, 0.32, makeMaterial(0xf5f2e5));
      addBox("Goal crossbar", x, 3, 0, 0.32, 0.32, 5.5, makeMaterial(0xf5f2e5));
    }
  } else if (asset.catalogueId.startsWith("home-clubhouse")) {
    const f = asset.footprint;
    addBox("Clubhouse walls", 0, f.height / 2, 0, f.width, f.height, f.depth, wall);
    addBox("Clubhouse roof", 0, f.height + 0.35, 0, f.width + 1.2, 0.7, f.depth + 1.2, roof);
    for (let x = -f.width * 0.38; x <= f.width * 0.38; x += f.width * 0.19) {
      addBox("Field-facing glazing", x, f.height * 0.55, f.depth / 2 + 0.07, f.width * 0.11, f.height * 0.42, 0.12, glass);
    }
    addBox("Entry canopy", 0, f.height + 0.35, f.depth / 2 + 2, Math.min(12, f.width * 0.4), 0.3, 4, roof);

  } else if (asset.catalogueId === "asset-motel") {
    const f = asset.footprint;
    addBox("Motel guest-room wing", 0, f.height * 0.4, 0, f.width, f.height * 0.8, f.depth, wall);
    addBox("Motel roof fascia", 0, f.height * 0.82, 0, f.width + 0.8, 0.35, f.depth + 0.8, roof);
    addBox("Motel covered walkway", 0, f.height * 0.55, f.depth / 2 + 1.2, f.width * 0.92, 0.22, 2.4, roof);
    const rooms = Math.max(4, Math.floor(f.width / 5));
    for (let i = 0; i < rooms; i++) {
      const x = -f.width * 0.42 + i * (f.width * 0.84 / Math.max(1, rooms - 1));
      addBox("Motel room glazing", x, f.height * 0.48, f.depth / 2 + 0.07, 1.35, 1.25, 0.12, glass);
      addBox("Motel room door", x + 1.05, f.height * 0.32, f.depth / 2 + 0.08, 0.72, 2.1, 0.14, roof);
      addBox("Room number panel", x, f.height * 0.65, f.depth / 2 + 0.16, 0.65, 0.28, 0.08, limeMat);
    }
    addBox("Motel reception wing", -f.width * 0.34, f.height * 0.32, -f.depth * 0.58, f.width * 0.3, f.height * 0.64, f.depth * 0.22, makeMaterial(0xb8b4a3));
    addBox("Motel reception glazing", -f.width * 0.34, f.height * 0.32, -f.depth * 0.7, f.width * 0.22, f.height * 0.42, 0.12, glass);
    addBox("Motel entry canopy", -f.width * 0.34, f.height * 0.68, -f.depth * 0.74, f.width * 0.38, 0.28, 3.2, limeMat);
  } else if (asset.catalogueId === "asset-hotel") {
    const f = asset.footprint;
    const floors = Math.max(3, Math.min(6, Math.floor(f.height / 2.5)));
    addBox("Hotel tower", 0, f.height * 0.48, 0, f.width * 0.82, f.height * 0.96, f.depth * 0.78, makeMaterial(0x9da9a4));
    addBox("Hotel podium", 0, f.height * 0.14, 0, f.width, f.height * 0.28, f.depth, wall);
    for (let floor = 0; floor < floors; floor++) {
      const y = f.height * 0.25 + floor * (f.height * 0.68 / floors);
      for (let col = 0; col < 6; col++) {
        const x = -f.width * 0.32 + col * (f.width * 0.64 / 5);
        addBox("Hotel guest window", x, y, f.depth * 0.4 + 0.06, 1.8, 1.15, 0.12, glass);
        addBox("Hotel balcony slab", x, y - 0.78, f.depth * 0.43, 2.1, 0.12, 1.1, concrete);
        addBox("Hotel balcony rail", x, y - 0.38, f.depth * 0.48, 2.1, 0.55, 0.1, steel);
      }
    }
    addBox("Hotel entrance glass", 0, f.height * 0.18, f.depth / 2 + 0.08, f.width * 0.38, f.height * 0.26, 0.14, glass);
    addBox("Hotel entrance canopy", 0, f.height * 0.34, f.depth / 2 + 2, f.width * 0.48, 0.35, 4, roof);
    addBox("Hotel roof plant enclosure", 0, f.height + 0.45, 0, f.width * 0.28, 0.9, f.depth * 0.28, steel);
    addBox("Hotel sign panel", 0, f.height * 0.36, f.depth / 2 + 2.08, f.width * 0.24, 0.7, 0.12, limeMat);
  } else if (asset.catalogueId === "asset-pub") {
    const f = asset.footprint;
    addBox("Pub main building", 0, f.height * 0.42, 0, f.width, f.height * 0.84, f.depth, makeMaterial(0xb9a88b));
    addBox("Pub roof", 0, f.height * 0.88, 0, f.width + 1.5, 0.65, f.depth + 1.5, roof);
    addBox("Pub veranda deck", 0, 0.22, f.depth / 2 + 2.2, f.width * 0.92, 0.35, 4.4, makeMaterial(0x795b3e));
    addBox("Pub veranda awning", 0, f.height * 0.78, f.depth / 2 + 2.2, f.width, 0.28, 4.8, roof);
    for (let x = -f.width * 0.4; x <= f.width * 0.4; x += f.width * 0.2) {
      addBox("Pub veranda post", x, f.height * 0.42, f.depth / 2 + 4.1, 0.22, f.height * 0.72, 0.22, steel);
      addBox("Pub front window", x, f.height * 0.45, f.depth / 2 + 0.08, 2.2, 2, 0.12, glass);
    }
    addBox("Pub entrance doors", 0, f.height * 0.28, f.depth / 2 + 0.12, 2.2, 2.7, 0.16, roof);
    addBox("Pub fascia sign", 0, f.height * 0.72, f.depth / 2 + 0.22, f.width * 0.45, 0.75, 0.18, limeMat);
    addCylinder("Pub chimney", -f.width * 0.32, f.height * 1.02, -f.depth * 0.2, 0.65, 0.8, 2.8, makeMaterial(0x746b60), 8);
  } else if (asset.catalogueId === "asset-leagues-club") {
    const f = asset.footprint;
    addBox("Leagues club central hall", 0, f.height * 0.42, 0, f.width * 0.72, f.height * 0.84, f.depth, wall);
    addBox("Leagues club east wing", f.width * 0.39, f.height * 0.3, -f.depth * 0.08, f.width * 0.22, f.height * 0.6, f.depth * 0.78, makeMaterial(0xa9b3ae));
    addBox("Leagues club roof", 0, f.height * 0.88, 0, f.width * 0.78, 0.7, f.depth + 1.2, roof);
    addBox("Leagues club glazed foyer", 0, f.height * 0.38, f.depth / 2 + 0.08, f.width * 0.5, f.height * 0.58, 0.14, glass);
    addBox("Leagues club entrance canopy", 0, f.height * 0.73, f.depth / 2 + 2, f.width * 0.55, 0.35, 4, limeMat);
    for (let x = -f.width * 0.3; x <= f.width * 0.3; x += f.width * 0.15) {
      addBox("Leagues club upper glazing", x, f.height * 0.73, f.depth * 0.28, 2.4, 1.25, 0.12, glass);
    }
    addBox("Leagues club terrace", 0, 0.25, -f.depth / 2 - 2.5, f.width * 0.7, 0.35, 5, concrete);
    addBox("Leagues club terrace balustrade", 0, 1.1, -f.depth / 2 - 4.8, f.width * 0.7, 0.9, 0.12, steel);
  } else if (asset.catalogueId === "asset-residential-apartments") {
    const f = asset.footprint;
    const floors = Math.max(3, Math.min(7, Math.floor(f.height / 2.6)));
    addBox("Apartment building core", 0, f.height * 0.48, 0, f.width, f.height * 0.96, f.depth, makeMaterial(0x9aa7a2));
    for (let floor = 0; floor < floors; floor++) {
      const y = f.height * 0.2 + floor * (f.height * 0.68 / floors);
      for (let col = 0; col < 4; col++) {
        const x = -f.width * 0.36 + col * (f.width * 0.72 / 3);
        addBox("Apartment balcony", x, y - 0.62, f.depth / 2 + 0.42, 2.4, 0.12, 1.2, concrete);
        addBox("Apartment balcony rail", x, y - 0.24, f.depth / 2 + 0.95, 2.4, 0.58, 0.1, steel);
        addBox("Apartment window", x, y + 0.65, f.depth / 2 + 0.07, 1.7, 1.25, 0.12, glass);
      }
    }
    addBox("Apartment entrance", 0, f.height * 0.12, f.depth / 2 + 0.08, f.width * 0.26, f.height * 0.2, 0.14, glass);
    addBox("Apartment roof terrace", 0, f.height + 0.22, 0, f.width * 0.9, 0.35, f.depth * 0.9, concrete);
  } else if (asset.catalogueId === "asset-merchandise-store") {
    const f = asset.footprint;
    addBox("Merchandise store shell", 0, f.height * 0.45, 0, f.width, f.height * 0.9, f.depth, makeMaterial(0x343e3a));
    addBox("Merchandise store roof", 0, f.height * 0.94, 0, f.width + 0.8, 0.3, f.depth + 0.8, roof);
    addBox("Retail display glazing", 0, f.height * 0.43, f.depth / 2 + 0.08, f.width * 0.78, f.height * 0.62, 0.14, glass);
    addBox("Retail entrance door", f.width * 0.37, f.height * 0.38, f.depth / 2 + 0.16, 0.9, 2.4, 0.18, limeMat);
    addBox("Store fascia", 0, f.height * 0.82, f.depth / 2 + 0.18, f.width * 0.82, 0.65, 0.2, limeMat);
    addBox("Retail display plinth", -f.width * 0.2, 0.65, f.depth * 0.18, f.width * 0.28, 0.8, f.depth * 0.25, concrete);
  } else if (asset.catalogueId === "asset-playground") {
    const f = asset.footprint;
    addBox("Playground softfall safety surface", 0, 0.12, 0, f.width, 0.24, f.depth, makeMaterial(0x4d8c72));
    addBox("Play tower platform", -f.width * 0.2, 2.1, -f.depth * 0.12, f.width * 0.32, 0.35, f.depth * 0.3, makeMaterial(0xe6a83f));
    for (const x of [-f.width * 0.34, -f.width * 0.06]) {
      addBox("Play tower support", x, 1.15, -f.depth * 0.12, 0.24, 2.3, 0.24, makeMaterial(0x3d6d9a));
    }
    addBox("Play tower roof", -f.width * 0.2, 3.65, -f.depth * 0.12, f.width * 0.38, 0.25, f.depth * 0.34, makeMaterial(0xe45e45));
    const slide = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 7), makeMaterial(0x4f9bd0));
    slide.position.set(f.width * 0.02, 1.15, -f.depth * 0.02);
    slide.rotation.x = -0.36;
    slide.castShadow = true;
    slide.userData.assetId = asset.id;
    group.add(slide);
    for (const x of [-f.width * 0.36, f.width * 0.32]) {
      addCylinder("Swing frame upright", x, 1.8, f.depth * 0.28, 0.12, 0.16, 3.6, steel);
    }
    addBox("Swing top beam", 0, 3.5, f.depth * 0.28, f.width * 0.7, 0.16, 0.16, steel);
    for (const x of [-f.width * 0.22, f.width * 0.16]) {
      addBox("Swing chain", x, 2.4, f.depth * 0.28, 0.06, 1.9, 0.06, steel);
      addBox("Swing seat", x, 1.35, f.depth * 0.28, 0.9, 0.16, 0.5, makeMaterial(0xe9c84a));
    }
    addCylinder("Playground roundabout", f.width * 0.28, 0.55, -f.depth * 0.28, 1.6, 1.6, 0.18, makeMaterial(0xe45e45));
  } else if (asset.catalogueId === "asset-entertainment-precinct") {
    const f = asset.footprint;
    addBox("Entertainment precinct plaza", 0, 0.08, 0, f.width, 0.16, f.depth, concrete);
    addBox("Entertainment main pavilion", 0, f.height * 0.28, -f.depth * 0.18, f.width * 0.56, f.height * 0.56, f.depth * 0.5, wall);
    addBox("Entertainment pavilion roof", 0, f.height * 0.58, -f.depth * 0.18, f.width * 0.62, 0.55, f.depth * 0.56, roof);
    addBox("Entertainment glazed frontage", 0, f.height * 0.3, f.depth * 0.08, f.width * 0.5, f.height * 0.4, 0.14, glass);
    addBox("Outdoor performance stage", 0, 0.75, f.depth * 0.34, f.width * 0.34, 1.1, f.depth * 0.22, makeMaterial(0x293633));
    addBox("Stage canopy", 0, f.height * 0.48, f.depth * 0.34, f.width * 0.4, 0.4, f.depth * 0.26, limeMat);
    for (let row = 0; row < 3; row++) {
      addBox("Outdoor event seating tier", 0, 0.3 + row * 0.38, f.depth * (0.1 + row * 0.09), f.width * 0.3, 0.22, 1.8, steel);
    }
    addBox("Entertainment east retail wing", -f.width * 0.36, f.height * 0.16, -f.depth * 0.18, f.width * 0.16, f.height * 0.32, f.depth * 0.46, makeMaterial(0x4c6259));
    addBox("Entertainment west hospitality wing", f.width * 0.36, f.height * 0.16, -f.depth * 0.18, f.width * 0.16, f.height * 0.32, f.depth * 0.46, makeMaterial(0x756b58));
  } else if (asset.catalogueId === "infra-carpark") {
    addBox("Car park hardstand", 0, 0.08, 0, asset.footprint.width, 0.16, asset.footprint.depth, makeMaterial(0x3a4242));
    const count = Math.max(2, Math.floor(asset.footprint.width / 6));
    for (let i = 0; i <= count; i++) {
      const x = -asset.footprint.width / 2 + i * asset.footprint.width / count;
      addBox("Parking bay line", x, 0.17, 0, 0.12, 0.025, asset.footprint.depth * 0.75, line);
    }
  } else if (asset.catalogueId === "infra-road" || asset.catalogueId === "infra-footpath") {
    addBox(asset.name, 0, 0.05, 0, asset.footprint.width, 0.1, asset.footprint.depth,
      makeMaterial(asset.catalogueId === "infra-road" ? 0x353d3d : 0xa5aaaa));
    if (asset.catalogueId === "infra-road") {
      addBox("Road centre marking", 0, 0.11, 0, asset.footprint.width * 0.85, 0.025, 0.12, makeMaterial(0xe8c94e));
    }
  } else if (asset.catalogueId === "asset-floodlight") {
    addBox("Floodlight foundation", 0, 0.3, 0, 1.8, 0.6, 1.8, concrete);
    addBox("Floodlight mast", 0, 12.2, 0, 0.65, 24, 0.65, steel);
    addBox("Floodlight bank", 0, 24.5, 0, 5.2, 1.8, 0.55, limeMat);
  } else if (asset.catalogueId === "asset-scoreboard") {
    addBox("Scoreboard supports", -asset.footprint.width * 0.35, asset.footprint.height / 2, 0, 0.5, asset.footprint.height, 0.5, steel);
    addBox("Scoreboard supports", asset.footprint.width * 0.35, asset.footprint.height / 2, 0, 0.5, asset.footprint.height, 0.5, steel);
    addBox("Scoreboard screen", 0, asset.footprint.height, 0, asset.footprint.width, asset.footprint.height * 0.7, 0.65, makeMaterial(0x17221d));
  } else if (asset.catalogueId === "asset-tree") {
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, asset.footprint.height * 0.5, 8), makeMaterial(0x65472e));
    trunk.position.y = asset.footprint.height * 0.25;
    trunk.castShadow = true;
    trunk.userData.assetId = asset.id;
    group.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(asset.footprint.width * 0.45, 10, 8), makeMaterial(0x2e6b3e));
    crown.position.y = asset.footprint.height * 0.7;
    crown.castShadow = true;
    crown.userData.assetId = asset.id;
    group.add(crown);
  } else if (asset.catalogueId === "infra-streetlight") {
    addBox("Streetlight pole", 0, asset.footprint.height / 2, 0, 0.18, asset.footprint.height, 0.18, steel);
    addBox("Streetlight head", 0.5, asset.footprint.height, 0, 1.1, 0.16, 0.25, limeMat);
  } else if (asset.catalogueId === "infra-drainage") {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, asset.footprint.width, 12), makeMaterial(0x465e6d));
    pipe.rotation.z = Math.PI / 2;
    pipe.position.y = -0.45;
    pipe.userData.assetId = asset.id;
    group.add(pipe);


  } else if (asset.department === "INFRASTRUCTURE") {
    const f = asset.footprint;
    if (asset.catalogueId.includes("fence") || asset.catalogueId.includes("rail")) {
      const count = Math.max(2, Math.floor(f.width / 3) + 1);
      for (let i = 0; i < count; i++) {
        const x = -f.width / 2 + i * f.width / (count - 1);
        addBox("Infrastructure fence post", x, f.height * 0.5, 0, 0.16, f.height, 0.16, steel);
      }
      addBox("Fence mesh panel", 0, f.height * 0.58, 0, f.width, f.height * 0.76, Math.max(0.08, f.depth), makeMaterial(0x617b6c, 0.85, true));
      addBox("Fence top rail", 0, f.height * 0.95, 0, f.width, 0.12, 0.14, steel);
    } else if (asset.catalogueId === "asset-electronic-gate" || asset.catalogueId === "infra-access-gate") {
      addBox("Access gate post", -f.width * 0.42, f.height * 0.5, 0, 0.35, f.height, 0.35, steel);
      addBox("Access gate post", f.width * 0.42, f.height * 0.5, 0, 0.35, f.height, 0.35, steel);
      addBox("Access gate barrier", 0, f.height * 0.55, 0, f.width * 0.84, 0.18, 0.18, limeMat);
      addBox("Access control reader", -f.width * 0.42, f.height * 0.55, 0.32, 0.3, 0.7, 0.2, makeMaterial(0x253b31));
    } else if (asset.catalogueId === "asset-cctv-camera" || asset.catalogueId === "asset-pa-speaker" || asset.catalogueId === "infra-carpark-lighting") {
      addBox("Infrastructure pole", 0, f.height * 0.5, 0, 0.2, f.height, 0.2, steel);
      addBox(asset.catalogueId === "asset-cctv-camera" ? "CCTV camera housing" : asset.catalogueId === "asset-pa-speaker" ? "PA speaker cabinet" : "Car park light head",
        0.5, f.height * 0.94, 0, 0.85, 0.45, 0.4, asset.catalogueId === "infra-carpark-lighting" ? limeMat : makeMaterial(0x263b32));
    } else if (asset.catalogueId === "asset-water-fountain") {
      addBox("Fountain plinth", 0, f.height * 0.38, 0, f.width, f.height * 0.76, f.depth, concrete);
      addBox("Fountain basin", 0, f.height * 0.78, f.depth * 0.16, f.width * 0.9, 0.18, f.depth * 0.65, steel);
      addBox("Fountain tap", 0, f.height * 0.95, -f.depth * 0.2, 0.14, 0.45, 0.14, limeMat);
    } else if (asset.catalogueId === "asset-public-bin") {
      addBox("Waste bin body", 0, f.height * 0.45, 0, f.width, f.height * 0.9, f.depth, makeMaterial(0x43584b));
      addBox("Waste bin lid", 0, f.height * 0.94, 0, f.width * 1.08, 0.14, f.depth * 1.08, steel);
    } else if (asset.catalogueId === "asset-bollard") {
      addCylinder("Safety bollard", 0, f.height * 0.5, 0, f.width * 0.5, f.width * 0.5, f.height, limeMat);
    } else if (asset.catalogueId === "asset-garden-bed") {
      addBox("Landscape planter", 0, f.height * 0.5, 0, f.width, f.height, f.depth, makeMaterial(0x70543d));
      for (let i = 0; i < 5; i++) {
        const shrub = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 6), makeMaterial(0x3d7b4a));
        shrub.position.set(-f.width * 0.38 + i * f.width * 0.19, f.height + 0.55, 0);
        shrub.userData.assetId = asset.id;
        shrub.castShadow = true;
        group.add(shrub);
      }
    } else if (asset.catalogueId === "infra-pedestrian-crossing") {
      addBox("Crossing asphalt", 0, 0.05, 0, f.width, 0.1, f.depth, makeMaterial(0x414949));
      for (let i = 0; i < 6; i++) addBox("Crossing white stripe", -f.width * 0.4 + i * f.width * 0.16, 0.12, 0, f.width * 0.08, 0.025, f.depth * 0.8, line);
    } else if (asset.catalogueId === "infra-driveway" || asset.catalogueId === "infra-bike-path" || asset.catalogueId === "infra-kerb") {
      addBox("Paved infrastructure segment", 0, 0.06, 0, f.width, 0.12, f.depth, asset.catalogueId === "infra-bike-path" ? makeMaterial(0x6e8f79) : concrete);
      if (asset.catalogueId === "infra-kerb") addBox("Kerb edge", 0, 0.2, f.depth * 0.4, f.width, 0.28, 0.3, makeMaterial(0xb9c0bd));
    } else if (asset.catalogueId === "infra-access-ramp") {
      const ramp = addBox("Accessible ramp", 0, f.height * 0.5, 0, f.width, f.height, f.depth, concrete);
      ramp.rotation.z = -0.12;
      addBox("Ramp handrail", 0, f.height + 0.7, f.depth * 0.35, f.width, 0.12, 0.12, steel);
    } else if (asset.catalogueId === "infra-culvert" || asset.catalogueId === "infra-stormwater-pit") {
      addBox("Stormwater access structure", 0, 0.18, 0, f.width, 0.36, f.depth, makeMaterial(0x65716e));
      addBox("Stormwater grate", 0, 0.4, 0, f.width * 0.8, 0.08, f.depth * 0.8, steel);
    } else if (asset.catalogueId.includes("connection") || asset.catalogueId.includes("main") || asset.catalogueId === "infra-irrigation") {
      addCylinder("Utility service pipe", 0, 0.25, 0, 0.22, 0.22, f.width, makeMaterial(0x4b7180));
      addBox("Utility inspection cover", 0, 0.48, 0, 1.1, 0.12, 1.1, steel);
    } else {
      addBox("Infrastructure civil base", 0, Math.max(0.15, f.height * 0.25), 0, f.width, Math.max(0.3, f.height * 0.5), f.depth, concrete);
      addBox("Infrastructure marker", 0, Math.max(0.5, f.height * 0.6), 0, Math.min(1, f.width * 0.3), 0.25, Math.min(1, f.depth * 0.3), limeMat);
    }
  } else if (asset.department === "FACILITY" && !["asset-coach-shelter", "asset-player-bench", "asset-grandstand-module", "asset-bbq", "asset-vending-machine", "asset-picnic-table", "asset-training-equipment", "asset-gym-equipment", "asset-shade-sail"].includes(asset.catalogueId)) {
    const f = asset.footprint;
    addBox("Facility shell", 0, f.height * 0.44, 0, f.width, f.height * 0.88, f.depth, wall);
    addBox("Facility roof", 0, f.height * 0.9, 0, f.width + 0.8, 0.4, f.depth + 0.8, roof);
    const count = Math.max(2, Math.min(8, Math.floor(f.width / 5)));
    for (let i = 0; i < count; i++) {
      const x = -f.width * 0.38 + i * f.width * 0.76 / Math.max(1, count - 1);
      addBox("Facility window", x, f.height * 0.5, f.depth / 2 + 0.08, 1.8, Math.max(1, f.height * 0.25), 0.14, glass);
    }
    addBox("Facility entrance", 0, f.height * 0.2, f.depth / 2 + 0.1, Math.min(2.4, f.width * 0.12), Math.min(3, f.height * 0.4), 0.16, steel);
    addBox("Entrance canopy", 0, f.height * 0.55, f.depth / 2 + 1.2, Math.min(8, f.width * 0.4), 0.25, 2.4, limeMat);
    if (asset.catalogueId === "facility-indoor-court") {
      addBox("Indoor court floor", 0, 0.18, 0, f.width * 0.82, 0.08, f.depth * 0.78, makeMaterial(0x8b9e91));
      addBox("Indoor court roof truss", 0, f.height * 0.84, 0, f.width * 0.9, 0.3, 0.5, steel);
    } else if (asset.catalogueId === "facility-recovery-pool") {
      addBox("Recovery pool surround", 0, 0.2, 0, f.width * 0.72, 0.18, f.depth * 0.68, concrete);
      addBox("Recovery pool water", 0, 0.32, 0, f.width * 0.56, 0.1, f.depth * 0.5, makeMaterial(0x4c9db7, 0.2, true));
    } else if (asset.catalogueId === "facility-canteen") {
      addBox("Canteen service counter", 0, 1.1, f.depth * 0.18, f.width * 0.7, 1.1, 1, steel);
      addBox("Serving hatch", 0, f.height * 0.56, f.depth / 2 + 0.08, f.width * 0.5, 1.5, 0.14, glass);
    } else if (asset.catalogueId === "facility-maintenance-shed" || asset.catalogueId === "facility-equipment-store") {
      addBox("Workshop roller door", 0, f.height * 0.3, f.depth / 2 + 0.08, f.width * 0.55, f.height * 0.52, 0.16, steel);
    } else if (asset.catalogueId === "facility-cricket-nets") {
      for (let lane = 0; lane < 3; lane++) {
        const x = -f.width * 0.3 + lane * f.width * 0.3;
        addBox("Training net lane", x, f.height * 0.48, 0, 0.12, f.height * 0.9, f.depth * 0.9, makeMaterial(0x334c3e, 0.8, true));
      }
    }
  } else if (asset.catalogueId === "asset-coach-shelter" || asset.catalogueId === "asset-player-bench" || asset.catalogueId === "asset-grandstand-module") {
    const f = asset.footprint;
    if (asset.catalogueId === "asset-grandstand-module") {
      for (let tier = 0; tier < 4; tier++) {
        addBox("Grandstand seating tier", 0, 0.5 + tier * 0.72, -tier * 0.8, f.width, 0.5, f.depth * 0.22, concrete);
        addBox("Grandstand seat row", 0, 0.9 + tier * 0.72, -tier * 0.8, f.width * 0.92, 0.35, f.depth * 0.16, makeMaterial(0x3e5949));
      }
      addBox("Grandstand canopy", 0, 4.3, -f.depth * 0.3, f.width * 1.05, 0.28, f.depth * 0.7, roof);
    } else {
      addBox("Team shelter roof", 0, f.height * 0.9, 0, f.width + 0.4, 0.25, f.depth + 0.5, roof);
      for (const x of [-f.width * 0.45, f.width * 0.45]) addBox("Shelter support", x, f.height * 0.45, 0, 0.14, f.height * 0.9, 0.14, steel);
      addBox("Team bench seat", 0, 0.75, 0, f.width * 0.78, 0.35, f.depth * 0.3, makeMaterial(0x435e4e));
    }

  } else if (["asset-bbq", "asset-vending-machine", "asset-picnic-table", "asset-training-equipment", "asset-gym-equipment", "asset-shade-sail"].includes(asset.catalogueId)) {
    const f = asset.footprint;
    if (asset.catalogueId === "asset-bbq") {
      addBox("BBQ base cabinet", 0, 0.55, 0, f.width, 1.1, f.depth, steel);
      addBox("BBQ cooking plate", 0, 1.18, 0, f.width * 0.92, 0.16, f.depth * 0.92, makeMaterial(0x262b2a));
      addBox("BBQ hood", 0, 2, -f.depth * 0.22, f.width * 0.82, 0.9, 0.3, roof);
    } else if (asset.catalogueId === "asset-vending-machine") {
      addBox("Vending cabinet", 0, f.height * 0.48, 0, f.width, f.height * 0.96, f.depth, makeMaterial(0x364b43));
      addBox("Vending display", 0, f.height * 0.62, f.depth / 2 + 0.06, f.width * 0.7, f.height * 0.5, 0.12, glass);
      addBox("Vending collection panel", 0, f.height * 0.18, f.depth / 2 + 0.08, f.width * 0.72, 0.3, 0.12, limeMat);
    } else if (asset.catalogueId === "asset-picnic-table") {
      addBox("Picnic table top", 0, 1.1, 0, f.width, 0.18, f.depth * 0.4, makeMaterial(0x76583c));
      for (const x of [-f.width * 0.35, f.width * 0.35]) addBox("Picnic table support", x, 0.55, 0, 0.16, 1.1, 0.16, steel);
      for (const z of [-f.depth * 0.36, f.depth * 0.36]) addBox("Picnic bench", 0, 0.58, z, f.width * 0.92, 0.16, 0.48, makeMaterial(0x76583c));
    } else if (asset.catalogueId === "asset-shade-sail") {
      for (const x of [-f.width * 0.42, f.width * 0.42]) for (const z of [-f.depth * 0.42, f.depth * 0.42]) addBox("Shade sail post", x, f.height * 0.5, z, 0.18, f.height, 0.18, steel);
      addBox("Shade sail canopy", 0, f.height * 0.92, 0, f.width, 0.22, f.depth, makeMaterial(0x9ebd70, 0.7, true));
    } else {
      addBox("Training equipment mat", 0, 0.12, 0, f.width, 0.24, f.depth, makeMaterial(0x4d5f4f));
      for (let i = 0; i < 4; i++) addCylinder("Training equipment bag", -f.width * 0.35 + i * f.width * 0.23, f.height * 0.34, 0, 0.45, 0.5, f.height * 0.65, makeMaterial(0x3d5148));
      addBox("Gym equipment rack", 0, f.height * 0.65, -f.depth * 0.28, f.width * 0.82, 0.16, 0.16, steel);
    }
  } else {
    const f = asset.footprint;
    const body = addBox(asset.name, 0, Math.max(f.height / 2, 0.2), 0, f.width, Math.max(f.height, 0.4), f.depth, makeMaterial(asset.department === "FACILITY" ? 0x89968b : 0x5d7462));
    body.userData.assetId = asset.id;
    if (asset.catalogueId === "asset-goalposts") {
      body.visible = false;
      for (const z of [-2.75, 2.75]) addBox("Goal upright", 0, 8, z, 0.28, 16, 0.28, makeMaterial(0xf5f2e5));
      addBox("Goal crossbar", 0, 3, 0, 0.28, 0.28, 5.5, makeMaterial(0xf5f2e5));
    }
  }

  const outlineGeometry = new THREE.EdgesGeometry(new THREE.BoxGeometry(
    asset.footprint.width,
    Math.max(asset.footprint.height, 0.2),
    asset.footprint.depth
  ));
  const helper = new THREE.LineSegments(outlineGeometry, new THREE.LineBasicMaterial({ color: lime }));
  helper.position.y = Math.max(asset.footprint.height, 0.2) / 2;
  helper.visible = false;
  helper.name = "Selection outline";
  group.add(helper);
  return group;
}

export default function ThreeConstructionViewport({ environmentId, state, selectedItem, selectedAssetId, mode, placementMode, placementRotation, onBuild, onMove, onSelect }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const assetLayerRef = useRef<THREE.Group | null>(null);
  const planPreviewRef = useRef<THREE.Group | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const groundMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const gridMaterialRef = useRef<THREE.Material | THREE.Material[] | null>(null);
  const environmentLayerRef = useRef<THREE.Group | null>(null);
  const callbacksRef = useRef({ onBuild, onMove, onSelect });
  const stateRef = useRef({ state, selectedItem, selectedAssetId, mode, placementMode, placementRotation });
  useEffect(() => { callbacksRef.current = { onBuild, onMove, onSelect }; }, [onBuild, onMove, onSelect]);
  useEffect(() => { stateRef.current = { state, selectedItem, selectedAssetId, mode, placementMode, placementRotation }; }, [state, selectedItem, selectedAssetId, mode, placementMode]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x9fc7d4);
    scene.fog = new THREE.Fog(0x9fc7d4, 360, 900);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 1600);
    camera.position.set(285, 245, 330);
    const isMobileRenderProfile = window.matchMedia("(max-width: 768px), (pointer: coarse)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: !isMobileRenderProfile, powerPreference: isMobileRenderProfile ? "low-power" : "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileRenderProfile ? 1.15 : 1.6));
    renderer.shadowMap.enabled = !isMobileRenderProfile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0, 0);
    controls.enableDamping = true;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.minDistance = 18;
    controls.maxDistance = 780;

    scene.add(new THREE.HemisphereLight(0xe8f5ff, 0x46513b, 2));
    const sun = new THREE.DirectionalLight(0xfff4dc, 2.3);
    sun.position.set(-140, 230, 170);
    sun.castShadow = !isMobileRenderProfile;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -300;
    sun.shadow.camera.right = 300;
    sun.shadow.camera.top = 300;
    sun.shadow.camera.bottom = -300;
    scene.add(sun);

    const groundMaterial = makeMaterial(0x557a4e) as THREE.MeshStandardMaterial;
    groundMaterialRef.current = groundMaterial;
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(520, 420), groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.22;
    ground.receiveShadow = true;
    ground.name = "Property ground";
    scene.add(ground);

    const grid = new THREE.GridHelper(520, 104, 0x9ab29b, 0x708c75);
    grid.position.y = -0.08;
    grid.material.transparent = true;
    grid.material.opacity = 0.2;
    gridMaterialRef.current = grid.material;
    scene.add(grid);

    const propertyEdge = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(520, 0.1, 420)),
      new THREE.LineBasicMaterial({ color: 0xa8f23d })
    );
    propertyEdge.position.y = 0.02;
    scene.add(propertyEdge);

    const assetLayer = new THREE.Group();
    assetLayer.name = "Franchise construction assets";
    scene.add(assetLayer);
    assetLayerRef.current = assetLayer;

    const placementPlane = new THREE.Mesh(new THREE.PlaneGeometry(520, 420), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
    placementPlane.rotation.x = -Math.PI / 2;
    placementPlane.position.y = 0.01;
    scene.add(placementPlane);

    const preview = new THREE.Group();
    const previewMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: lime, transparent: true, opacity: 0.28, depthWrite: false })
    );
    const previewEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)),
      new THREE.LineBasicMaterial({ color: lime })
    );
    preview.add(previewMesh, previewEdges);
    preview.visible = false;
    scene.add(preview);
    planPreviewRef.current = preview;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let frame = 0;
    let disposed = false;
    const resize = () => {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(host);
    resize();

    let pointerDown: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => { pointerDown = { x: event.clientX, y: event.clientY }; };
    const onPointerMove = (event: PointerEvent) => {
      const current = stateRef.current;
      const asset = current.state.assets.find(entry => entry.id === current.selectedAssetId);
      const footprint = current.mode === "BUILD" ? current.selectedItem?.footprint : current.mode === "EDIT" ? asset?.footprint : undefined;
      if (!footprint || (current.mode !== "BUILD" && current.mode !== "EDIT")) {
        preview.visible = false;
        return;
      }
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hit = raycaster.intersectObject(placementPlane, false)[0];
      if (!hit) { preview.visible = false; return; }
      const x = current.placementMode === "GRID" ? Math.round(hit.point.x / current.state.gridSize) * current.state.gridSize : hit.point.x;
      const z = current.placementMode === "GRID" ? Math.round(hit.point.z / current.state.gridSize) * current.state.gridSize : hit.point.z;
      const rotation = current.mode === "BUILD" ? current.placementRotation : asset?.position.rotation ?? 0;
      const validation = validateAssetPlacement(current.state, { footprint }, { x, z, rotation }, current.mode === "EDIT" ? current.selectedAssetId ?? undefined : undefined);
      const width = Math.abs(Math.cos(rotation)) > 0.5 ? footprint.width : footprint.depth;
      const depth = Math.abs(Math.cos(rotation)) > 0.5 ? footprint.depth : footprint.width;
      const previewHeight = Math.max(footprint.height, 0.16);
      preview.scale.set(width, previewHeight, depth);
      previewMesh.position.y = 0.5;
      previewEdges.position.y = 0.5;
      (previewMesh.material as THREE.MeshBasicMaterial).color.setHex(validation.valid ? lime : 0xff5555);
      (previewEdges.material as THREE.LineBasicMaterial).color.setHex(validation.valid ? lime : 0xff5555);
      preview.position.set(x, 0, z);
      preview.rotation.y = rotation;
      preview.visible = true;
    };
    const onPointerUp = (event: PointerEvent) => {
      if (!pointerDown || Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y) > 7) {
        pointerDown = null;
        return;
      }
      pointerDown = null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const current = stateRef.current;
      const hits = raycaster.intersectObjects(assetLayer.children, true);
      const selected = hits.find(hit => {
        let object: THREE.Object3D | null = hit.object;
        while (object && object !== assetLayer) {
          if (object.userData.assetId) return true;
          object = object.parent;
        }
        return false;
      });
      if (selected) {
        let object: THREE.Object3D | null = selected.object;
        while (object && object !== assetLayer && !object.userData.assetId) object = object.parent;
        if (object?.userData.assetId) {
          callbacksRef.current.onSelect(String(object.userData.assetId));
          return;
        }
      }
      const groundHit = raycaster.intersectObject(placementPlane, false)[0];
      if (!groundHit) return;
      const x = current.placementMode === "GRID" ? Math.round(groundHit.point.x / current.state.gridSize) * current.state.gridSize : groundHit.point.x;
      const z = current.placementMode === "GRID" ? Math.round(groundHit.point.z / current.state.gridSize) * current.state.gridSize : groundHit.point.z;
      if (current.mode === "BUILD" && current.selectedItem) callbacksRef.current.onBuild(current.selectedItem.id, x, z);
      else if (current.mode === "EDIT" && current.selectedAssetId) callbacksRef.current.onMove(current.selectedAssetId, x, z);
    };
    renderer.domElement.addEventListener("pointerdown", onPointerDown);
    renderer.domElement.addEventListener("pointermove", onPointerMove);
    renderer.domElement.addEventListener("pointerup", onPointerUp);
    renderer.domElement.addEventListener("pointerleave", () => { preview.visible = false; });

    let documentVisible = !document.hidden;
    const animate = () => {
      if (disposed || !documentVisible) return;
      controls.update();
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    const onVisibilityChange = () => {
      documentVisible = !document.hidden;
      if (documentVisible) animate();
      else cancelAnimationFrame(frame);
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    animate();

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      renderer.domElement.removeEventListener("pointerdown", onPointerDown);
      renderer.domElement.removeEventListener("pointermove", onPointerMove);
      renderer.domElement.removeEventListener("pointerup", onPointerUp);
      controls.dispose();
      assetLayerRef.current = null;
      sceneRef.current = null;
      planPreviewRef.current = null;
      groundMaterialRef.current = null;
      gridMaterialRef.current = null;
      environmentLayerRef.current = null;
      scene.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const previous = environmentLayerRef.current;
    if (previous) {
      scene.remove(previous);
      previous.traverse(object => {
        if (object instanceof THREE.Mesh) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
    }
    const next = createPrecinctEnvironmentScenery(getPrecinctEnvironmentProfile(environmentId));
    scene.add(next);
    environmentLayerRef.current = next;
  }, [environmentId]);

  useEffect(() => {
    const profile = getPrecinctEnvironmentProfile(environmentId);
    const scene = sceneRef.current;
    if (scene) {
      scene.background = new THREE.Color(profile.skyColor);
      if (scene.fog instanceof THREE.Fog) scene.fog.color.setHex(profile.fogColor);
    }
    groundMaterialRef.current?.color.setHex(profile.groundColor);
    const grid = gridMaterialRef.current;
    if (grid) {
      const materials = Array.isArray(grid) ? grid : [grid];
      if (materials[0] instanceof THREE.LineBasicMaterial) materials[0].color.setHex(profile.gridPrimary);
      if (materials[1] instanceof THREE.LineBasicMaterial) materials[1].color.setHex(profile.gridSecondary);
    }
  }, [environmentId]);

  useEffect(() => {
    const preview = planPreviewRef.current;
    if (!preview) return;
    if (!buildingPlan || !selectedItem || buildingPlan.itemId !== selectedItem.id) { preview.visible = false; return; }
    const width = Math.abs(Math.cos(buildingPlan.rotation)) > 0.5 ? selectedItem.footprint.width : selectedItem.footprint.depth;
    const depth = Math.abs(Math.cos(buildingPlan.rotation)) > 0.5 ? selectedItem.footprint.depth : selectedItem.footprint.width;
    const height = Math.max(selectedItem.footprint.height, 0.2);
    preview.scale.set(width, height, depth);
    preview.position.set(buildingPlan.position.x, height / 2, buildingPlan.position.z);
    preview.rotation.y = buildingPlan.rotation;
    preview.visible = true;
  }, [buildingPlan, selectedItem]);

  useEffect(() => {
    const layer = assetLayerRef.current;
    if (!layer) return;
    for (const child of [...layer.children]) {
      layer.remove(child);
      child.traverse(object => {
        if (object instanceof THREE.Mesh || object instanceof THREE.LineSegments || object instanceof THREE.Box3Helper) {
          object.geometry.dispose();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
    }
    for (const asset of state.assets) {
      if (asset.status === "DECOMMISSIONED") continue;
      const model = createAssetModel(asset);
      const helper = model.children.find(child => child.name === "Selection outline");
      if (helper) helper.visible = asset.id === selectedAssetId;
      layer.add(model);
    }
  }, [state.assets, selectedAssetId]);

  return <div ref={hostRef} className="construction-three-viewport" aria-label="Interactive three-dimensional franchise property. Drag to orbit and scroll or pinch to zoom. Building locations are allocated by the DFM Building Planner." />;
}
