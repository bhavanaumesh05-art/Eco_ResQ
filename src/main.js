import * as THREE from 'three';
import './style.css';

// =====================================================
// USER INTERFACE
// =====================================================

const opening = document.getElementById('opening-screen');
const missionScreen = document.getElementById('mission-screen');
const gameUI = document.getElementById('game-interface');
const completionScreen = document.getElementById('completion-screen');
const container = document.getElementById('game-container');

const message = document.getElementById('message');
const scoreDisplay = document.getElementById('score');
const progress = document.getElementById('progress');
const objectiveTitle = document.getElementById('objective-title');
const objectiveDescription = document.getElementById('objective-description');
const missionName = document.getElementById('mission-name');

const rescueTools = document.getElementById('rescue-tools');
const wasteTools = document.getElementById('waste-tools');
const selectedToolDisplay = document.getElementById('selected-tool');
const carriedItemDisplay = document.getElementById('carried-item');

// Waste sorting choices appear only after the player picks up an item.
const wasteSortPanel = document.createElement('div');
wasteSortPanel.id = 'waste-sort-panel';
wasteSortPanel.innerHTML = `
    <div class="waste-sort-card">
        <div class="waste-sort-kicker">WASTE COLLECTED</div>
        <h2 id="waste-sort-title">Choose the correct dustbin</h2>
        <p id="waste-sort-item">Select where this waste belongs.</p>
        <div class="waste-bin-options">
            <button class="waste-bin-option" data-waste-type="wet"><span class="bin-color wet-bin"></span><span><strong>WET WASTE</strong><small>Food scraps, peels</small></span><kbd>1</kbd></button>
            <button class="waste-bin-option" data-waste-type="dry"><span class="bin-color dry-bin"></span><span><strong>DRY WASTE</strong><small>Paper, plastic</small></span><kbd>2</kbd></button>
            <button class="waste-bin-option" data-waste-type="electronic"><span class="bin-color electronic-bin"></span><span><strong>E-WASTE</strong><small>Batteries, chargers</small></span><kbd>3</kbd></button>
            <button class="waste-bin-option" data-waste-type="glass"><span class="bin-color glass-bin"></span><span><strong>GLASS</strong><small>Bottles, jars</small></span><kbd>4</kbd></button>
        </div>
        <div id="waste-sort-feedback">Choose a dustbin to sort the item.</div>
    </div>
`;
document.body.appendChild(wasteSortPanel);

const wasteSortStyle = document.createElement('style');
wasteSortStyle.textContent = `
#waste-sort-panel{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;padding:18px;background:rgba(3,12,18,.72);backdrop-filter:blur(7px)}
#waste-sort-panel.visible{display:flex}
.waste-sort-card{width:min(470px,100%);padding:26px;background:#101f25;border:1px solid rgba(240,200,121,.65);border-radius:18px;box-shadow:0 20px 70px rgba(0,0,0,.55);color:#f4f3e9;font-family:Arial,sans-serif}
.waste-sort-kicker{font-size:11px;letter-spacing:3px;font-weight:900;color:#83d8a8}
.waste-sort-card h2{margin:9px 0 6px;font-size:25px;color:#fff}
.waste-sort-card p{margin:0 0 18px;color:#c5d0d1;font-size:14px}
.waste-bin-options{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.waste-bin-option{display:flex;align-items:center;gap:10px;text-align:left;padding:13px 10px;background:#1b3038;color:#fff;border:1px solid #40545a;border-radius:11px;cursor:pointer;min-height:72px}
.waste-bin-option:hover{background:#29434b;border-color:#f0c879;transform:translateY(-1px)}
.waste-bin-option strong,.waste-bin-option small{display:block}
.waste-bin-option strong{font-size:12px;letter-spacing:.7px}
.waste-bin-option small{margin-top:4px;color:#bdc9c9;font-size:10px}
.waste-bin-option kbd{margin-left:auto;padding:3px 7px;border-radius:5px;background:#0c171c;color:#f0c879;font-weight:900}
.bin-color{width:19px;height:27px;flex:0 0 19px;border-radius:4px 4px 6px 6px;border:2px solid rgba(255,255,255,.5);box-shadow:inset 0 4px rgba(255,255,255,.15)}
.wet-bin{background:#36a765}.dry-bin{background:#318bd1}.electronic-bin{background:#9762c8}.glass-bin{background:#d9b53b}
#waste-sort-feedback{margin-top:15px;min-height:20px;color:#f0c879;font-size:12px;font-weight:800;text-align:center}
@media(max-width:480px){.waste-sort-card{padding:18px}.waste-sort-card h2{font-size:21px}.waste-bin-options{grid-template-columns:1fr}}
`;
document.head.appendChild(wasteSortStyle);



// =====================================================
// WASTE MISSION TIMER AND PROGRESS HUD
// =====================================================

const wasteHud = document.createElement('div');

wasteHud.id = 'waste-hud';

wasteHud.innerHTML = `
    <div class="waste-hud-heading">
        <span>WASTE WARRIOR</span>
        <span id="waste-time">01:30</span>
    </div>

    <div class="waste-hud-label">
        <span>WASTE SORTED</span>
        <strong id="waste-count">0 / 8</strong>
    </div>

    <div class="waste-progress-track">
        <div id="waste-progress-fill"></div>
    </div>

    <div class="waste-hud-footer">
        <span>MISSION PROGRESS</span>
        <span id="waste-percent">0%</span>
    </div>
`;

document.body.appendChild(wasteHud);

const wasteHudStyle = document.createElement('style');

wasteHudStyle.textContent = `
#waste-hud {
    display: none;
    position: fixed;
    z-index: 12;
    top: 92px;
    left: 25px;
    width: 255px;
    padding: 15px;
    background: rgba(5, 17, 24, 0.94);
    border: 1px solid rgba(216, 190, 133, 0.65);
    border-radius: 10px;
    color: white;
    font-family: Arial, sans-serif;
    box-shadow: 0 8px 30px rgba(0,0,0,.35);
}

.waste-hud-heading,
.waste-hud-label,
.waste-hud-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
}

.waste-hud-heading {
    color: #f0c879;
    font-size: 12px;
    font-weight: 900;
    letter-spacing: 1.5px;
    margin-bottom: 17px;
}

#waste-time {
    font-size: 22px;
    color: #83dfa5;
    font-weight: 900;
    letter-spacing: 1px;
}

#waste-hud.urgent #waste-time {
    color: #ff5555;
}

.waste-hud-label {
    font-size: 11px;
    color: #d5e0e2;
    margin-bottom: 9px;
}

#waste-count {
    color: #83dfa5;
}

.waste-progress-track {
    width: 100%;
    height: 10px;
    background: #30434a;
    border-radius: 20px;
    overflow: hidden;
}

#waste-progress-fill {
    height: 100%;
    width: 0%;
    background: #42c982;
    border-radius: 20px;
    transition: width .3s ease;
}

.waste-hud-footer {
    margin-top: 9px;
    font-size: 9px;
    letter-spacing: 1px;
    color: #aab9bc;
}

#waste-percent {
    color: #f0c879;
    font-weight: bold;
}

@media(max-width:700px) {
    #waste-hud {
        left: 10px;
        top: 80px;
        width: 190px;
        padding: 11px;
    }
}
`;

document.head.appendChild(wasteHudStyle);


function showWasteSortPanel() {
    if (!carriedWaste) return;
    document.getElementById('waste-sort-item').textContent = `You picked up: ${carriedWaste.name}. Which dustbin should it go into?`;
    document.getElementById('waste-sort-feedback').textContent = 'Choose a dustbin to sort the item.';
    wasteSortPanel.classList.add('visible');
    document.exitPointerLock?.();
}

function hideWasteSortPanel() {
    wasteSortPanel.classList.remove('visible');
}

wasteSortPanel.querySelectorAll('[data-waste-type]').forEach(button => {
    button.addEventListener('click', () => sortWaste(button.dataset.wasteType));
});

let mission = null;
let score = 0;
let selectedTool = null;
let rescued = 0;
let wasteCollected = 0;
let wasteCorrect = 0;
let carriedWaste = null;
let gameActive = false;

const WASTE_TIME_LIMIT = 90;
let wasteTimeRemaining = WASTE_TIME_LIMIT;

function updateWasteHUD() {
    const minutes = Math.floor(wasteTimeRemaining / 60);
    const seconds = Math.floor(wasteTimeRemaining % 60);

    document.getElementById('waste-time').textContent =
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    const totalItems = wasteItems.length;
    const percentage = totalItems > 0
        ? (wasteCollected / totalItems) * 100
        : 0;

    document.getElementById('waste-count').textContent =
        `${wasteCollected} / ${totalItems}`;

    document.getElementById('waste-progress-fill').style.width =
        `${percentage}%`;

    document.getElementById('waste-percent').textContent =
        `${Math.round(percentage)}%`;

    wasteHud.classList.toggle('urgent', wasteTimeRemaining <= 20);
}

let yaw = 0;
let pitch = 0.2;
let mouseLocked = false;

// =====================================================
// MINI-MAP
// =====================================================

const mapPanel = document.createElement('div');
mapPanel.id = 'mini-map-panel';

mapPanel.innerHTML = `
    <div class="mini-map-heading">
        <span>RIVERTON MAP</span>
        <span id="map-status">LIVE</span>
    </div>

    <canvas id="mini-map" width="240" height="240"></canvas>

    <div class="mini-map-legend">
        <span><i class="legend-player"></i> YOU</span>
        <span><i class="legend-rescue"></i> RESCUE</span>
        <span><i class="legend-waste"></i> WASTE</span>
        <span><i class="legend-bin"></i> BINS</span>
    </div>
`;

document.body.appendChild(mapPanel);

const mapCanvas = document.getElementById('mini-map');
const mapContext = mapCanvas.getContext('2d');

const mapStyle = document.createElement('style');

mapStyle.textContent = `
#mini-map-panel {
    position: fixed;
    z-index: 8;
    top: 92px;
    right: 25px;
    width: 255px;
    padding: 10px;
    background: rgba(5,17,24,.91);
    border: 1px solid rgba(216,190,133,.55);
    box-shadow: 0 8px 35px rgba(0,0,0,.4);
    backdrop-filter: blur(10px);
    display: none;
    pointer-events: none;
}

#mini-map {
    width: 100%;
    display: block;
    border: 1px solid rgba(255,255,255,.12);
}

.mini-map-heading {
    display: flex;
    justify-content: space-between;
    color: #f0c879;
    font-size: 10px;
    font-weight: 900;
    letter-spacing: 2px;
    margin-bottom: 8px;
}

#map-status {
    color: #7ee0a0;
}

.mini-map-legend {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin-top: 9px;
    color: #d5e0e2;
    font-size: 8px;
    font-weight: 800;
}

.mini-map-legend span {
    display: flex;
    align-items: center;
    gap: 4px;
}

.mini-map-legend i {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 50%;
}

.legend-player { background: #ffffff; }
.legend-rescue { background: #ffb94f; }
.legend-waste { background: #5bd7a3; }
.legend-bin { background: #5aa8ff; }

@media(max-width:700px) {
    #mini-map-panel {
        width: 175px;
        right: 10px;
        top: 80px;
    }

    .mini-map-legend {
        font-size: 7px;
    }
}
`;

document.head.appendChild(mapStyle);

// =====================================================
// THREE.JS SCENE
// =====================================================

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x9aafbb);
scene.fog = new THREE.FogExp2(0x9aafbb, 0.0038);

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    500
);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance'
});

renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// =====================================================
// LIGHTING
// =====================================================


// =====================================================
// REALISTIC CITY LIGHTING
// =====================================================

const skyLight = new THREE.HemisphereLight(
    0xd8eaff,
    0x455345,
    2.0
);

scene.add(skyLight);

const sunlight = new THREE.DirectionalLight(
    0xffe0b0,
    3.2
);

sunlight.position.set(-45, 75, 35);
sunlight.castShadow = true;

sunlight.shadow.mapSize.set(2048, 2048);

sunlight.shadow.camera.left = -110;
sunlight.shadow.camera.right = 110;
sunlight.shadow.camera.top = 110;
sunlight.shadow.camera.bottom = -110;

sunlight.shadow.camera.near = 1;
sunlight.shadow.camera.far = 220;

sunlight.shadow.bias = -0.0003;
sunlight.shadow.normalBias = 0.03;

scene.add(sunlight);

const ambientLight = new THREE.AmbientLight(
    0xffffff,
    0.45
);

scene.add(ambientLight);


// =====================================================
// MATERIALS
// =====================================================

const mat = {
    ground: new THREE.MeshStandardMaterial({ color: 0x657a70 }),
    grass: new THREE.MeshStandardMaterial({ color: 0x476d50 }),

    road: new THREE.MeshStandardMaterial({
        color: 0x303b43,
        roughness: 0.95
    }),

    pavement: new THREE.MeshStandardMaterial({
        color: 0x9b9b8c
    }),

    building: [
        new THREE.MeshStandardMaterial({ color: 0x87969a, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0xb18b70, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x607f89, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x9d9b85, roughness: 0.85 }),
        new THREE.MeshStandardMaterial({ color: 0x6d7a80, roughness: 0.85 })
    ],

    roof: new THREE.MeshStandardMaterial({ color: 0x34444b }),

    window: new THREE.MeshStandardMaterial({
        color: 0xffd995,
        emissive: 0xffa94f,
        emissiveIntensity: 0.8
    }),

    darkWindow: new THREE.MeshStandardMaterial({
        color: 0x23353e
    }),

    yellow: new THREE.MeshStandardMaterial({ color: 0xf1bb3e }),
    black: new THREE.MeshStandardMaterial({ color: 0x202d35 }),
    skin: new THREE.MeshStandardMaterial({ color: 0xb77b57 }),

    water: new THREE.MeshPhysicalMaterial({
        color: 0x176b86,
        transparent: true,
        opacity: 0.88,
        roughness: 0.24,
        metalness: 0.12,
        clearcoat: 0.9,
        clearcoatRoughness: 0.12,
        side: THREE.DoubleSide
    }),

    wet: new THREE.MeshStandardMaterial({ color: 0x46a96b }),
    dry: new THREE.MeshStandardMaterial({ color: 0x318bd1 }),
    electronic: new THREE.MeshStandardMaterial({ color: 0x9762c8 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x35bcb5 }),

    metal: new THREE.MeshStandardMaterial({
        color: 0x57636a,
        metalness: 0.7,
        roughness: 0.3
    })
};

function makeBox(parent, w, h, d, material, x, y, z) {
    const object = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        material
    );

    object.position.set(x, y, z);
    object.castShadow = true;
    object.receiveShadow = true;

    parent.add(object);

    return object;
}

// =====================================================
// COLLISION SYSTEM
// =====================================================

const buildingFootprints = [];
const solidObstacles = [];

function addObstacle(x, z, width, depth, obstacleMission = null) {
    solidObstacles.push({
        minX: x - width / 2,
        maxX: x + width / 2,
        minZ: z - depth / 2,
        maxZ: z + depth / 2,
        mission: obstacleMission
    });
}

function isBlockedAt(x, z) {
    const playerRadius = 0.9;

    for (const obstacle of solidObstacles) {
        if (obstacle.mission && obstacle.mission !== mission) {
            continue;
        }

        const closestX = THREE.MathUtils.clamp(
            x,
            obstacle.minX,
            obstacle.maxX
        );

        const closestZ = THREE.MathUtils.clamp(
            z,
            obstacle.minZ,
            obstacle.maxZ
        );

        const dx = x - closestX;
        const dz = z - closestZ;

        if (
            dx * dx + dz * dz <
            playerRadius * playerRadius
        ) {
            return true;
        }
    }

    // Rooftop rescue building collision
    for (const rescue of interactionObjects) {
        if (
            !rescue.rooftopBuilding ||
            !rescue.group.visible ||
            !rescue.rooftopBuilding.visible
        ) {
            continue;
        }
        const buildingX = rescue.group.position.x;
        const buildingZ = rescue.group.position.z;
        
        const minX = buildingX - 6.5;
        const maxX = buildingX + 6.5;
        const minZ = buildingZ - 6.5;
        const maxZ = buildingZ + 6.5;
        
        const closestX = THREE.MathUtils.clamp(x, minX, maxX);
        const closestZ = THREE.MathUtils.clamp(z, minZ, maxZ);
        
        const dx = x - closestX;
        const dz = z - closestZ;
        
        if (dx * dx + dz * dz < playerRadius * playerRadius) {
            return true;
        }
    }

    return false;
}

// =====================================================
// GROUND AND ROADS
// =====================================================


// =====================================================
// GROUND AND REALISTIC ROADS
// =====================================================

makeBox(scene, 220, 1, 220, mat.ground, 0, -0.6, 0);

// Road materials
const asphaltMaterial = new THREE.MeshStandardMaterial({
    color: 0x252d32,
    roughness: 0.96,
    metalness: 0.02
});

const sidewalkMaterial = new THREE.MeshStandardMaterial({
    color: 0xaaa99f,
    roughness: 0.95
});

const curbMaterial = new THREE.MeshStandardMaterial({
    color: 0x626b6d,
    roughness: 0.9
});

const roadLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xe9e5d4,
    roughness: 0.8
});

const yellowLineMaterial = new THREE.MeshStandardMaterial({
    color: 0xe5bd55,
    roughness: 0.8
});

function createRoads() {

    // Vertical roads
    for (let x = -100; x <= 100; x += 40) {

        makeBox(
            scene, 15, 0.12, 220,
            asphaltMaterial, x, -0.05, 0
        );

        // Sidewalks
        makeBox(
            scene, 2.4, 0.18, 220,
            sidewalkMaterial, x - 8.8, 0, 0
        );

        makeBox(
            scene, 2.4, 0.18, 220,
            sidewalkMaterial, x + 8.8, 0, 0
        );

        // Raised curbs
        makeBox(
            scene, 0.25, 0.3, 220,
            curbMaterial, x - 7.55, 0.08, 0
        );

        makeBox(
            scene, 0.25, 0.3, 220,
            curbMaterial, x + 7.55, 0.08, 0
        );

        // Broken white lane markings
        for (let z = -105; z < 105; z += 12) {
            makeBox(
                scene, 0.16, 0.035, 5,
                roadLineMaterial, x, 0.025, z
            );
        }

        // Yellow road edge markings
        makeBox(
            scene, 0.12, 0.025, 220,
            yellowLineMaterial, x - 6.7, 0.025, 0
        );

        makeBox(
            scene, 0.12, 0.025, 220,
            yellowLineMaterial, x + 6.7, 0.025, 0
        );
    }

    // Horizontal roads
    for (let z = -100; z <= 100; z += 40) {

        makeBox(
            scene, 220, 0.12, 15,
            asphaltMaterial, 0, -0.05, z
        );

        // Sidewalks
        makeBox(
            scene, 220, 0.18, 2.4,
            sidewalkMaterial, 0, 0, z - 8.8
        );

        makeBox(
            scene, 220, 0.18, 2.4,
            sidewalkMaterial, 0, 0, z + 8.8
        );

        // Raised curbs
        makeBox(
            scene, 220, 0.3, 0.25,
            curbMaterial, 0, 0.08, z - 7.55
        );

        makeBox(
            scene, 220, 0.3, 0.25,
            curbMaterial, 0, 0.08, z + 7.55
        );

        // Broken white lane markings
        for (let x = -105; x < 105; x += 12) {
            makeBox(
                scene, 5, 0.035, 0.16,
                roadLineMaterial, x, 0.025, z
            );
        }

        // Yellow road edge markings
        makeBox(
            scene, 220, 0.025, 0.12,
            yellowLineMaterial, 0, 0.025, z - 6.7
        );

        makeBox(
            scene, 220, 0.025, 0.12,
            yellowLineMaterial, 0, 0.025, z + 6.7
        );
    }

    // Pedestrian crossings at intersections
    for (let x = -100; x <= 100; x += 40) {
        for (let z = -100; z <= 100; z += 40) {

            for (let i = -3; i <= 3; i++) {

                makeBox(
                    scene, 0.85, 0.045, 5,
                    roadLineMaterial,
                    x + i * 1.25,
                    0.04,
                    z - 4
                );

                makeBox(
                    scene, 5, 0.045, 0.85,
                    roadLineMaterial,
                    x - 4,
                    0.04,
                    z + i * 1.25
                );
            }
        }
    }
}

createRoads();

// =====================================================
// BUILDINGS
// =====================================================

function createBuilding(x, z) {
    const width = 10 + Math.random() * 4;
    const depth = 10 + Math.random() * 4;

    const floors = 2 + Math.floor(Math.random() * 4);
    const height = floors * 3.5;

    const material = mat.building[
        Math.floor(Math.random() * mat.building.length)
    ];

    const group = new THREE.Group();

    group.position.set(x, 0, z);
    scene.add(group);

    makeBox(group, width, height, depth, material, 0, height / 2, 0);

    makeBox(
        group,
        width + 0.6,
        0.65,
        depth + 0.6,
        mat.roof,
        0,
        height + 0.3,
        0
    );

    for (let floor = 0; floor < floors; floor++) {
        for (let column = 0; column < 3; column++) {
            const wx = (column - 1) * width / 3;
            const wy = 1.7 + floor * 3.5;

            const windowMaterial = Math.random() > 0.28
                ? mat.window
                : mat.darkWindow;

            makeBox(group, 1.5, 1.6, 0.08, windowMaterial, wx, wy, depth / 2 + 0.05);
            makeBox(group, 1.5, 1.6, 0.08, windowMaterial, wx, wy, -depth / 2 - 0.05);

            makeBox(group, 0.08, 1.6, 1.5, windowMaterial, width / 2 + 0.05, wy, wx);
            makeBox(group, 0.08, 1.6, 1.5, windowMaterial, -width / 2 - 0.05, wy, wx);
        }
    }

    makeBox(group, 2, 3, 0.25, mat.black, 0, 1.5, depth / 2 + 0.15);

    for (let floor = 1; floor < floors; floor++) {
        makeBox(
            group,
            width * 0.65,
            0.15,
            1.2,
            mat.metal,
            0,
            floor * 3.5 + 0.15,
            depth / 2 + 0.7
        );
    }

    if (Math.random() > 0.5) {
        makeBox(group, 2, 1.5, 2, mat.metal, 2, height + 1.3, 1);
    }

    buildingFootprints.push({
        x,
        z,
        width,
        depth
    });

    addObstacle(x, z, width + 1.5, depth + 1.5);
}
// Generate buildings once.
for (let x = -90; x <= 90; x += 20) {
    for (let z = -90; z <= 90; z += 20) {

        const nearSecondRescue =
            Math.hypot(x + 80, z - 75) < 20;

        if (!nearSecondRescue && Math.random() > 0.38) {
            createBuilding(x, z);
        }
    }
}

// =====================================================
// TREES
// =====================================================

function createTree(x, z) {
    const group = new THREE.Group();

    group.position.set(x, 0, z);
    scene.add(group);

    const trunkMaterial = new THREE.MeshStandardMaterial({
        color: 0x65472e
    });

    makeBox(group, 0.7, 3, 0.7, trunkMaterial, 0, 1.5, 0);

    const leaves = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.2, 1),
        mat.grass
    );

    leaves.position.y = 4;
    leaves.castShadow = true;
    group.add(leaves);

    const leaves2 = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.5, 0),
        new THREE.MeshStandardMaterial({ color: 0x628a5d })
    );

    leaves2.position.set(0.9, 4.8, 0.3);
    group.add(leaves2);

    addObstacle(x, z, 2.5, 2.5);
}

for (let x = -90; x <= 90; x += 40) {
    for (let z = -90; z <= 90; z += 40) {
        if (Math.random() > 0.4) {
            createTree(x + 11, z + 11);
        }
    }
}

// =====================================================
// STREETLIGHTS
// =====================================================

for (let x = -80; x <= 80; x += 40) {
    for (let z = -80; z <= 80; z += 40) {
        const group = new THREE.Group();

        group.position.set(x + 9, 0, z + 9);
        scene.add(group);

        makeBox(group, 0.18, 7, 0.18, mat.black, 0, 3.5, 0);
        makeBox(group, 1.2, 0.15, 0.15, mat.metal, 0.5, 7, 0);

        const bulb = new THREE.PointLight(0xffc47d, 20, 22);

        bulb.position.set(0.9, 6.8, 0);
        group.add(bulb);

        const bulbMesh = new THREE.Mesh(
            new THREE.SphereGeometry(0.25, 12, 12),
            mat.window
        );

        bulbMesh.position.copy(bulb.position);
        group.add(bulbMesh);
    }
}

// =====================================================
// WATER
// =====================================================

const waterGeometry = new THREE.PlaneGeometry(220, 220, 50, 50);

const water = new THREE.Mesh(
    waterGeometry,
    mat.water
);

water.rotation.x = -Math.PI / 2;
water.position.y = 1.2;

scene.add(water);

const waterPositions = waterGeometry.attributes.position;
const originalWaterHeights = [];

for (let i = 0; i < waterPositions.count; i++) {
    originalWaterHeights.push(waterPositions.getZ(i));
}


// =====================================================
// FLOATING FLOOD DEBRIS
// =====================================================





// =====================================================
// PLAYER CHARACTER
// =====================================================


// =====================================================
// HUMAN PLAYER CHARACTER
// =====================================================

const player = new THREE.Group();

scene.add(player);
player.position.set(0, 0, 12);

const character = new THREE.Group();
player.add(character);

// Character materials
const skinMaterial = new THREE.MeshStandardMaterial({
    color: 0xc98d68,
    roughness: 0.85
});

const shirtMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6a928,
    roughness: 0.85
});

const pantsMaterial = new THREE.MeshStandardMaterial({
    color: 0x202a35,
    roughness: 0.9
});

const shoeMaterial = new THREE.MeshStandardMaterial({
    color: 0x151a20,
    roughness: 0.9
});

const hairMaterial = new THREE.MeshStandardMaterial({
    color: 0x29221e,
    roughness: 1
});

const backpackMaterial = new THREE.MeshStandardMaterial({
    color: 0x263c43,
    roughness: 0.9
});

const reflectiveMaterial = new THREE.MeshStandardMaterial({
    color: 0xffd65a,
    emissive: 0x8c6015,
    emissiveIntensity: 0.25
});

// Helper to create body parts
function makeBodyPart(
    parent,
    geometry,
    material,
    x,
    y,
    z
) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    parent.add(mesh);

    return mesh;
}

// Main body
makeBodyPart(
    character,
    new THREE.CylinderGeometry(0.43, 0.48, 1.15, 16),
    shirtMaterial,
    0,
    2.45,
    0
);

// Neck
makeBodyPart(
    character,
    new THREE.CylinderGeometry(0.14, 0.16, 0.25, 12),
    skinMaterial,
    0,
    3.12,
    0
);

// Head
const head = makeBodyPart(
    character,
    new THREE.SphereGeometry(0.39, 24, 20),
    skinMaterial,
    0,
    3.65,
    0
);

// Hair
makeBodyPart(
    character,
    new THREE.SphereGeometry(0.4, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    hairMaterial,
    0,
    3.78,
    0
);

// Backpack
makeBodyPart(
    character,
    new THREE.BoxGeometry(0.72, 0.95, 0.38),
    backpackMaterial,
    0,
    2.48,
    -0.43
);

// Backpack front pocket
makeBodyPart(
    character,
    new THREE.BoxGeometry(0.48, 0.35, 0.08),
    mat.metal,
    0,
    2.25,
    -0.65
);

// Reflective safety strip
makeBodyPart(
    character,
    new THREE.BoxGeometry(0.88, 0.13, 0.49),
    reflectiveMaterial,
    0,
    2.55,
    0
);

// Arms and legs
const limbs = [];

function createLimb(x, y, length, material, radius = 0.16) {

    const pivot = new THREE.Group();

    pivot.position.set(x, y, 0);
    character.add(pivot);

    const limb = makeBodyPart(
        pivot,
        new THREE.CylinderGeometry(
            radius * 0.85,
            radius,
            length,
            14
        ),
        material,
        0,
        -length / 2,
        0
    );

    // Joint at the end of the limb
    makeBodyPart(
        pivot,
        new THREE.SphereGeometry(radius, 12, 10),
        material,
        0,
        -length,
        0
    );

    limbs.push(pivot);

    return pivot;
}

// Arms
createLimb(-0.53, 2.9, 0.85, shirtMaterial, 0.18);
createLimb(0.53, 2.9, 0.85, shirtMaterial, 0.18);

// Hands
makeBodyPart(
    character,
    new THREE.SphereGeometry(0.16, 12, 10),
    skinMaterial,
    -0.53,
    1.95,
    0
);

makeBodyPart(
    character,
    new THREE.SphereGeometry(0.16, 12, 10),
    skinMaterial,
    0.53,
    1.95,
    0
);

// Legs
createLimb(-0.23, 1.9, 0.9, pantsMaterial, 0.2);
createLimb(0.23, 1.9, 0.9, pantsMaterial, 0.2);

// Shoes
makeBodyPart(
    character,
    new THREE.BoxGeometry(0.34, 0.22, 0.52),
    shoeMaterial,
    -0.23,
    0.12,
    0.1
);

makeBodyPart(
    character,
    new THREE.BoxGeometry(0.34, 0.22, 0.52),
    shoeMaterial,
    0.23,
    0.12,
    0.1
);


// =====================================================
// FLOOD RESCUE - 3D SURVIVORS
// =====================================================

const interactionObjects = [];
const floodSurvivors = [];

const survivorSkin = new THREE.MeshStandardMaterial({
    color: 0xc98e69,
    roughness: 0.8
});

const survivorClothes = [
    new THREE.MeshStandardMaterial({ color: 0xd94b42 }),
    new THREE.MeshStandardMaterial({ color: 0xe6bd38 }),
    new THREE.MeshStandardMaterial({ color: 0x367db8 }),
    new THREE.MeshStandardMaterial({ color: 0x42a477 })
];

const survivorDark = new THREE.MeshStandardMaterial({
    color: 0x26343d
});

function addSurvivorLimb(parent, start, end, radius, material) {
    const direction = new THREE.Vector3().subVectors(end, start);
    const length = direction.length();

    const limb = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.8, radius, length, 10),
        material
    );

    limb.position.copy(start).add(end).multiplyScalar(0.5);
    limb.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    limb.castShadow = true;
    parent.add(limb);

    return limb;
}

function createHumanSurvivor(parent, pose = 'drowning') {
    const human = new THREE.Group();
    parent.add(human);

    const clothes = survivorClothes[
        Math.floor(Math.random() * survivorClothes.length)
    ];

    const torso = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 16, 12),
        clothes
    );

    torso.scale.set(0.75, 1.15, 0.55);
    torso.position.y = 1.25;
    human.add(torso);

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.34, 16, 12),
        survivorSkin
    );

    head.position.set(0, 2.15, 0);
    human.add(head);

    // Arms raised above the water to signal for help.
    if (pose === 'drowning' || pose === 'rooftop') {
        addSurvivorLimb(
            human,
            new THREE.Vector3(-0.35, 1.55, 0),
            new THREE.Vector3(-0.85, 2.5, 0),
            0.15,
            clothes
        );

        addSurvivorLimb(
            human,
            new THREE.Vector3(0.35, 1.55, 0),
            new THREE.Vector3(0.9, 2.55, 0),
            0.15,
            clothes
        );
    } else {
        addSurvivorLimb(
            human,
            new THREE.Vector3(-0.35, 1.55, 0),
            new THREE.Vector3(-0.8, 2.1, 0),
            0.15,
            clothes
        );

        addSurvivorLimb(
            human,
            new THREE.Vector3(0.35, 1.55, 0),
            new THREE.Vector3(0.8, 2.1, 0),
            0.15,
            clothes
        );
    }

    addSurvivorLimb(
        human,
        new THREE.Vector3(-0.2, 0.65, 0),
        new THREE.Vector3(-0.25, 0.05, 0),
        0.17,
        survivorDark
    );

    addSurvivorLimb(
        human,
        new THREE.Vector3(0.2, 0.65, 0),
        new THREE.Vector3(0.25, 0.05, 0),
        0.17,
        survivorDark
    );

    return human;
}


function createSurvivorVisual(parent) {
    const person = new THREE.Group();

    const skin = new THREE.MeshStandardMaterial({
        color: 0xd69b72
    });

    const shirt = new THREE.MeshStandardMaterial({
        color: 0xff8c42
    });

    const pants = new THREE.MeshStandardMaterial({
        color: 0x263b59
    });

    // Body
    const body = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.3, 0.8, 12),
        shirt
    );
    body.position.y = 1.05;
    person.add(body);

    // Head
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.23, 16, 12),
        skin
    );
    head.position.y = 1.65;
    person.add(head);

    // Legs
    for (const x of [-0.13, 0.13]) {
        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(0.12, 0.14, 0.65, 10),
            pants
        );
        leg.position.set(x, 0.35, 0);
        person.add(leg);
    }

    // Arms
    for (const x of [-0.38, 0.38]) {
        const arm = new THREE.Mesh(
            new THREE.CylinderGeometry(0.08, 0.1, 0.65, 10),
            skin
        );
        arm.position.set(x, 1.05, 0);
        arm.rotation.z = x < 0 ? -0.5 : 0.5;
        person.add(arm);
    }

    parent.add(person);

    return person;
}



function createMarker(x, z, label, requiredTool, situation, pose = 'drowning', stage = 1) {
    const group = new THREE.Group();

    group.position.set(x, 0, z);
    scene.add(group);

    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.6, 0.09, 8, 32),
        new THREE.MeshBasicMaterial({ color: 0xffb94f })
    );

    ring.rotation.x = Math.PI / 2;
    if (pose === 'rooftop') {
        ring.position.set(-1.5, 1.4, 6);
    } else {
        ring.position.set(0, 1.4, 0);
    }
    ring.scale.set(1, 1, 1);
    ring.material.depthTest = false;
    ring.renderOrder = 10;
    ring.visible = true;
    group.add(ring);

    let human;
    const survivorModels = [];
    let rooftopBuilding = null;

    if (pose === 'rooftop') {
        // Taller rooftop building
        // Separate rooftop building
        rooftopBuilding = new THREE.Group();
        group.add(rooftopBuilding);
        
        makeBox(rooftopBuilding, 12, 9, 12, mat.building[2], 0, 4.5, 0);
        makeBox(rooftopBuilding, 13, 0.5, 13, mat.roof, 0, 9.2, 0);
        
        // First family member
        human = createHumanSurvivor(group, 'rooftop');
        human.position.set(-2.5, 9.5, -3);
        human.rotation.y = Math.PI;
        survivorModels.push(human);

        floodSurvivors.push({
            human,
            pose,
            baseY: human.position.y,
            phase: Math.random() * Math.PI * 2
        });
        
        // Second family member
        const secondHuman = createHumanSurvivor(group, 'rooftop');
        secondHuman.position.set(2.5, 9.5, -3);
        secondHuman.rotation.y = Math.PI;
        survivorModels.push(secondHuman);
        
        floodSurvivors.push({
            human: secondHuman,
            pose,
            baseY: secondHuman.position.y,
            phase: Math.random() * Math.PI * 2
        });
    } else {
        human = createHumanSurvivor(group, pose);

        if (pose === 'drowning') {
            // Keep the survivor upright, with the lower body underwater.
            human.position.set(0, 0, 0);
            human.rotation.z = 0;
        } else if (pose === 'injured') {
            human.position.set(0, 1.2, 0);
            human.rotation.z = Math.PI / 2;
        } else {
            human.position.set(0, 0, 0);
        }

        floodSurvivors.push({
            human,
            pose,
            baseY: human.position.y,
            phase: Math.random() * Math.PI * 2
        });
    }

    interactionObjects.push({
        group,
        label,
        type: 'rescue',
        requiredTool,
        situation,
        stage,
        done: false,
        ring,
        survivorModels,
        rooftopBuilding
    });
}

let floodStage = 1;

let rescueInProgress = false;
let activeFloodRescue = null;
// Four different emergency situations.

const rescueLocations = [
    {
        x: 22,
        z: 12,
        stage: 1,
        label: 'People drowning in floodwater',
        tool: 'boat',
        pose: 'drowning',
        situation: 'Several people are struggling to stay above the deep floodwater. A BOAT is needed to reach and rescue them.'
    },
    {
        x: -80,
        z: 75,
        stage: 2,
        label: 'People stranded on a rooftop',
        tool: 'helicopter',
        pose: 'rooftop',
        situation: 'A family is stranded on the rooftop of a flooded building. A HELICOPTER is needed to rescue them.'
    },
    
];

rescueLocations.forEach(location => {
    createMarker(
        location.x,
        location.z,
        location.label,
        location.tool,
        location.situation,
        location.pose,
        location.stage
    );
});



// =====================================================
// 3D FLOOD RESCUE BOAT
// =====================================================

const rescueBoat = new THREE.Group();
scene.add(rescueBoat);

// Boat materials
const boatHullMaterial = new THREE.MeshStandardMaterial({
    color: 0xe66b22,
    roughness: 0.65
});

const boatInsideMaterial = new THREE.MeshStandardMaterial({
    color: 0x252d33,
    roughness: 0.8
});

const boatMetalMaterial = new THREE.MeshStandardMaterial({
    color: 0x9da8ae,
    metalness: 0.7,
    roughness: 0.35
});

const boatSeatMaterial = new THREE.MeshStandardMaterial({
    color: 0x333b42,
    roughness: 0.9
});

function addBoatPart(geometry, material, x, y, z, parent = rescueBoat) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
}

// Main hull
addBoatPart(
    new THREE.BoxGeometry(2.5, 0.65, 5.2),
    boatHullMaterial,
    0, 0.15, 0
);

// Pointed front of the boat
const bow = addBoatPart(
    new THREE.ConeGeometry(1.25, 1.8, 4),
    boatHullMaterial,
    0, 0.15, -3.1
);
bow.rotation.x = Math.PI / 2;
bow.rotation.z = Math.PI / 4;

// Dark inner floor
addBoatPart(
    new THREE.BoxGeometry(1.9, 0.12, 3.8),
    boatInsideMaterial,
    0, 0.52, 0
);

// Side rails
for (const side of [-1, 1]) {
    addBoatPart(
        new THREE.BoxGeometry(0.16, 0.55, 4.8),
        boatHullMaterial,
        side * 1.18, 0.55, 0
    );
}

// Seats
for (const z of [-1.1, 0.7, 1.8]) {
    addBoatPart(
        new THREE.BoxGeometry(1.75, 0.18, 0.42),
        boatSeatMaterial,
        0, 0.85, z
    );
}

// Steering console
addBoatPart(
    new THREE.BoxGeometry(0.65, 0.85, 0.55),
    boatInsideMaterial,
    0, 1.05, -1.8
);

// Steering wheel
const steeringWheel = addBoatPart(
    new THREE.TorusGeometry(0.22, 0.045, 8, 20),
    boatMetalMaterial,
    0, 1.65, -1.8
);
steeringWheel.rotation.x = Math.PI / 2;

// Outboard motor at the back
addBoatPart(
    new THREE.BoxGeometry(0.65, 0.9, 0.65),
    boatMetalMaterial,
    0, 0.25, 2.9
);

addBoatPart(
    new THREE.BoxGeometry(0.12, 0.8, 0.18),
    boatInsideMaterial,
    0, -0.35, 3.1
);

// Rescue light
const rescueLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshStandardMaterial({
        color: 0xff3333,
        emissive: 0xff0000,
        emissiveIntensity: 1
    })
);
rescueLight.position.set(0, 1.65, -1.8);
rescueBoat.add(rescueLight);

// Place boat near the first survivor
rescueBoat.position.set(-8, 1.5, 25);
rescueBoat.rotation.y = Math.PI / 2;



// =====================================================
// 3D RESCUE HELICOPTER
// =====================================================

const rescueHelicopter = new THREE.Group();
scene.add(rescueHelicopter);

const helicopterBodyMaterial = new THREE.MeshStandardMaterial({
    color: 0xe6e8e8,
    roughness: 0.55
});

const helicopterDarkMaterial = new THREE.MeshStandardMaterial({
    color: 0x26343d,
    roughness: 0.5
});

const helicopterGlassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x54b9d1,
    transparent: true,
    opacity: 0.65,
    roughness: 0.2,
    metalness: 0.2
});

const helicopterRedMaterial = new THREE.MeshStandardMaterial({
    color: 0xd92e32,
    roughness: 0.5
});

function addHelicopterPart(geometry, material, x, y, z) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    rescueHelicopter.add(mesh);
    return mesh;
}

// Main body
addHelicopterPart(
    new THREE.SphereGeometry(1.15, 24, 16),
    helicopterBodyMaterial,
    0, 0, 0
);

// Cockpit
addHelicopterPart(
    new THREE.SphereGeometry(0.85, 20, 16),
    helicopterGlassMaterial,
    0, 0.1, -0.75
);

// Tail boom
const tail = addHelicopterPart(
    new THREE.CylinderGeometry(0.12, 0.2, 3.8, 12),
    helicopterBodyMaterial,
    0, 0.15, 2.35
);
tail.rotation.x = Math.PI / 2;

// Tail fin
addHelicopterPart(
    new THREE.BoxGeometry(0.12, 1.1, 0.65),
    helicopterRedMaterial,
    0, 0.55, 4.1
);

// Tail rotor
const tailRotor = new THREE.Group();
tailRotor.position.set(0, 0.3, 4.25);
rescueHelicopter.add(tailRotor);

for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.85, 0.08),
        helicopterDarkMaterial
    );
    blade.rotation.z = i * Math.PI / 2;
    tailRotor.add(blade);
}

// Main rotor mast
addHelicopterPart(
    new THREE.CylinderGeometry(0.12, 0.12, 0.7, 12),
    helicopterDarkMaterial,
    0, 1.25, 0
);

// Main rotor
const helicopterRotor = new THREE.Group();
helicopterRotor.position.set(0, 1.65, 0);
rescueHelicopter.add(helicopterRotor);

for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.08, 5.5),
        helicopterDarkMaterial
    );
    blade.rotation.y = i * Math.PI / 2;
    helicopterRotor.add(blade);
}

// Landing skids
for (const side of [-1, 1]) {
    const skid = addHelicopterPart(
        new THREE.CylinderGeometry(0.07, 0.07, 3.2, 10),
        helicopterDarkMaterial,
        side * 0.8, -1.1, 0
    );
    skid.rotation.x = Math.PI / 2;

    addHelicopterPart(
        new THREE.CylinderGeometry(0.055, 0.055, 0.8, 8),
        helicopterDarkMaterial,
        side * 0.8, -0.7, -0.8
    );

    addHelicopterPart(
        new THREE.CylinderGeometry(0.055, 0.055, 0.8, 8),
        helicopterDarkMaterial,
        side * 0.8, -0.7, 0.8
    );
}

// Red rescue marking
addHelicopterPart(
    new THREE.BoxGeometry(1.5, 0.18, 0.12),
    helicopterRedMaterial,
    0, 0.15, -0.05
);

// Initial position: hidden until helicopter rescue
rescueHelicopter.position.set(0, -100, 0);


// =====================================================
// WAREHOUSE
// =====================================================

const warehouse = new THREE.Group();

warehouse.position.set(-30, 0, -30);
scene.add(warehouse);

makeBox(warehouse, 16, 8, 14, mat.building[2], 0, 4, 0);
makeBox(warehouse, 17, 0.6, 15, mat.roof, 0, 8.3, 0);
makeBox(warehouse, 5, 5, 0.3, mat.black, 0, 2.5, 7.15);

addObstacle(-30, -30, 18, 16);

// =====================================================
// WASTE ITEMS
// =====================================================

const wasteItems = [];

const wasteLocations = [
    { x: -3.5, z: 4, type: 'wet', name: 'Banana peel' },
    { x: 3.5, z: -10, type: 'dry', name: 'Plastic bottle' },
    { x: -4, z: -24, type: 'electronic', name: 'Old battery' },
    { x: 4, z: -38, type: 'glass', name: 'Broken glass bottle' },
    { x: -3, z: -52, type: 'wet', name: 'Food leftovers' },
    { x: 3, z: -66, type: 'dry', name: 'Newspaper' },
    { x: -4, z: -80, type: 'electronic', name: 'Damaged charger' },
    { x: 4, z: -94, type: 'glass', name: 'Glass jar' }
];


function createWaste(location) {
    const group = new THREE.Group();

    group.position.set(location.x, 0, location.z);
    scene.add(group);

    const yellow = new THREE.MeshStandardMaterial({ color: 0xf4d12f, roughness: 0.8 });
    const bananaBrown = new THREE.MeshStandardMaterial({ color: 0x65401e });
    const plastic = new THREE.MeshStandardMaterial({
        color: 0x83c9dc, roughness: 0.2, metalness: 0.1,
        transparent: true, opacity: 0.75
    });
    const cap = new THREE.MeshStandardMaterial({ color: 0x2878bd });
    const dark = new THREE.MeshStandardMaterial({ color: 0x30343a, metalness: 0.5 });
    const metal = new THREE.MeshStandardMaterial({ color: 0xc5cbd0, metalness: 0.8 });
    const paper = new THREE.MeshStandardMaterial({ color: 0xe9dfbd, roughness: 1 });
    const food = new THREE.MeshStandardMaterial({ color: 0x8b542b });
    const glass = new THREE.MeshStandardMaterial({
        color: 0x8ac7ad, transparent: true, opacity: 0.65,
        roughness: 0.12, metalness: 0.1
    });

    function addMesh(geometry, material, x, y, z, rx = 0, ry = 0, rz = 0) {
        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(x, y, z);
        mesh.rotation.set(rx, ry, rz);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        group.add(mesh);
        return mesh;
    }

    function makeBottle(material) {
        // Main bottle body
        addMesh(
            new THREE.CylinderGeometry(0.25, 0.3, 0.9, 16),
            material, 0, 0.32, 0, 0, 0, Math.PI / 2
        );

        // Bottle neck
        addMesh(
            new THREE.CylinderGeometry(0.11, 0.18, 0.25, 12),
            material, 0.53, 0.32, 0, 0, 0, Math.PI / 2
        );

        // Bottle cap
        addMesh(
            new THREE.CylinderGeometry(0.12, 0.12, 0.12, 12),
            cap, 0.7, 0.32, 0, 0, 0, Math.PI / 2
        );
    }

    if (location.name === 'Banana peel') {
        const curve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(-0.45, 0.12, 0.1),
            new THREE.Vector3(-0.2, 0.18, -0.15),
            new THREE.Vector3(0, 0.1, 0),
            new THREE.Vector3(0.25, 0.18, 0.2),
            new THREE.Vector3(0.48, 0.12, 0.05)
        ]);

        addMesh(
            new THREE.TubeGeometry(curve, 24, 0.09, 8, false),
            yellow, 0, 0, 0
        );

        addMesh(
            new THREE.SphereGeometry(0.1, 10, 8),
            bananaBrown, -0.48, 0.12, 0.1
        );
    }

    else if (location.name === 'Plastic bottle') {
        makeBottle(plastic);
    }

    else if (location.name === 'Old battery') {
        addMesh(
            new THREE.CylinderGeometry(0.22, 0.22, 0.75, 16),
            dark, 0, 0.25, 0, 0, 0, Math.PI / 2
        );

        addMesh(
            new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12),
            metal, 0.43, 0.25, 0, 0, 0, Math.PI / 2
        );

        addMesh(
            new THREE.CylinderGeometry(0.1, 0.1, 0.12, 12),
            metal, -0.43, 0.25, 0, 0, 0, Math.PI / 2
        );
    }

    else if (location.name === 'Broken glass bottle') {
        makeBottle(glass);

        // Jagged-looking broken opening
        addMesh(
            new THREE.ConeGeometry(0.16, 0.18, 6),
            glass, 0.78, 0.32, 0, 0, 0, -Math.PI / 2
        );
    }

    else if (location.name === 'Food leftovers') {
        addMesh(new THREE.SphereGeometry(0.2, 12, 10), food, -0.2, 0.13, 0);
        addMesh(new THREE.SphereGeometry(0.16, 12, 10), yellow, 0.12, 0.12, 0.12);
        addMesh(new THREE.SphereGeometry(0.13, 12, 10), food, 0.3, 0.1, -0.15);
        addMesh(new THREE.SphereGeometry(0.12, 10, 8), bananaBrown, -0.3, 0.1, -0.18);
    }

    else if (location.name === 'Newspaper') {
        addMesh(
            new THREE.BoxGeometry(0.85, 0.035, 0.65),
            paper, 0, 0.08, 0, 0, 0, -0.08
        );

        addMesh(
            new THREE.BoxGeometry(0.75, 0.025, 0.55),
            paper, 0.05, 0.12, -0.03, 0, 0, 0.12
        );

        // Printed-looking lines
        for (let i = 0; i < 4; i++) {
            addMesh(
                new THREE.BoxGeometry(0.5, 0.008, 0.018),
                dark, 0, 0.145, -0.2 + i * 0.09
            );
        }
    }

    else if (location.name === 'Damaged charger') {
        addMesh(
            new THREE.BoxGeometry(0.38, 0.25, 0.3),
            dark, 0, 0.18, 0
        );

        // Charger pins
        addMesh(
            new THREE.BoxGeometry(0.06, 0.2, 0.06),
            metal, 0.12, 0.3, -0.19
        );

        addMesh(
            new THREE.BoxGeometry(0.06, 0.2, 0.06),
            metal, -0.12, 0.3, -0.19
        );

        // Curved cable
        const cableCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0.18, 0.15, 0.05),
            new THREE.Vector3(0.4, 0.12, 0.15),
            new THREE.Vector3(0.5, 0.1, 0.35),
            new THREE.Vector3(0.7, 0.1, 0.3)
        ]);

        addMesh(
            new THREE.TubeGeometry(cableCurve, 20, 0.035, 8, false),
            dark, 0, 0, 0
        );
    }

    else if (location.name === 'Glass jar') {
        addMesh(
            new THREE.CylinderGeometry(0.3, 0.27, 0.55, 20),
            glass, 0, 0.3, 0
        );

        addMesh(
            new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16),
            metal, 0, 0.64, 0
        );

        addMesh(
            new THREE.CylinderGeometry(0.18, 0.18, 0.04, 16),
            dark, 0, 0.72, 0
        );
    }

    // Yellow ring showing where waste can be collected
    const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.85, 0.045, 8, 24),
        new THREE.MeshBasicMaterial({ color: 0xffdc75 })
    );

    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.04;
    group.add(ring);

    // LABEL ABOVE EACH WASTE ITEM
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');

    canvas.width = 512;
    canvas.height = 128;

    // Label background
    context.fillStyle = 'rgba(15, 25, 35, 0.9)';
    context.beginPath();
    context.roundRect(10, 10, 492, 108, 22);
    context.fill();

    // Label text
    context.font = 'bold 42px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = '#ffffff';
    context.fillText(location.name, 256, 64);

    const labelTexture = new THREE.CanvasTexture(canvas);

    const labelMaterial = new THREE.SpriteMaterial({
        map: labelTexture,
        transparent: true,
        depthTest: false
    });

    const label = new THREE.Sprite(labelMaterial);

    label.position.set(0, 2.0, 0);
    label.scale.set(3.2, 0.8, 1);

    label.renderOrder = 10;
    group.add(label);


    wasteItems.push({
        group,
        type: location.type,
        name: location.name,
        collected: false
    });
}

wasteLocations.forEach(createWaste);

// =====================================================
// WASTE SORTING OPTIONS
// =====================================================

// These are on-screen choices, not physical bins placed along the road.
const bins = [
    { type: 'wet', label: 'WET' },
    { type: 'dry', label: 'DRY' },
    { type: 'electronic', label: 'E-WASTE' },
    { type: 'glass', label: 'GLASS' }
];

// =====================================================
// MINI-MAP DRAWING
// =====================================================

function worldToMap(x, z) {
    const scale = 0.92;

    return {
        x: 120 + x * scale,
        y: 120 + z * scale
    };
}
function drawMiniMap() {
    const ctx = mapContext;

    const width = 240;
    const height = 240;

    ctx.clearRect(0, 0, width, height);

    // Background
    ctx.fillStyle = '#45664e';
    ctx.fillRect(0, 0, width, height);

    // Roads
    ctx.fillStyle = '#68747a';

    for (let x = -100; x <= 100; x += 40) {
        const p = worldToMap(x, 0);
        ctx.fillRect(p.x - 8, 0, 16, height);
    }

    for (let z = -100; z <= 100; z += 40) {
        const p = worldToMap(0, z);
        ctx.fillRect(0, p.y - 8, width, 16);
    }

    // Actual buildings generated in the 3D city.
    // No random numbers are used here.

    ctx.fillStyle = '#b6a28c';

    buildingFootprints.forEach(building => {
        const p = worldToMap(building.x, building.z);

        ctx.fillRect(
            p.x - building.width * 0.46,
            p.y - building.depth * 0.46,
            building.width * 0.92,
            building.depth * 0.92
        );
    });

    // Warehouse
    const warehousePoint = worldToMap(-30, -30);

    ctx.fillStyle = '#f2d18a';

    ctx.fillRect(
        warehousePoint.x - 8,
        warehousePoint.y - 7,
        16,
        14
    );

    // Flood rescue markers
    if (mission === 'flood') {
        interactionObjects.forEach(object => {
            if (object.done || !object.group.visible) return;

            const p = worldToMap(
                object.group.position.x,
                object.group.position.z
            );

            ctx.fillStyle = '#ffb94f';

            ctx.beginPath();
            ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Waste markers
    if (mission === 'waste') {
        wasteItems.forEach(item => {
            if (item.collected) return;

            const p = worldToMap(
                item.group.position.x,
                item.group.position.z
            );

            ctx.fillStyle = '#5bd7a3';

            ctx.beginPath();
            ctx.arc(p.x, p.y, 3.5, 0, Math.PI * 2);
            ctx.fill();
        });
    }

    // Player direction
    const playerPoint = worldToMap(
        player.position.x,
        player.position.z
    );

    ctx.save();

    ctx.translate(playerPoint.x, playerPoint.y);
    ctx.rotate(-yaw);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#101820';
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    ctx.restore();

    // Border
    ctx.strokeStyle = 'rgba(255,255,255,.45)';
    ctx.lineWidth = 2;

    ctx.strokeRect(1, 1, width - 2, height - 2);
}

// =====================================================
// CONTROLS
// =====================================================

const keys = {};

window.addEventListener('keydown', event => {
    keys[event.key.toLowerCase()] = true;

    if (event.key.toLowerCase() === 'e' && gameActive) {
        if (mission === 'waste' && carriedWaste) {
            showWasteSortPanel();
        } else {
            interact();
        }
    }

    if (mission === 'waste' && carriedWaste && wasteSortPanel.classList.contains('visible')) {
        const choices = {
            '1': 'wet',
            '2': 'dry',
            '3': 'electronic',
            '4': 'glass'
        };

        if (choices[event.key]) {
            sortWaste(choices[event.key]);
        }
    }

    if (event.key === 'Escape') {
        document.exitPointerLock?.();
    }
});

window.addEventListener('keyup', event => {
    keys[event.key.toLowerCase()] = false;
});

renderer.domElement.addEventListener('click', () => {
    if (gameActive && !mouseLocked) {
        renderer.domElement.requestPointerLock();
    }
});

document.addEventListener('pointerlockchange', () => {
    mouseLocked =
        document.pointerLockElement === renderer.domElement;
});

document.addEventListener('mousemove', event => {
    if (!mouseLocked) return;

    yaw -= event.movementX * 0.0025;
    pitch -= event.movementY * 0.0015;

    pitch = THREE.MathUtils.clamp(pitch, -0.15, 0.65);
});

// =====================================================
// MISSION SELECTION
// =====================================================

document.getElementById('begin-button').addEventListener('click', () => {
    console.log('ENTER BUTTON CLICKED');

    opening.classList.add('hidden');
    missionScreen.classList.remove('hidden');
});

document.getElementById('flood-button').addEventListener('click', () => {
    startMission('flood');
});

document.getElementById('waste-button').addEventListener('click', () => {
    startMission('waste');
});

function startMission(type) {
    mission = type;

    score = 0;
    rescued = 0;
    wasteCollected = 0;
    wasteCorrect = 0;

    wasteTimeRemaining = WASTE_TIME_LIMIT;
    wasteHud.style.display =
        type === 'waste' ? 'block' : 'none';
    updateWasteHUD();

    carriedWaste = null;
    selectedTool = null;
    hideWasteSortPanel();

    // Reset Flood Rescue stages
    floodStage = 1;

    rescueInProgress = false;
    activeFloodRescue = null;
    
    interactionObjects.forEach(object => {
        object.done = false;
        object.group.visible =
            type === 'flood' && object.stage === 1;
    });

    // Reset waste items
    wasteItems.forEach(item => {
        item.collected = false;
        item.group.visible = type === 'waste';
    });

    hideWasteSortPanel();

    player.position.set(0, 0, 12);

    yaw = 0;
    pitch = 0.2;

    missionScreen.classList.add('hidden');
    completionScreen.classList.add('hidden');

    gameUI.classList.remove('hidden');
    mapPanel.style.display = 'block';

    if (type === 'flood') {
        missionName.textContent = 'MISSION 01 · FLOOD RESCUE';

        objectiveTitle.textContent = 'Save the survivors';

        objectiveDescription.textContent =
            'Explore the flooded city. Select the correct rescue resource for each emergency.';

        progress.textContent = 'SURVIVORS RESCUED: 0 / 2';

        rescueTools.classList.remove('hidden');
        wasteTools.classList.add('hidden');

        water.visible = true;
        rescueBoat.visible = true;

        rescueBoat.position.set(-8, 1.5, 25);
        rescueBoat.rotation.y = Math.PI / 2;

        message.textContent =
            'SELECT A RESCUE RESOURCE AND FIND A SURVIVOR';

        selectedToolDisplay.textContent = 'SELECTED RESOURCE: NONE';
    } else {
        missionName.textContent = 'MISSION 02 · WASTE WARRIOR';

        objectiveTitle.textContent = 'Clean up Riverton';

        objectiveDescription.textContent =
            'Walk along the road, pick up litter, then choose the correct dustbin from the options on screen.';

        progress.textContent = 'WASTE SORTED: 0 / 8';

        rescueTools.classList.add('hidden');
        wasteTools.classList.add('hidden');

        water.visible = false;
        rescueBoat.visible = false;

        message.textContent =
            'WALK THE ROAD. PRESS E TO PICK UP LITTER, THEN CHOOSE A DUSTBIN.';

        carriedItemDisplay.textContent =
            'YOU ARE NOT CARRYING ANY WASTE';
    }

    document.querySelectorAll('[data-tool]').forEach(button => {
        button.classList.remove('selected');
    });

    scoreDisplay.textContent = 'SCORE: 0';

    gameActive = true;

    drawMiniMap();

    renderer.domElement.requestPointerLock();
}

// =====================================================
// RESCUE RESOURCE BUTTONS
// =====================================================

document.querySelectorAll('[data-tool]').forEach(button => {
    button.addEventListener('click', () => {
        if (!gameActive || mission !== 'flood') return;

        selectedTool = button.dataset.tool;

        document.querySelectorAll('[data-tool]').forEach(item => {
            item.classList.toggle('selected', item === button);
        });

        selectedToolDisplay.textContent =
            'SELECTED RESOURCE: ' + selectedTool.toUpperCase();

        message.textContent =
            'RESOURCE SELECTED. FIND THE NEAREST SURVIVOR.';
    });
});

// =====================================================
// INTERACTIONS
// =====================================================

function nearestObject(objects, distanceLimit) {
    let nearest = null;
    let shortestDistance = distanceLimit;

    for (const object of objects) {
        if (object.done || object.collected) continue;
        if (!object.group.visible) continue;

        const distance = player.position.distanceTo(
            object.group.position
        );

        if (distance < shortestDistance) {
            nearest = object;
            shortestDistance = distance;
        }
    }

    return nearest;
}

function interact() {
    if (mission === 'flood') {
        rescuePerson();
    } else if (mission === 'waste') {
        handleWaste();
    }
}

// =====================================================
// FLOOD RESCUE INTERACTION
// =====================================================




function rescuePerson() {
    if (rescueInProgress) {
        message.textContent = 'RESCUE IN PROGRESS. PLEASE WAIT.';
        return;
    }

    let target = null;
    let nearestDistance = 5;
    
    for (const object of interactionObjects) {
        if (
            object.type !== 'rescue' ||
            object.done ||
            !object.group.visible
        ) {
            continue;
        }
        
        const markerPosition = object.group.localToWorld(
            object.ring.position.clone()
        );
        
        const distance = Math.hypot(
            player.position.x - markerPosition.x,
            player.position.z - markerPosition.z
        );
        
        if (distance < nearestDistance) {
            nearestDistance = distance;
            target = object;
        }
    }

    if (!target) {
        message.textContent =
            'TRAVEL TO THE CURRENT EMERGENCY LOCATION.';
        return;
    }

    if (!selectedTool) {
        message.textContent =
            'CHOOSE A BOAT, HELICOPTER OR MEDICAL TEAM FIRST.';
        return;
    }

    if (selectedTool !== target.requiredTool) {
        message.textContent =
            `WRONG RESOURCE! ${target.situation} -5 POINTS`;

        score = Math.max(0, score - 5);
        scoreDisplay.textContent = 'SCORE: ' + score;
        return;
    }

    rescueInProgress = true;

    if (target.requiredTool === 'boat') {

        const destination = new THREE.Vector3(
            target.group.position.x,
            1.5,
            target.group.position.z + 10
        );

        const direction = new THREE.Vector3()
            .subVectors(destination, rescueBoat.position);

        const targetRotation = Math.atan2(
            -direction.x,
            -direction.z
        );

        activeFloodRescue = {
            target,
            vehicle: 'boat',
            elapsed: 0,
            duration: 4,
            startPosition: rescueBoat.position.clone(),
            destination,
            startRotation: rescueBoat.rotation.y,
            targetRotation
        };

        message.textContent =
            'RESCUE BOAT DISPATCHED! APPROACHING SURVIVORS.';

    } else if (target.requiredTool === 'helicopter') {

        rescueHelicopter.position.set(-8, 15, 25);
        rescueHelicopter.visible = true;

        const destination = new THREE.Vector3(
            target.group.position.x,
            15,
            target.group.position.z
        );

        const direction = new THREE.Vector3()
            .subVectors(destination, rescueHelicopter.position);

        const targetRotation = Math.atan2(
            -direction.x,
            -direction.z
        );

        activeFloodRescue = {
            target,
            vehicle: 'helicopter',
            elapsed: 0,
            duration: 6,
            startPosition: rescueHelicopter.position.clone(),
            destination,
            startRotation: rescueHelicopter.rotation.y,
            targetRotation
        };

        message.textContent =
            'HELICOPTER DISPATCHED! FLYING TOWARDS THE ROOFTOP.';
    }
}



function updateFloodRescueAnimation(delta) {
    if (!activeFloodRescue) return;

    const animation = activeFloodRescue;

    animation.elapsed += delta;

    const progressValue = Math.min(
        animation.elapsed / animation.duration,
        1
    );

    // Smooth movement
    const smoothProgress =
        progressValue * progressValue * (3 - 2 * progressValue);

    // Rotate helicopter blades
    if (animation.vehicle === 'helicopter') {
        helicopterRotor.rotation.y += delta * 20;
        tailRotor.rotation.z += delta * 20;

        rescueHelicopter.position.lerpVectors(
            animation.startPosition,
            animation.destination,
            smoothProgress
        );

        rescueHelicopter.position.y +=
            Math.sin(animation.elapsed * 3) * 0.12;

        // Turn helicopter towards the rooftop
        const angleDifference = Math.atan2(
            Math.sin(animation.targetRotation - animation.startRotation),
            Math.cos(animation.targetRotation - animation.startRotation)
        );

        rescueHelicopter.rotation.y =
            animation.startRotation +
            angleDifference * smoothProgress;

    } else {

        // Existing boat movement
        rescueBoat.position.lerpVectors(
            animation.startPosition,
            animation.destination,
            smoothProgress
        );

        const angleDifference = Math.atan2(
            Math.sin(animation.targetRotation - animation.startRotation),
            Math.cos(animation.targetRotation - animation.startRotation)
        );

        rescueBoat.rotation.y =
            animation.startRotation +
            angleDifference * smoothProgress;

        rescueBoat.position.y =
            1.5 + Math.sin(animation.elapsed * 3) * 0.08;
    }

    // Finish rescue
    if (progressValue >= 1) {
        const target = animation.target;

        activeFloodRescue = null;

        completeFloodRescue(target);
    }
}



function completeFloodRescue(target) {
    target.done = true;

    if (target.requiredTool === 'helicopter') {
        // Keep the building visible
        target.rooftopBuilding.visible = true;

        // Hide the rescue circle
        target.ring.visible = false;

        // Hide both rescued people
        target.survivorModels.forEach(human => {
            human.visible = false;
        });
    } else {
        target.group.visible = false;
    }

    rescued++;
    score += 25;

    floodStage++;

    const nextEmergency = interactionObjects.find(
        object => object.stage === floodStage
    );

    if (nextEmergency) {
        nextEmergency.group.visible = true;
    }

    progress.textContent =
        `SURVIVORS RESCUED: ${rescued} / 2`;

    scoreDisplay.textContent = 'SCORE: ' + score;

    if (rescued === 1) {
        message.textContent =
        'BOAT RESCUE COMPLETE! TRAVEL TO THE ROOFTOP AND SELECT HELICOPTER.';
    
    } else {
        message.textContent =
        'ALL FLOOD RESCUES SUCCESSFULLY COMPLETED!';
    }

    rescueInProgress = false;

    drawMiniMap();

    if (rescued === 2) {
        finishMission();
    }
}


// =====================================================
// WASTE PICKUP AND SORTING
// =====================================================

function handleWaste() {
    if (carriedWaste) {
        showWasteSortPanel();
        return;
    }

    const item = nearestObject(wasteItems, 4.5);

    if (!item) {
        message.textContent = 'WALK CLOSER TO THE LITTER ON THE ROAD, THEN PRESS E.';
        return;
    }

    item.collected = true;
    item.group.visible = false;
    carriedWaste = item;

    carriedItemDisplay.textContent = `CARRYING: ${item.name.toUpperCase()}`;
    message.textContent = `${item.name.toUpperCase()} PICKED UP. CHOOSE THE CORRECT DUSTBIN.`;

    drawMiniMap();
    showWasteSortPanel();
}

function sortWaste(selectedType) {
    if (!gameActive || mission !== 'waste' || !carriedWaste) return;

    const feedback = document.getElementById('waste-sort-feedback');

    if (selectedType !== carriedWaste.type) {
        score = Math.max(0, score - 5);
        scoreDisplay.textContent = 'SCORE: ' + score;

        feedback.textContent =
            `NOT QUITE! ${carriedWaste.name.toUpperCase()} BELONGS IN ${carriedWaste.type.toUpperCase()} WASTE. TRY AGAIN. -5 POINTS`;

        message.textContent = 'WRONG DUSTBIN. TRY ANOTHER OPTION.';
        return;
    }

    const sortedName = carriedWaste.name;
    const correctLabel = bins.find(bin => bin.type === selectedType).label;

    wasteCollected++;
    wasteCorrect++;
    score += 20;
    carriedWaste = null;

    hideWasteSortPanel();

    carriedItemDisplay.textContent = 'YOU ARE NOT CARRYING ANY WASTE';
    scoreDisplay.textContent = 'SCORE: ' + score;

    progress.textContent =
        `WASTE SORTED: ${wasteCollected} / ${wasteItems.length}`;
    updateWasteHUD();

    message.textContent =
        `CORRECT! ${sortedName.toUpperCase()} SORTED INTO ${correctLabel} WASTE. +20 POINTS`;

    if (wasteCollected === wasteItems.length) {
        score += 50;
        scoreDisplay.textContent = `Score: ${score}`;
        finishMission();
    }
    else if (gameActive) {
        renderer.domElement.requestPointerLock();
    }
}

// =====================================================
// MISSION COMPLETION
// =====================================================




function finishMission(timedOut = false) {
    gameActive = false;

    document.exitPointerLock?.();

    hideWasteSortPanel();

    gameUI.classList.add('hidden');
    mapPanel.style.display = 'none';
    wasteHud.style.display = 'none';

    completionScreen.classList.remove('hidden');

    const bestScoreKey = `${mission}-best-score`;
    const previousBest = Number(localStorage.getItem(bestScoreKey)) || 0;
    const bestScore = Math.max(score, previousBest);
    localStorage.setItem(bestScoreKey, bestScore);
    const newRecord = score > previousBest;

    if (mission === 'flood') {
        document.getElementById('completion-title').textContent =
            'SURVIVORS RESCUED!';

        document.getElementById('completion-description').textContent =
            `You rescued ${rescued} people and earned ${score} points.\n` +
            `Best Score: ${bestScore}` +
            (newRecord ? '\nNEW PERSONAL RECORD!' : '');
    } else {
        document.getElementById('completion-title').textContent =
            timedOut ? 'TIME IS UP!' : 'CITY CLEANUP COMPLETE!';

        let stars = 0;

        if (wasteCorrect === 8) {
            stars = 3;
        } else if (wasteCorrect >= 5) {
            stars = 2;
        } else if (wasteCorrect >= 1) {
            stars = 1;
        }

        const starDisplay =
            '⭐'.repeat(stars) + '☆'.repeat(3 - stars);

        const minutes = Math.floor(wasteTimeRemaining / 60)
            .toString().padStart(2, '0');

        const seconds = Math.floor(wasteTimeRemaining % 60)
            .toString().padStart(2, '0');

        document.getElementById('completion-description').textContent =
            `Rating: ${starDisplay}\n` +
            `Correctly sorted: ${wasteCorrect} out of ${wasteItems.length}\n` +
            `Time remaining: ${minutes}:${seconds}\n` +
            `Final Score: ${score}\n` +
            `Best Score: ${bestScore}\n` +
            (newRecord ? 'NEW PERSONAL RECORD!' : '');
    }
}


document.getElementById('back-button').addEventListener('click', () => {
    completionScreen.classList.add('hidden');

    mapPanel.style.display = 'none';

    missionScreen.classList.remove('hidden');
});

// =====================================================
// PLAYER MOVEMENT WITH COLLISION DETECTION
// =====================================================

function updatePlayer(delta) {
    if (!gameActive) return;

    const forward = new THREE.Vector3(
        -Math.sin(yaw),
        0,
        -Math.cos(yaw)
    );

    const right = new THREE.Vector3(
        Math.cos(yaw),
        0,
        -Math.sin(yaw)
    );

    const direction = new THREE.Vector3();

    if (keys.w || keys.arrowup) {
        direction.add(forward);
    }

    if (keys.s || keys.arrowdown) {
        direction.sub(forward);
    }

    if (keys.d || keys.arrowright) {
        direction.add(right);
    }

    if (keys.a || keys.arrowleft) {
        direction.sub(right);
    }

    const moving = direction.lengthSq() > 0;

    const speed = keys.shift ? 13 : 7;

    if (moving) {
        direction.normalize();

        const movement = direction.clone().multiplyScalar(speed * delta);

        // Check X movement separately.
        // This allows the player to slide along walls.

        const nextX = player.position.x + movement.x;

        if (!isBlockedAt(nextX, player.position.z)) {
            player.position.x = nextX;
        }

        // Check Z movement separately.

        const nextZ = player.position.z + movement.z;

        if (!isBlockedAt(player.position.x, nextZ)) {
            player.position.z = nextZ;
        }

        player.rotation.y =
            Math.atan2(direction.x, direction.z) + Math.PI;
    }

    // Walking animation
    const swing = moving
        ? Math.sin(performance.now() * 0.012) * 0.65
        : 0;

    limbs.forEach((limb, index) => {
        limb.rotation.x =
            swing * (index % 2 === 0 ? 1 : -1);
    });

    // City boundary
    player.position.x = THREE.MathUtils.clamp(
        player.position.x,
        -105,
        105
    );

    player.position.z = THREE.MathUtils.clamp(
        player.position.z,
        -105,
        105
    );
}

// =====================================================
// THIRD-PERSON CAMERA
// =====================================================

function updateCamera(delta) {
    const distance = 9;

    const horizontal = Math.cos(pitch) * distance;

    const desiredPosition = new THREE.Vector3(
        player.position.x + Math.sin(yaw) * horizontal,
        player.position.y + 4.5 + Math.sin(pitch) * distance,
        player.position.z + Math.cos(yaw) * horizontal
    );

    camera.position.lerp(
        desiredPosition,
        1 - Math.exp(-6 * delta)
    );

    const lookAt = player.position.clone();

    lookAt.y += 2.5;

    camera.lookAt(lookAt);
}



function updateFloodSurvivors(time) {
    floodSurvivors.forEach(survivor => {
        if (!survivor.human.visible ||
            !survivor.human.parent.visible) return;

        let movement = 0.035;

        if (survivor.pose === 'drowning') {
            movement = 0.13;
        } else if (survivor.pose === 'injured') {
            movement = 0.015;
        } else if (survivor.pose === 'rooftop') {
            movement = 0.045;
        }

        survivor.human.position.y =
            survivor.baseY +
            Math.sin(time * 2.2 + survivor.phase) * movement;
    });
}


// =====================================================
// WATER ANIMATION
// =====================================================

function updateWater(time) {
    for (let i = 0; i < waterPositions.count; i++) {
        const x = waterPositions.getX(i);
        const y = waterPositions.getY(i);

        const wave =
            Math.sin(x * 0.12 + time * 1.5) * 0.09 +
            Math.cos(y * 0.14 + time * 1.2) * 0.07 +
            Math.sin((x + y) * 0.06 + time) * 0.04;

        waterPositions.setZ(
            i,
            originalWaterHeights[i] + wave
        );
    }

    waterPositions.needsUpdate = true;

    waterGeometry.computeVertexNormals();
}

// =====================================================
// GAME LOOP
// =====================================================

const clock = new THREE.Clock();

let mapUpdateCounter = 0;

function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);
    const time = clock.elapsedTime;

    updatePlayer(delta);
    updateCamera(delta);
    updateFloodRescueAnimation(delta);

    // WASTE MISSION COUNTDOWN
    if (gameActive && mission === 'waste') {
        wasteTimeRemaining = Math.max(
            0,
            wasteTimeRemaining - delta
        );
        
        updateWasteHUD();
        
        if (wasteTimeRemaining <= 0) {
            finishMission(true);
        }
    }

    if (water.visible) {
        updateWater(time);
        updateFloodSurvivors(time);
    }

    // Animate waste objects
    if (gameActive && mission === 'waste') {
        wasteItems.forEach(item => {
            if (item.group.visible) {
                item.group.rotation.y += delta * 0.4;
            }
        });
    }

    // Update mini-map several times per second
    mapUpdateCounter++;

    if (mapUpdateCounter >= 4 && gameActive) {
        drawMiniMap();
        mapUpdateCounter = 0;
    }

    renderer.render(scene, camera);
}

camera.position.set(0, 7, 23);
camera.lookAt(player.position);

animate();

// =====================================================
// RESIZE
// =====================================================

window.addEventListener('resize', () => {
    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );
});