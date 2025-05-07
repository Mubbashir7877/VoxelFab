import { gsap } from 'gsap';

const presets = {
    growth: {
        duration: 3,
        pivotDivisor: 1,
        depth: 7,
        lengthDivisor: 0.5,
        baseBranches: 6,
        ease: 'power2.inOut',
    },
    reset: {
        duration: 2,
        pivotDivisor: 2,
        depth: 5,
        lengthDivisor: 0.7,
        baseBranches: 3,
        ease: 'power1.inOut',
    },
};

export function morphTo(presetName, params, onUpdateCallback) {
    const preset = presets[presetName];
    if (!preset) return;

    const animParams = { ...preset, onUpdate: onUpdateCallback };
    gsap.to(params, animParams);
}
