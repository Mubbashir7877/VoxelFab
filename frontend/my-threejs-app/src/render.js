import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

export function setupRenderer(container) {
    const scene = new THREE.Scene();

    // Camera with adjusted far plane for background
    const camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        2000 // Increased far plane for background
    );
    camera.position.set(0, 5, 10);

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true // Allow transparent background if needed
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.maxDistance = 500; // Limit how far user can zoom out

    // Lighting that works well with backgrounds
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    const directional = new THREE.DirectionalLight(0xffffff, 1);
    directional.position.set(10, 10, 10);
    directional.castShadow = true;
    scene.add(ambient, directional);

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    return { scene, camera, renderer, controls };
}

export function createBackground(scene, imagePath) {
    return new Promise((resolve) => {
        const textureLoader = new THREE.TextureLoader();
        textureLoader.load(imagePath, (texture) => {
            // Create a skybox sphere that surrounds the entire scene
            const geometry = new THREE.SphereGeometry(1000, 64, 64);

            // Flip inside out so texture renders correctly
            geometry.scale(-1, 1, 1);

            const material = new THREE.MeshBasicMaterial({
                map: texture,
                side: THREE.BackSide,
                transparent: false,
                fog: false // Background shouldn't be affected by fog
            });

            const background = new THREE.Mesh(geometry, material);
            background.name = 'background_sphere';
            scene.add(background);

            // Adjust texture mapping
            texture.encoding = THREE.sRGBEncoding;
            texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

            resolve(background);
        });
    });
}

export function startAnimationLoop(scene, camera, renderer, controls, getTarget, params) {
    let background = scene.getObjectByName('background_sphere');

    function animate() {
        requestAnimationFrame(animate);

        // Optional: Add subtle background rotation
        if (background && params.autoRotateBackground) {
            background.rotation.y += 0.0002;
        }

        // Original object animation
        const target = getTarget();
        if (target && params.autoRotate) {
            target.rotation.y += 0.005;
        }

        controls.update();
        renderer.render(scene, camera);
    }

    animate();
}

// Alternative cubemap background loader
export function loadCubeMapBackground(scene, basePath) {
    const loader = new THREE.CubeTextureLoader();
    const texture = loader.load([
        `${basePath}px.jpg`, `${basePath}nx.jpg`,
        `${basePath}py.jpg`, `${basePath}ny.jpg`,
        `${basePath}pz.jpg`, `${basePath}nz.jpg`
    ]);

    texture.encoding = THREE.sRGBEncoding;
    scene.background = texture;
    return texture;
}