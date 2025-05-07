import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import {createTree, createCoral, createCrystals, createVeins} from './geometricShapes.js';
import { setupConsole } from './console.js';
import { setupRenderer, startAnimationLoop, createBackground } from './render.js';
import { loadStylizedTexture } from './textures.js';
import { createTextureUploadPanel } from './uploadTexture.js';

export const params = {
    pivotDivisor: 2,
    initLength: 3,
    depth: 5,
    lengthDivisor: 0.7,
    branchColor: '#8b5e3c',
    autoRotate: true,
    toggleUI: true,
    fractalType: 'tree',
    baseBranches: 3,
    intersection: true,
    useTexture: false,
};

const { scene, camera, renderer, controls } = setupRenderer(document.body);

// Add background image (replace with your image path)
createBackground(scene, '/textures/background.jpg');

let fractalGroup;
let regenTimeout;

function generateWithTexture(callback) {
    loadStylizedTexture(
        (texture) => {
            params.texture = params.useTexture ? texture : null;
            callback();
        },
        (err) => {
            console.warn('Texture load failed, proceeding without texture:', err);
            params.texture = null;
            callback();
        }
    );
}

// In main.js, update the generateFractal() function:
export function generateFractal() {
    clearTimeout(regenTimeout);
    regenTimeout = setTimeout(() => {
        if (fractalGroup) {
            scene.remove(fractalGroup);
            fractalGroup.traverse(child => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });
        }

        generateWithTexture(() => {
            const args = {
                ...params,
                texture: params.texture
            };

            fractalGroup =
                params.fractalType === 'tree' ? createTree(args) :
                    params.fractalType === 'coral' ? createCoral(args) :
                        params.fractalType === 'veins' ? createVeins(args) :
                            createCrystals(args);



            scene.add(fractalGroup);
            if (renderer) renderer.render(scene, camera);
        });
    }, 50);
}

function onTextureUpdated() {
    generateFractal();
}

function init() {
    setupConsole(params, generateFractal);
    createTextureUploadPanel(params, onTextureUpdated);
    generateFractal();
    startAnimationLoop(
        scene,
        camera,
        renderer,
        controls,
        () => fractalGroup,
        params
    );
}

init();