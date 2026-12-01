import * as THREE from 'three';
import { RenderQualityTier } from '../../animations/livingArchitectureConfig';

function createSeededRng(seed: number) {
    let s = seed >>> 0;
    return () => {
        s = (s + 0x6d2b79f5) >>> 0;
        let t = Math.imul(s ^ (s >>> 15), 1 | s);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Offline procedural surface grain generator (stone / concrete / brushed metal).
 * Zero external network texture dependencies.
 */
function createProceduralSurfaceTexture(
    seed: number,
    contrast: number,
    mode: 'stone' | 'concrete' | 'brushed',
): THREE.CanvasTexture | null {
    if (typeof document === 'undefined') return null;

    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const img = ctx.createImageData(size, size);
    const rng = createSeededRng(seed);

    for (let y = 0; y < size; y++) {
        const rowStreak =
            mode === 'brushed' ? (rng() - 0.5) * contrast * 0.75 : 0;
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const noise =
                mode === 'brushed'
                    ? 128 + rowStreak + (rng() - 0.5) * (contrast * 0.25)
                    : 128 + (rng() - 0.5) * contrast;
            const clamped = Math.max(0, Math.min(255, Math.floor(noise)));
            img.data[idx] = clamped;
            img.data[idx + 1] = clamped;
            img.data[idx + 2] = clamped;
            img.data[idx + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);

    if (mode === 'stone') {
        ctx.strokeStyle = 'rgba(255,255,255,0.05)';
        ctx.lineWidth = 1;
        for (let i = 0; i < 16; i++) {
            const y = rng() * size;
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(size, y + (rng() - 0.5) * 26);
            ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(0,0,0,0.16)';
        ctx.lineWidth = 1.25;
        for (let i = 0; i < 12; i++) {
            const x = rng() * size;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x + (rng() - 0.5) * 30, size);
            ctx.stroke();
        }
    } else if (mode === 'concrete') {
        // Subtle formwork pores & aggregate flecks
        for (let i = 0; i < 85; i++) {
            const cx = rng() * size;
            const cy = rng() * size;
            const r = 0.6 + rng() * 1.8;
            ctx.fillStyle =
                rng() > 0.5 ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.04)';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(2, 2);
    texture.needsUpdate = true;
    return texture;
}

/**
 * Deterministically chisel vertex positions on a non-indexed BufferGeometry
 * so every architectural fragment reads as physical fractured stone, concrete, or metal.
 */
function chiselGeometry(
    base: THREE.BufferGeometry,
    seed: number,
    amplitude: number,
): THREE.BufferGeometry {
    const geom = base.index ? base.toNonIndexed() : base.clone();
    base.dispose();

    const pos = geom.attributes.position;
    const vertexOffsets = new Map<string, [number, number, number]>();
    const rng = createSeededRng(seed);

    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const key = `${Math.round(x * 1000)}_${Math.round(y * 1000)}_${Math.round(z * 1000)}`;

        let offset = vertexOffsets.get(key);
        if (!offset) {
            offset = [
                (rng() - 0.5) * amplitude,
                (rng() - 0.5) * amplitude,
                (rng() - 0.5) * amplitude,
            ];
            vertexOffsets.set(key, offset);
        }

        pos.setXYZ(i, x + offset[0], y + offset[1], z + offset[2]);
    }

    pos.needsUpdate = true;
    geom.computeVertexNormals();
    return geom;
}

export interface StoneAssetBundle {
    geometries: THREE.BufferGeometry[];
    materials: THREE.MeshPhysicalMaterial[];
    dispose: () => void;
}

export function createLivingStoneAssets(
    quality: RenderQualityTier = 'high',
): StoneAssetBundle {
    const basaltGrain = createProceduralSurfaceTexture(104729, 78, 'stone');
    const obsidianGrain = createProceduralSurfaceTexture(204917, 34, 'stone');
    const concreteGrain = createProceduralSurfaceTexture(
        309123,
        88,
        'concrete',
    );
    const brushedMetalGrain = createProceduralSurfaceTexture(
        411787,
        64,
        'brushed',
    );

    // 1. Raw Volcanic Basalt
    const rawBasalt = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#131312'),
        roughness: 0.86,
        metalness: 0.08,
        bumpMap: basaltGrain,
        bumpScale: 0.036,
        roughnessMap: basaltGrain,
        flatShading: true,
        envMapIntensity: 0.72,
    });

    // 2. Fractured Polished Obsidian
    const fracturedObsidian = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#080808'),
        roughness: 0.2,
        metalness: 0.34,
        clearcoat: 0.6,
        clearcoatRoughness: 0.24,
        bumpMap: obsidianGrain,
        bumpScale: 0.014,
        flatShading: true,
        envMapIntensity: 1.28,
    });

    // 3. Architectural Cast Dark Concrete
    const castConcrete = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#1d1c1a'),
        roughness: 0.9,
        metalness: 0.04,
        bumpMap: concreteGrain,
        bumpScale: 0.042,
        roughnessMap: concreteGrain,
        flatShading: true,
        envMapIntensity: 0.65,
    });

    // 4. Brushed Dark Titanium-Metal
    const brushedMetal = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#282725'),
        roughness: 0.34,
        metalness: 0.84,
        bumpMap: brushedMetalGrain,
        bumpScale: 0.016,
        roughnessMap: brushedMetalGrain,
        flatShading: true,
        envMapIntensity: 1.2,
    });

    // 5. Smoked Architectural Glass (transmission gated strictly to high tier for 60fps safety)
    const smokedGlass = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color('#121211'),
        roughness: 0.14,
        metalness: quality === 'high' ? 0.1 : 0.42,
        clearcoat: 0.85,
        clearcoatRoughness: 0.12,
        ior: 1.52,
        transmission: quality === 'high' ? 0.28 : 0,
        thickness: quality === 'high' ? 0.45 : 0,
        transparent: quality === 'high',
        opacity: quality === 'high' ? 0.92 : 1,
        flatShading: true,
        envMapIntensity: 1.35,
    });

    const geometries = [
        chiselGeometry(
            new THREE.BoxGeometry(0.76, 1.48, 0.56, 2, 3, 2),
            1101,
            0.15,
        ), // Basalt monolith column
        chiselGeometry(new THREE.DodecahedronGeometry(0.68, 0), 2203, 0.14), // Fractured obsidian shard
        chiselGeometry(
            new THREE.BoxGeometry(1.32, 0.36, 0.72, 3, 1, 2),
            4409,
            0.11,
        ), // Cast concrete lintel
        chiselGeometry(new THREE.OctahedronGeometry(0.74, 0), 3307, 0.14), // Brushed metal wedge
        chiselGeometry(
            new THREE.CylinderGeometry(0.32, 0.5, 1.26, 5, 2),
            5519,
            0.13,
        ), // Architectural stone core
        chiselGeometry(
            new THREE.BoxGeometry(0.92, 0.92, 0.24, 2, 2, 1),
            6637,
            0.05,
        ), // Smoked glass architectural slab
    ];

    const materials = [
        rawBasalt,
        fracturedObsidian,
        castConcrete,
        brushedMetal,
        rawBasalt,
        smokedGlass,
    ];

    const textures = [
        basaltGrain,
        obsidianGrain,
        concreteGrain,
        brushedMetalGrain,
    ].filter((t): t is THREE.CanvasTexture => t !== null);

    return {
        geometries,
        materials,
        dispose: () => {
            geometries.forEach((g) => g.dispose());
            const uniqueMaterials = new Set(materials);
            uniqueMaterials.forEach((m) => m.dispose());
            textures.forEach((t) => t.dispose());
        },
    };
}
