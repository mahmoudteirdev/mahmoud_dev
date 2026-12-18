'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
    createBrutalistRenderer,
    disposeObject3D,
    observeVisibility,
    prefersReducedMotion,
    supportsWebGL,
} from '@/lib/three/webgl-utils';

interface EdgeSegment {
    a: THREE.Vector3;
    b: THREE.Vector3;
    speed: number;
    offset: number;
}

function extractUniqueVerticesAndEdges(geometry: THREE.BufferGeometry): {
    vertices: THREE.Vector3[];
    edges: Array<[THREE.Vector3, THREE.Vector3]>;
} {
    const pos = geometry.attributes.position;
    const uniqueMap = new Map<string, THREE.Vector3>();
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgePos = edgeGeometry.attributes.position;

    for (let i = 0; i < pos.count; i++) {
        const v = new THREE.Vector3().fromBufferAttribute(pos, i);
        const key = `${v.x.toFixed(3)}_${v.y.toFixed(3)}_${v.z.toFixed(3)}`;
        if (!uniqueMap.has(key)) {
            uniqueMap.set(key, v);
        }
    }

    const edges: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < edgePos.count; i += 2) {
        const a = new THREE.Vector3().fromBufferAttribute(edgePos, i);
        const b = new THREE.Vector3().fromBufferAttribute(edgePos, i + 1);
        edges.push([a, b]);
    }

    edgeGeometry.dispose();

    return {
        vertices: Array.from(uniqueMap.values()),
        edges,
    };
}

export function HeroScene() {
    const containerRef = useRef<HTMLDivElement>(null);
    const [webglUnavailable, setWebglUnavailable] = useState(() => !supportsWebGL());
    const [activeNodeIndex, setActiveNodeIndex] = useState<number | null>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || webglUnavailable) return;

        const renderer = createBrutalistRenderer(container);
        if (!renderer) {
            queueMicrotask(() => setWebglUnavailable(true));
            return;
        }

        const scene = new THREE.Scene();
        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);
        const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
        camera.position.set(0, 0.15, 6.2);

        const rootGroup = new THREE.Group();
        scene.add(rootGroup);

        // 1. Outer Neo-Brutalist Icosahedron Cage (#000000 crisp lines)
        const outerIcoGeo = new THREE.IcosahedronGeometry(1.65, 0);
        const outerEdgesGeo = new THREE.EdgesGeometry(outerIcoGeo);
        const outerLineMat = new THREE.LineBasicMaterial({ color: 0x000000 });
        const outerCage = new THREE.LineSegments(outerEdgesGeo, outerLineMat);
        rootGroup.add(outerCage);

        // 2. Outer Orbital Reference Diamond (#000000 translucent wireframe)
        const orbitalGeo = new THREE.OctahedronGeometry(2.15, 0);
        const orbitalEdgesGeo = new THREE.EdgesGeometry(orbitalGeo);
        const orbitalLineMat = new THREE.LineBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.28,
        });
        const orbitalCage = new THREE.LineSegments(orbitalEdgesGeo, orbitalLineMat);
        rootGroup.add(orbitalCage);
        orbitalGeo.dispose();

        // 3. Inner Solid Black Core + Neon #ADFF2F Wireframe Overlay
        const innerCoreGroup = new THREE.Group();
        const coreGeo = new THREE.IcosahedronGeometry(0.86, 0);
        const coreMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const coreMesh = new THREE.Mesh(coreGeo, coreMat);
        innerCoreGroup.add(coreMesh);

        const coreWireGeo = new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.89, 0));
        const coreWireMat = new THREE.LineBasicMaterial({ color: 0xadff2f });
        const coreWire = new THREE.LineSegments(coreWireGeo, coreWireMat);
        innerCoreGroup.add(coreWire);
        rootGroup.add(innerCoreGroup);

        // 4. Interactive Vertex Nodes + Animated Neon Signal Packets
        const { vertices, edges } = extractUniqueVerticesAndEdges(outerIcoGeo);
        outerIcoGeo.dispose();

        const nodeBoxGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
        const defaultNodeMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const highlightNodeMat = new THREE.MeshBasicMaterial({ color: 0xadff2f });
        const nodeMeshes: THREE.Mesh[] = [];

        vertices.forEach((v, index) => {
            const node = new THREE.Mesh(nodeBoxGeo, defaultNodeMat);
            node.position.copy(v);
            node.userData = { nodeIndex: index };
            outerCage.add(node);
            nodeMeshes.push(node);
        });

        // Pick deterministic subset of edges for flowing data packets
        const packetCount = Math.min(10, edges.length);
        const packetGeo = new THREE.BoxGeometry(0.09, 0.09, 0.09);
        const packetMat = new THREE.MeshBasicMaterial({ color: 0xadff2f });
        const packetOutlineGeo = new THREE.EdgesGeometry(packetGeo);
        const packetOutlineMat = new THREE.LineBasicMaterial({ color: 0x000000 });

        const packets: Array<{ mesh: THREE.Group; segment: EdgeSegment }> = [];
        for (let i = 0; i < packetCount; i++) {
            const [a, b] = edges[(i * 3) % edges.length];
            const packetGroup = new THREE.Group();
            const fill = new THREE.Mesh(packetGeo, packetMat);
            const border = new THREE.LineSegments(packetOutlineGeo, packetOutlineMat);
            packetGroup.add(fill);
            packetGroup.add(border);
            outerCage.add(packetGroup);
            packets.push({
                mesh: packetGroup,
                segment: {
                    a,
                    b,
                    speed: 0.35 + (i % 4) * 0.12,
                    offset: i / packetCount,
                },
            });
        }

        // Pointer interaction state
        const pointer = new THREE.Vector2(999, 999);
        const targetTilt = { x: 0.22, y: -0.35 };
        const raycaster = new THREE.Raycaster();
        let hoveredIndex: number | null = null;
        let isDragging = false;
        let prevPointerX = 0;
        let prevPointerY = 0;
        let dragRotationY = 0;
        let dragRotationX = 0;

        const updatePointerPosition = (clientX: number, clientY: number) => {
            const rect = renderer.domElement.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
            const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
            pointer.set(nx, ny);
            targetTilt.y = nx * 0.45;
            targetTilt.x = ny * -0.3;
        };

        const handlePointerDown = (e: PointerEvent) => {
            isDragging = true;
            prevPointerX = e.clientX;
            prevPointerY = e.clientY;
        };

        const handlePointerMove = (e: PointerEvent) => {
            updatePointerPosition(e.clientX, e.clientY);
            if (isDragging) {
                const dx = e.clientX - prevPointerX;
                const dy = e.clientY - prevPointerY;
                dragRotationY += dx * 0.008;
                dragRotationX += dy * 0.008;
                prevPointerX = e.clientX;
                prevPointerY = e.clientY;
            }
        };

        const handlePointerUp = () => {
            isDragging = false;
        };

        const handlePointerLeave = () => {
            isDragging = false;
            pointer.set(999, 999);
            targetTilt.x = 0.22;
            targetTilt.y = -0.35;
        };

        const dom = renderer.domElement;
        dom.addEventListener('pointerdown', handlePointerDown);
        dom.addEventListener('pointermove', handlePointerMove);
        dom.addEventListener('pointerleave', handlePointerLeave);
        window.addEventListener('pointerup', handlePointerUp);

        const resizeObserver = new ResizeObserver(() => {
            const w = Math.max(container.clientWidth, 1);
            const h = Math.max(container.clientHeight, 1);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h, false);
        });
        resizeObserver.observe(container);

        const reducedMotion = prefersReducedMotion();
        let isActive = true;
        let rafId: number | null = null;
        let elapsed = 0;
        let lastTime = performance.now();

        const renderFrame = (dt: number) => {
            elapsed += dt;

            if (!reducedMotion) {
                outerCage.rotation.y += dt * 0.22;
                outerCage.rotation.x += dt * 0.09;
                orbitalCage.rotation.y -= dt * 0.14;
                orbitalCage.rotation.z += dt * 0.08;
                innerCoreGroup.rotation.y -= dt * 0.35;
                innerCoreGroup.rotation.x += dt * 0.18;

                packets.forEach(({ mesh, segment }) => {
                    const t = (elapsed * segment.speed + segment.offset) % 1;
                    mesh.position.lerpVectors(segment.a, segment.b, t);
                    mesh.rotation.x = elapsed * 2.2;
                    mesh.rotation.y = elapsed * 2.2;
                });
            }

            // Smoothly damp root tilt & drag offset
            rootGroup.rotation.y += (targetTilt.y + dragRotationY - rootGroup.rotation.y) * 0.08;
            rootGroup.rotation.x += (targetTilt.x + dragRotationX - rootGroup.rotation.x) * 0.08;

            // Hover raycast on vertex nodes
            if (pointer.x <= 1 && pointer.y <= 1) {
                raycaster.setFromCamera(pointer, camera);
                const hits = raycaster.intersectObjects(nodeMeshes, false);
                const nextHovered =
                    hits.length > 0 ? (hits[0].object.userData.nodeIndex as number) : null;

                if (nextHovered !== hoveredIndex) {
                    if (hoveredIndex !== null && nodeMeshes[hoveredIndex]) {
                        nodeMeshes[hoveredIndex].material = defaultNodeMat;
                        nodeMeshes[hoveredIndex].scale.setScalar(1);
                    }
                    if (nextHovered !== null && nodeMeshes[nextHovered]) {
                        nodeMeshes[nextHovered].material = highlightNodeMat;
                        nodeMeshes[nextHovered].scale.setScalar(1.65);
                    }
                    hoveredIndex = nextHovered;
                    setActiveNodeIndex(nextHovered);
                }
            }

            renderer.render(scene, camera);
        };

        const tick = (now: number) => {
            if (!isActive) return;
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            renderFrame(dt);
            rafId = requestAnimationFrame(tick);
        };

        const stopVisibilityObserver = observeVisibility(container, (visible) => {
            isActive = visible;
            if (visible && !reducedMotion && rafId === null) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(tick);
            } else if (!visible && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        });

        // Initial frame always renders (covers prefers-reduced-motion cleanly)
        renderFrame(0);
        if (!reducedMotion) {
            rafId = requestAnimationFrame(tick);
        }

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            stopVisibilityObserver();
            resizeObserver.disconnect();
            dom.removeEventListener('pointerdown', handlePointerDown);
            dom.removeEventListener('pointermove', handlePointerMove);
            dom.removeEventListener('pointerleave', handlePointerLeave);
            window.removeEventListener('pointerup', handlePointerUp);

            disposeObject3D(scene);
            defaultNodeMat.dispose();
            highlightNodeMat.dispose();
            renderer.dispose();
            if (dom.parentNode === container) {
                container.removeChild(dom);
            }
        };
    }, [webglUnavailable]);

    return (
        <div
            className="relative w-full h-[340px] lg:h-[380px] xl:h-[440px] border-4 border-black bg-white/90 neo-shadow flex flex-col overflow-hidden select-none"
            aria-label="Interactive 3D AI and Data Core visualization"
        >
            {/* Top HUD Strip */}
            <div className="flex items-center justify-between px-4 py-2.5 border-b-4 border-black bg-black text-white text-xs font-extrabold uppercase tracking-wider z-10">
                <span className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 bg-neon inline-block border border-white" />
                    CORE // AI_DATA_ENGINE
                </span>
                <span className="text-neon">
                    {activeNodeIndex !== null
                        ? `NODE_${String(activeNodeIndex + 1).padStart(2, '0')} [LOCKED]`
                        : 'DRAG_OR_HOVER'}
                </span>
            </div>

            {/* Canvas Viewport */}
            <div ref={containerRef} className="relative flex-1 w-full cursor-grab active:cursor-grabbing">
                {webglUnavailable && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white">
                        <div className="w-20 h-20 border-4 border-black bg-neon neo-shadow mb-4 flex items-center justify-center font-extrabold text-2xl">
                            3D
                        </div>
                        <p className="font-extrabold uppercase text-xs tracking-widest">
                            {'// CORE_RENDERER_STANDBY (WEBGL_UNAVAILABLE)'}
                        </p>
                    </div>
                )}
            </div>

            {/* Bottom Telemetry Footer */}
            <div className="flex items-center justify-between px-4 py-2 border-t-4 border-black bg-white text-[11px] font-bold uppercase tracking-wider z-10">
                <span>TOPOLOGY: ICOSAHEDRON_L1</span>
                <span className="bg-neon px-2 py-0.5 border-2 border-black">WEBGL_LIVE</span>
            </div>
        </div>
    );
}
