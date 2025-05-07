import * as THREE from 'three';

export function createTree(params) {
    const baseRadius = 0.08;

    function recurse(length, depth, parentRadius) {
        if (depth === 0) return;

        const radiusBottom = parentRadius ?? baseRadius * (depth / params.depth);
        const radiusTop = baseRadius * ((depth - 1) / params.depth);

        const material = new THREE.MeshStandardMaterial({
            color: params.texture ? 0xffffff : params.branchColor,
            map: params.texture || null,
            roughness: 0.6,
            metalness: 0.1,
        });

        const geometry = new THREE.CylinderGeometry(radiusTop, radiusBottom, length, 8);
        const branch = new THREE.Mesh(geometry, material);
        branch.castShadow = true;
        branch.receiveShadow = true;
        branch.position.y = length / 2;

        const group = new THREE.Group();
        group.add(branch);

        const nextLength = length * params.lengthDivisor;
        const numChildren = 2 + Math.floor(Math.random() * 2);
        const angleRange = Math.PI / params.pivotDivisor;

        for (let i = 0; i < numChildren; i++) {
            const child = recurse(nextLength, depth - 1, radiusTop);
            if (child) {
                const pivot = new THREE.Group();
                pivot.position.y = length;

                if (params.intersection) {
                    pivot.rotation.x = (Math.random() - 0.5) * angleRange;
                    pivot.rotation.y = (Math.random() - 0.5) * angleRange;
                    pivot.rotation.z = (Math.random() - 0.5) * angleRange;
                } else {
                    const angleStep = angleRange / Math.max(1, numChildren - 1);
                    const angleOffset = -angleRange / 2 + angleStep * i;
                    pivot.rotation.y = angleOffset;
                    pivot.rotation.x = (Math.random() - 0.5) * angleRange * 0.25;
                    pivot.rotation.z = (Math.random() - 0.5) * angleRange * 0.25;
                }

                pivot.add(child);
                group.add(pivot);
            }
        }

        return group;
    }

    const baseGroup = new THREE.Group();
    for (let i = 0; i < params.baseBranches; i++) {
        const base = recurse(params.initLength, params.depth, null);
        if (base) {
            const pivot = new THREE.Group();
            pivot.rotation.x = (Math.random() - 0.5) * Math.PI / 4;
            pivot.rotation.y = (Math.random() - 0.5) * Math.PI * 2;
            pivot.rotation.z = (Math.random() - 0.5) * Math.PI / 4;
            pivot.add(base);
            baseGroup.add(pivot);
        }
    }
    return baseGroup;
}

// Add to geometricShapes.js
export function createVeins(params) {
    const thickness = 0.03 * params.initLength;

    function recurse(start, dir, length, depth) {
        if (depth === 0) return;

        const end = start.clone().add(dir.clone().multiplyScalar(length));
        const vein = new THREE.Mesh(
            new THREE.TubeGeometry(new THREE.LineCurve3(start, end), 2, thickness, 8, false),
            new THREE.MeshStandardMaterial({
                color: params.texture ? 0xffffff : params.branchColor,
                map: params.texture,
                roughness: 0.3,
                metalness: 0.1
            })
        );
        const group = new THREE.Group().add(vein);

        if (depth > 1) {
            const numChildren = 2 + Math.floor(Math.random() * params.baseBranches);
            const nextLength = length * params.lengthDivisor;

            for (let i = 0; i < numChildren; i++) {
                // Create a random 3D direction for branching
                const randomDir = new THREE.Vector3(
                    Math.random() * 2 - 1,  // -1 to 1 (left/right)
                    Math.random() * 2 - 1,  // -1 to 1 (up/down)
                    Math.random() * 2 - 1   // -1 to 1 (front/back)
                ).normalize();

                // Blend with parent direction for natural growth
                const newDir = dir.clone()
                    .lerp(randomDir, 0.5)  // 50% parent direction, 50% randomness
                    .normalize();

                group.add(recurse(
                    end.clone(),
                    newDir,
                    nextLength,
                    depth - 1
                ));
            }
        }
        return group;
    }

    // Randomize initial growth direction (not just upwards)
    const startDir = new THREE.Vector3(
        Math.random() * 2 - 1,  // -1 to 1 (x)
        Math.random() * 2 - 1,  // -1 to 1 (y)
        Math.random() * 2 - 1   // -1 to 1 (z)
    ).normalize();

    return recurse(
        new THREE.Vector3(0, 0, 0),
        startDir,
        params.initLength,
        params.depth
    );
}

export function createCrystals(params) {
    const baseSize = 0.1 * params.initLength;

    function recurse(position, size, depth, parentQuaternion = null) {
        if (depth === 0) return;

        // Create crystal
        const geometry = new THREE.OctahedronGeometry(size);
        const material = new THREE.MeshPhysicalMaterial({
            color: params.texture ? 0xffffff : params.branchColor,
            map: params.texture || null,
            transmission: 0.7,
            roughness: 0.1,
            thickness: size * 2,
        });

        const crystal = new THREE.Mesh(geometry, material);
        crystal.position.copy(position);

        // Random rotation (but avoid pointing downward)
        if (!parentQuaternion) {
            crystal.rotation.set(
                Math.random() * Math.PI * 0.8,  // Limit downward tilt (X-axis)
                Math.random() * Math.PI * 2,    // Full Y-axis rotation
                Math.random() * Math.PI * 0.8   // Limit downward tilt (Z-axis)
            );
        } else {
            crystal.quaternion.copy(parentQuaternion);
        }

        const group = new THREE.Group();
        group.add(crystal);

        if (depth > 1) {
            const numChildren = 2 + Math.floor(Math.random() * params.baseBranches);
            const nextSize = size * params.lengthDivisor;
            const spreadDistance = size * 3; // Wider spacing

            for (let i = 0; i < numChildren; i++) {
                // Random direction (but biased away from downward growth)
                let direction = new THREE.Vector3(
                    Math.random() * 2 - 1,  // -1 to 1 (X)
                    Math.random() * 0.5,     // 0 to 0.5 (Y: mostly upward)
                    Math.random() * 2 - 1    // -1 to 1 (Z)
                ).normalize();

                // Apply parent rotation if exists
                if (parentQuaternion) {
                    direction.applyQuaternion(parentQuaternion);
                }

                // Push direction further upward (reduce downward bias)
                direction.y = Math.max(0.1, direction.y); // Ensure slight upward trend

                const offset = direction.multiplyScalar(spreadDistance);
                const childPos = position.clone().add(offset);

                group.add(recurse(
                    childPos,
                    nextSize,
                    depth - 1,
                    crystal.quaternion
                ));
            }
        }

        return group;
    }

    return recurse(new THREE.Vector3(0, 0, 0), baseSize, params.depth);
}
export function createCoral(params) {
    const baseRadius = 0.05;

    function recurse(position, direction, length, depth, parentRadius = 0, childIndex = 0, numChildren = 1) {
        if (depth === 0) return;

        const group = new THREE.Group();

        // Calculate dimensions based on depth
        const depthRatio = depth / params.depth;
        const tubeRadius = baseRadius * (0.5 + 1.2 * Math.pow(depthRatio, 1.5));

        // Start slightly inside the parent branch for better connection
        const start = position.clone();
        const offset = direction.clone().multiplyScalar(parentRadius * 0.001);
        start.add(offset);

        const end = start.clone().add(direction.clone().multiplyScalar(length));

        // Create control points for a smoother curve
        const mid1 = start.clone().add(direction.clone().multiplyScalar(length * 0.3));
        const mid2 = start.clone().add(direction.clone().multiplyScalar(length * 0.7));

        // Add some natural randomness to the curve
        const curveRandomness = length * 0.4;
        mid1.x += (Math.random() - 0.5) * curveRandomness;
        mid1.y += (Math.random() - 0.5) * curveRandomness * 0.7;
        mid1.z += (Math.random() - 0.5) * curveRandomness;

        mid2.x += (Math.random() - 0.5) * curveRandomness * 0.7;
        mid2.y += (Math.random() - 0.5) * curveRandomness;
        mid2.z += (Math.random() - 0.5) * curveRandomness * 0.7;

        const curve = new THREE.CatmullRomCurve3([start, mid1, mid2, end]);

        const material = new THREE.MeshStandardMaterial({
            color: params.texture ? 0xffffff : params.branchColor,
            map: params.texture || null,
            roughness: 0.6,
            metalness: 0.1,
        });

        // Create tapered tube for smoother transitions
        const geometry = new THREE.TubeGeometry(curve, 32, tubeRadius, 16, false);
        const tube = new THREE.Mesh(geometry, material);
        tube.castShadow = true;
        tube.receiveShadow = true;
        group.add(tube);

        // Add a rounded cap at the end of terminal branches
        if (depth === 1) {
            const dome = new THREE.Mesh(
                new THREE.SphereGeometry(tubeRadius, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
                material
            );
            dome.position.copy(end);
            const domeDirection = end.clone().sub(mid2).normalize();
            dome.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), domeDirection);
            dome.castShadow = true;
            dome.receiveShadow = true;
            group.add(dome);
        }

        // Create child branches
        const nextLength = length * params.lengthDivisor;
        const numChildrenNext = 2 + Math.floor(Math.random() * 2);
        const angleRange = Math.PI / params.pivotDivisor;

        for (let i = 0; i < numChildrenNext; i++) {
            let newDir = direction.clone().normalize();

            // Calculate spread angles
            const angleStep = angleRange / Math.max(1, numChildrenNext - 1);
            const angleOffset = -angleRange / 2 + angleStep * i;

            // Apply primary rotation
            const axis = new THREE.Vector3(
                Math.random() - 0.5,
                Math.random() - 0.5,
                Math.random() - 0.5
            ).normalize();
            newDir.applyAxisAngle(axis, angleOffset);

            // Add some secondary randomness
            newDir.x += (Math.random() - 0.5) * 0.2;
            newDir.y += (Math.random() - 0.5) * 0.2;
            newDir.z += (Math.random() - 0.5) * 0.2;
            newDir.normalize();

            const child = recurse(
                end.clone(),
                newDir,
                nextLength,
                depth - 1,
                tubeRadius,
                i,
                numChildrenNext
            );

            if (child) {
                group.add(child);
            }
        }

        return group;
    }

    const baseGroup = new THREE.Group();
    for (let i = 0; i < params.baseBranches; i++) {
        const startPos = new THREE.Vector3(0, 0, 0);
        let startDir = new THREE.Vector3(0, 1, 0);

        // Randomize initial direction
        startDir.applyAxisAngle(new THREE.Vector3(1, 0, 0), (Math.random() - 0.5) * Math.PI / 3);
        startDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), Math.random() * Math.PI * 2);
        startDir.applyAxisAngle(new THREE.Vector3(0, 0, 1), (Math.random() - 0.5) * Math.PI / 4);

        const branch = recurse(
            startPos,
            startDir,
            params.initLength,
            params.depth
        );

        if (branch) baseGroup.add(branch);
    }

    return baseGroup;
}

