import * as THREE from 'three';

/**
 * Checks whether the user prefers reduced motion. Safe during SSR and in
 * environments without matchMedia support.
 */
export function prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
    }
    try {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
        return false;
    }
}

/**
 * Safely probes WebGL availability without throwing on headless or restricted environments.
 */
export function supportsWebGL(): boolean {
    if (typeof document === 'undefined') return false;
    try {
        const canvas = document.createElement('canvas');
        return Boolean(
            canvas.getContext('webgl2') ||
                canvas.getContext('webgl') ||
                canvas.getContext('experimental-webgl')
        );
    } catch {
        return false;
    }
}

/**
 * Instantiates a transparent, pixel-ratio-capped WebGLRenderer attached to `container`.
 * Returns `null` if WebGL initialization fails so the UI can fall back cleanly.
 */
export function createBrutalistRenderer(container: HTMLElement): THREE.WebGLRenderer | null {
    if (!supportsWebGL()) return null;

    try {
        const renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
        });

        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(
            Math.max(container.clientWidth, 1),
            Math.max(container.clientHeight, 1),
            false
        );
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.setClearColor(0x000000, 0);

        const canvas = renderer.domElement;
        canvas.style.width = '100%';
        canvas.style.height = '100%';
        canvas.style.display = 'block';
        canvas.setAttribute('aria-hidden', 'true');

        container.appendChild(canvas);
        return renderer;
    } catch {
        return null;
    }
}

function disposeMaterial(material: THREE.Material): void {
    const record = material as unknown as Record<string, unknown>;
    for (const value of Object.values(record)) {
        if (value instanceof THREE.Texture) {
            value.dispose();
        }
    }
    material.dispose();
}

/**
 * Recursively disposes geometries, materials, and textures under a Three.js object tree.
 */
export function disposeObject3D(root: THREE.Object3D): void {
    root.traverse((obj) => {
        const meshLike = obj as THREE.Mesh;
        if (meshLike.geometry) {
            meshLike.geometry.dispose();
        }
        const mat = (meshLike as { material?: THREE.Material | THREE.Material[] }).material;
        if (Array.isArray(mat)) {
            mat.forEach(disposeMaterial);
        } else if (mat) {
            disposeMaterial(mat);
        }
    });
}

/**
 * Tracks whether `element` is both intersecting the viewport and in an active tab.
 * Returns a cleanup callback.
 */
export function observeVisibility(
    element: HTMLElement,
    onChange: (isActive: boolean) => void
): () => void {
    let inView = true;
    let tabVisible = typeof document === 'undefined' ? true : !document.hidden;

    const emit = () => onChange(inView && tabVisible);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
        observer = new IntersectionObserver(
            (entries) => {
                inView = entries.some((entry) => entry.isIntersecting);
                emit();
            },
            { threshold: 0.05 }
        );
        observer.observe(element);
    }

    const handleVisibility = () => {
        tabVisible = !document.hidden;
        emit();
    };

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', handleVisibility);
    }

    return () => {
        observer?.disconnect();
        if (typeof document !== 'undefined') {
            document.removeEventListener('visibilitychange', handleVisibility);
        }
    };
}
