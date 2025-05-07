import * as THREE from 'three';

// Create a texture loader
const textureLoader = new THREE.TextureLoader();

// Function to load the stylized texture
export const loadStylizedTexture = (onLoad, onError) => {
    // Add timestamp to URL to prevent caching
    const textureUrl = `http://localhost:5000/textures/stylized.jpg?t=${Date.now()}`;

    textureLoader.load(
        textureUrl,
        (texture) => {
            texture.needsUpdate = true;
            if (onLoad) onLoad(texture);
        },
        undefined,
        (err) => {
            console.error('Error loading texture:', err);
            if (onError) onError(err);
        }
    );
};

// Default exported texture (can be null initially)
export let stylizedTexture = null;

// Load the texture immediately when this module is imported
loadStylizedTexture(
    (texture) => {
        stylizedTexture = texture;
        console.log('Stylized texture loaded successfully');
    },
    (err) => {
        console.warn('Initial stylized texture load failed - will retry when generated');
    }
);