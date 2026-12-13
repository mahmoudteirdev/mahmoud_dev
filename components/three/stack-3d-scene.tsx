'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import {
    createBrutalistRenderer,
    disposeObject3D,
    observeVisibility,
    prefersReducedMotion,
    supportsWebGL,
} from '@/lib/three/webgl-utils';

export interface StackSkillItem {
    id: string;
    name: string;
    category: string;
}

function buildFibonacciSpherePoints(count: number, radius: number): THREE.Vector3[] {
    if (count <= 0) return [];
    if (count === 1) return [new THREE.Vector3(0, 0, 0)];

    const points: THREE.Vector3[] = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < count; i++) {
        const y = 1 - (i / (count - 1)) * 2;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = goldenAngle * i;
        points.push(
            new THREE.Vector3(
                Math.cos(theta) * r * radius,
                y * radius * 0.88,
                Math.sin(theta) * r * radius
            )
        );
    }

    return points;
}

export function Stack3DScene({ skills }: { skills: StackSkillItem[] }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const labelRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const zoomRef = useRef(7.2);
    const resetOrbitRef = useRef<(() => void) | null>(null);

    const sortedSkills = useMemo(() => {
        return [...skills].sort((a, b) => a.category.localeCompare(b.category));
    }, [skills]);

    const categories = useMemo(() => {
        const set = new Set(sortedSkills.map((s) => s.category.toUpperCase()));
        return ['ALL', ...Array.from(set)];
    }, [sortedSkills]);

    const [activeCategory, setActiveCategory] = useState<string>('ALL');
    const [selectedIndex, setSelectedIndex] = useState<number>(0);
    const [webglUnavailable, setWebglUnavailable] = useState(() => !supportsWebGL());

    const selectedSkill = sortedSkills[selectedIndex] ?? null;

    // Refs synced with Three.js render loop to avoid tearing down WebGL on filter/select
    const activeCategoryRef = useRef(activeCategory);
    const selectedIndexRef = useRef(selectedIndex);

    useEffect(() => {
        activeCategoryRef.current = activeCategory;
        selectedIndexRef.current = selectedIndex;
    }, [activeCategory, selectedIndex]);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || sortedSkills.length === 0 || webglUnavailable) return;

        const renderer = createBrutalistRenderer(container);
        if (!renderer) {
            queueMicrotask(() => setWebglUnavailable(true));
            return;
        }

        const scene = new THREE.Scene();
        const width = Math.max(container.clientWidth, 1);
        const height = Math.max(container.clientHeight, 1);
        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
        camera.position.set(0, 0, zoomRef.current);

        const latticeGroup = new THREE.Group();
        scene.add(latticeGroup);

        // Reference wireframe bounding sphere
        const nodeCount = sortedSkills.length;
        const sphereRadius = nodeCount > 18 ? 2.55 : 2.25;
        const guideGeo = new THREE.IcosahedronGeometry(sphereRadius + 0.4, 1);
        const guideEdges = new THREE.EdgesGeometry(guideGeo);
        const guideMat = new THREE.LineBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.14,
        });
        const guideWire = new THREE.LineSegments(guideEdges, guideMat);
        latticeGroup.add(guideWire);
        guideGeo.dispose();

        // Distribute skills across 3D coordinates grouped by category order
        const positions = buildFibonacciSpherePoints(nodeCount, sphereRadius);

        const nodeBoxGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
        const defaultMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const neonMat = new THREE.MeshBasicMaterial({ color: 0xadff2f });
        const mutedMat = new THREE.MeshBasicMaterial({ color: 0xcccccc });
        const outlineGeo = new THREE.EdgesGeometry(nodeBoxGeo);
        const outlineMat = new THREE.LineBasicMaterial({ color: 0x000000 });

        const nodeMeshes: THREE.Mesh[] = [];
        positions.forEach((pos, idx) => {
            const node = new THREE.Mesh(nodeBoxGeo, defaultMat);
            node.position.copy(pos);
            node.userData = { index: idx };

            const edge = new THREE.LineSegments(outlineGeo, outlineMat);
            node.add(edge);

            latticeGroup.add(node);
            nodeMeshes.push(node);
        });

        // Connect adjacent nodes within the same category
        const edgePositions: number[] = [];
        for (let i = 0; i < sortedSkills.length; i++) {
            for (let j = i + 1; j < sortedSkills.length; j++) {
                const sameCat =
                    sortedSkills[i].category.toLowerCase() ===
                    sortedSkills[j].category.toLowerCase();
                if (sameCat && positions[i].distanceTo(positions[j]) < 3.1) {
                    edgePositions.push(
                        positions[i].x,
                        positions[i].y,
                        positions[i].z,
                        positions[j].x,
                        positions[j].y,
                        positions[j].z
                    );
                }
            }
        }

        if (edgePositions.length > 0) {
            const connGeo = new THREE.BufferGeometry();
            connGeo.setAttribute(
                'position',
                new THREE.Float32BufferAttribute(edgePositions, 3)
            );
            const connMat = new THREE.LineBasicMaterial({
                color: 0x000000,
                transparent: true,
                opacity: 0.45,
            });
            const connLines = new THREE.LineSegments(connGeo, connMat);
            latticeGroup.add(connLines);
        }

        // Pointer drag + raycast click
        let targetYaw = 0.35;
        let targetPitch = 0.15;
        let isDragging = false;
        let movedDist = 0;
        let lastX = 0;
        let lastY = 0;
        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();

        resetOrbitRef.current = () => {
            targetYaw = 0.35;
            targetPitch = 0.15;
            zoomRef.current = 7.2;
        };

        const handlePointerDown = (e: PointerEvent) => {
            isDragging = true;
            movedDist = 0;
            lastX = e.clientX;
            lastY = e.clientY;
        };

        const handlePointerMove = (e: PointerEvent) => {
            if (!isDragging) return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            movedDist += Math.hypot(dx, dy);
            targetYaw += dx * 0.008;
            targetPitch = Math.max(-1.1, Math.min(1.1, targetPitch + dy * 0.008));
            lastX = e.clientX;
            lastY = e.clientY;
        };

        const handlePointerUp = (e: PointerEvent) => {
            if (isDragging && movedDist < 6) {
                const rect = renderer.domElement.getBoundingClientRect();
                if (rect.width > 0 && rect.height > 0) {
                    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
                    raycaster.setFromCamera(pointer, camera);
                    const hits = raycaster.intersectObjects(nodeMeshes, false);
                    if (hits.length > 0) {
                        const hitIdx = hits[0].object.userData.index as number;
                        setSelectedIndex(hitIdx);
                    }
                }
            }
            isDragging = false;
        };

        const dom = renderer.domElement;
        dom.addEventListener('pointerdown', handlePointerDown);
        window.addEventListener('pointermove', handlePointerMove);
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
        const worldVec = new THREE.Vector3();
        let isActive = true;
        let rafId: number | null = null;
        let lastTime = performance.now();

        const renderFrame = (dt: number) => {
            if (!reducedMotion && !isDragging) {
                targetYaw += dt * 0.16;
            }

            latticeGroup.rotation.y += (targetYaw - latticeGroup.rotation.y) * 0.1;
            latticeGroup.rotation.x += (targetPitch - latticeGroup.rotation.x) * 0.1;
            camera.position.z += (zoomRef.current - camera.position.z) * 0.12;

            const activeCat = activeCategoryRef.current;
            const currentSelected = selectedIndexRef.current;

            nodeMeshes.forEach((node, idx) => {
                const skillCat = sortedSkills[idx].category.toUpperCase();
                const isSelected = idx === currentSelected;
                const isMatch = activeCat === 'ALL' || skillCat === activeCat;

                if (isSelected) {
                    node.material = neonMat;
                    node.scale.setScalar(1.45);
                } else if (isMatch) {
                    node.material = defaultMat;
                    node.scale.setScalar(1);
                } else {
                    node.material = mutedMat;
                    node.scale.setScalar(0.7);
                }
            });

            renderer.render(scene, camera);

            // Project 3D coordinates directly into CSS transform refs (zero React re-renders)
            const w = container.clientWidth;
            const h = container.clientHeight;
            latticeGroup.updateMatrixWorld();

            nodeMeshes.forEach((node, idx) => {
                const labelEl = labelRefs.current[idx];
                if (!labelEl) return;

                node.getWorldPosition(worldVec);
                const depthZ = worldVec.z;
                worldVec.project(camera);

                const x = (worldVec.x * 0.5 + 0.5) * w;
                const y = (-worldVec.y * 0.5 + 0.5) * h;

                const isMatch =
                    activeCat === 'ALL' ||
                    sortedSkills[idx].category.toUpperCase() === activeCat;

                const isBack = depthZ < -0.45;
                const scale = isBack ? ' scale(0.85)' : '';
                labelEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -140%)${scale}`;
                labelEl.style.opacity = !isMatch
                    ? '0.2'
                    : isBack
                      ? '0.26'
                      : '1';
                labelEl.style.zIndex = String(Math.round((depthZ + 4) * 10));
            });
        };

        const tick = (now: number) => {
            if (!isActive) return;
            const dt = Math.min((now - lastTime) / 1000, 0.05);
            lastTime = now;
            renderFrame(dt);
            rafId = requestAnimationFrame(tick);
        };

        const stopVisibility = observeVisibility(container, (visible) => {
            isActive = visible;
            if (visible && !reducedMotion && rafId === null) {
                lastTime = performance.now();
                rafId = requestAnimationFrame(tick);
            } else if (!visible && rafId !== null) {
                cancelAnimationFrame(rafId);
                rafId = null;
            }
        });

        renderFrame(0);
        if (!reducedMotion) {
            rafId = requestAnimationFrame(tick);
        }

        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            stopVisibility();
            resizeObserver.disconnect();
            dom.removeEventListener('pointerdown', handlePointerDown);
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);

            disposeObject3D(scene);
            defaultMat.dispose();
            neonMat.dispose();
            mutedMat.dispose();
            renderer.dispose();
            if (dom.parentNode === container) {
                container.removeChild(dom);
            }
        };
    }, [sortedSkills, webglUnavailable]);

    if (sortedSkills.length === 0) {
        return (
            <div className="p-12 border-4 border-black bg-white text-center font-bold uppercase text-lg">
                {'// NO_DATA_FOUND_IN_STACK'}
            </div>
        );
    }

    return (
        <div className="border-4 border-black bg-white neo-shadow">
            {/* Filter & Controls Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 p-4 border-b-4 border-black bg-black text-white">
                <div className="flex flex-wrap items-center gap-2">
                    {categories.map((cat) => {
                        const active = activeCategory === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`px-3 py-1 text-xs font-extrabold uppercase border-2 transition-colors ${
                                    active
                                        ? 'bg-neon text-black border-neon'
                                        : 'bg-black text-white border-white/40 hover:border-neon hover:text-neon'
                                }`}
                            >
                                {cat}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    <button
                        type="button"
                        onClick={() => {
                            zoomRef.current = Math.max(4.6, zoomRef.current - 0.8);
                        }}
                        aria-label="Zoom in 3D matrix"
                        className="p-2 border-2 border-white hover:bg-neon hover:text-black hover:border-neon transition-colors"
                    >
                        <ZoomIn size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            zoomRef.current = Math.min(10.5, zoomRef.current + 0.8);
                        }}
                        aria-label="Zoom out 3D matrix"
                        className="p-2 border-2 border-white hover:bg-neon hover:text-black hover:border-neon transition-colors"
                    >
                        <ZoomOut size={16} />
                    </button>
                    <button
                        type="button"
                        onClick={() => resetOrbitRef.current?.()}
                        aria-label="Reset 3D view"
                        className="p-2 border-2 border-white hover:bg-neon hover:text-black hover:border-neon transition-colors"
                    >
                        <RotateCcw size={16} />
                    </button>
                </div>
            </div>

            {/* 3D Canvas + Projected Brutalist Node Tags */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
                <div className="lg:col-span-9 relative h-[430px] md:h-[500px] border-b-4 lg:border-b-0 lg:border-r-4 border-black overflow-hidden bg-white">
                    <div
                        ref={containerRef}
                        className="relative w-full h-full cursor-grab active:cursor-grabbing"
                    />

                    {!webglUnavailable && (
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            {sortedSkills.map((skill, idx) => {
                                const isSelected = idx === selectedIndex;
                                return (
                                    <button
                                        key={skill.id}
                                        ref={(el) => {
                                            labelRefs.current[idx] = el;
                                        }}
                                        type="button"
                                        onClick={() => setSelectedIndex(idx)}
                                        className={`pointer-events-auto absolute top-0 left-0 px-2 py-0.5 text-[11px] font-extrabold uppercase border-2 border-black transition-colors whitespace-nowrap ${
                                            isSelected
                                                ? 'bg-neon text-black shadow-[3px_3px_0_0_#000]'
                                                : 'bg-white text-black hover:bg-neon'
                                        }`}
                                    >
                                        {skill.name}
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {webglUnavailable && (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-white">
                            <p className="font-extrabold uppercase text-sm mb-2">
                                {'// 3D_MATRIX_UNAVAILABLE (WEBGL_REQUIRED)'}
                            </p>
                            <p className="text-xs font-bold opacity-70 uppercase">
                                Switch back to GRID_VIEW or use a WebGL-enabled browser.
                            </p>
                        </div>
                    )}
                </div>

                {/* Selected Node Inspector */}
                <div className="lg:col-span-3 p-6 flex flex-col justify-between bg-brutal-bg">
                    <div>
                        <p className="text-xs font-extrabold uppercase tracking-widest opacity-60 mb-3">
                            {'// NODE_INSPECTOR'}
                        </p>
                        {selectedSkill && (
                            <div className="border-4 border-black bg-white p-5 neo-shadow-sm">
                                <span className="inline-block bg-neon border-2 border-black px-2 py-0.5 text-[11px] font-extrabold uppercase mb-3">
                                    {selectedSkill.category}
                                </span>
                                <h3 className="text-2xl font-extrabold uppercase tracking-tight leading-none mb-3">
                                    {selectedSkill.name}
                                </h3>
                                <p className="text-xs font-bold uppercase opacity-75 leading-relaxed">
                                    Production competency mapped within the {selectedSkill.category} architecture cluster.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="mt-6 pt-4 border-t-4 border-black text-xs font-bold uppercase space-y-1">
                        <div className="flex justify-between">
                            <span>TOTAL_NODES</span>
                            <span className="bg-black text-neon px-2">{sortedSkills.length}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>CONTROLS</span>
                            <span>DRAG / CLICK</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
