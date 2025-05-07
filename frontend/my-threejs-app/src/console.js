import GUI from 'lil-gui';
import { morphTo } from './morphManager.js';
import { params } from './main.js';

export function setupConsole(params, generateFractal) {
    const gui = new GUI({ width: 320 });

    gui.add(params, 'pivotDivisor', 0.1, 5).step(0.1).name('Pivot Rotation').onChange(generateFractal);
    gui.add(params, 'initLength', 0.1, 10).step(0.1).name('Initial Length').onChange(generateFractal);
    gui.add(params, 'depth', 1, 10).step(1).name('Recursion Depth').onChange(generateFractal);
    gui.add(params, 'lengthDivisor', 0.1, 1).step(0.05).name('Length Shrink').onChange(generateFractal);
    gui.add(params, 'baseBranches', 1, 10).step(1).name('Base Branches').onChange(generateFractal);
    gui.addColor(params, 'branchColor').name('Branch Color').onChange(generateFractal);
    gui.add(params, 'autoRotate').name('Auto Rotate');
    gui.add(params, 'intersection').name('Allow Intersection').onChange(generateFractal);
    gui.add(params, 'useTexture').name('Use Stylized Texture').onChange(generateFractal);
    gui.add(params, 'fractalType', ['tree', 'coral','veins', 'crystals']).name('Fractal Type').onChange(generateFractal);
    gui.add(params, 'toggleUI').name('Toggle GUI').onChange(val => {
        gui.domElement.style.display = val ? '' : 'none';
    });

    gui.add({ morph: () => morphTo('growth', params, generateFractal) }, 'morph').name('🌱 Morph Growth');

    return gui;
}
