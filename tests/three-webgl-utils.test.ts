import { describe, it, expect, vi, afterEach } from 'vitest';
import * as THREE from 'three';
import {
    createBrutalistRenderer,
    disposeObject3D,
    prefersReducedMotion,
    supportsWebGL,
} from '@/lib/three/webgl-utils';

describe('lib/three/webgl-utils', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('detects prefersReducedMotion safely when matchMedia is absent or mocked', () => {
        const original = window.matchMedia;
        // @ts-expect-error testing missing matchMedia
        window.matchMedia = undefined;
        expect(prefersReducedMotion()).toBe(false);

        window.matchMedia = vi.fn().mockImplementation((query: string) => ({
            matches: query.includes('reduce'),
            media: query,
            onchange: null,
            addListener: vi.fn(),
            removeListener: vi.fn(),
            addEventListener: vi.fn(),
            removeEventListener: vi.fn(),
            dispatchEvent: vi.fn(),
        }));
        expect(prefersReducedMotion()).toBe(true);

        window.matchMedia = original;
    });

    it('returns false for supportsWebGL and null for createBrutalistRenderer in headless jsdom without throwing', () => {
        expect(supportsWebGL()).toBe(false);
        const container = document.createElement('div');
        expect(createBrutalistRenderer(container)).toBeNull();
    });

    it('recursively disposes geometries and materials in disposeObject3D', () => {
        const group = new THREE.Group();
        const geometry = new THREE.BoxGeometry(1, 1, 1);
        const material = new THREE.MeshBasicMaterial({ color: 0xadff2f });
        const geoDispose = vi.spyOn(geometry, 'dispose');
        const matDispose = vi.spyOn(material, 'dispose');

        const mesh = new THREE.Mesh(geometry, material);
        group.add(mesh);

        disposeObject3D(group);

        expect(geoDispose).toHaveBeenCalledTimes(1);
        expect(matDispose).toHaveBeenCalledTimes(1);
    });
});
