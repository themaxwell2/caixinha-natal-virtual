function box(THREE, parent, size, material, position, rotation = [0, 0, 0]) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
    mesh.position.set(...position);
    mesh.rotation.set(...rotation);
    parent.add(mesh);
    return mesh;
}

function addFir(THREE, parent, x, z, scale, green, snow) {
    const tree = new THREE.Group();
    tree.position.set(x, 0.18, z);
    tree.scale.setScalar(scale);
    parent.add(tree);

    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.17, 0.5, 7),
        new THREE.MeshStandardMaterial({ color: 0x765137, roughness: 0.92 }),
    );
    trunk.position.y = 0.25;
    tree.add(trunk);

    [
        { radius: 0.82, height: 1.35, y: 0.82 },
        { radius: 0.64, height: 1.2, y: 1.45 },
        { radius: 0.44, height: 1.05, y: 2.03 },
    ].forEach(({ radius, height, y }, index) => {
        const layer = new THREE.Mesh(
            new THREE.ConeGeometry(radius, height, 8, 1),
            new THREE.MeshStandardMaterial({ color: green, roughness: 0.9, flatShading: true }),
        );
        layer.position.y = y;
        tree.add(layer);

        const snowCap = new THREE.Mesh(
            new THREE.ConeGeometry(radius * 0.84, height * 0.72, 8, 1),
            new THREE.MeshStandardMaterial({ color: snow, roughness: 0.98, flatShading: true }),
        );
        snowCap.position.y = y + 0.17;
        snowCap.scale.set(1, 0.22, 1);
        tree.add(snowCap);
        if (index === 2) {
            const star = new THREE.Mesh(
                new THREE.OctahedronGeometry(0.18, 0),
                new THREE.MeshStandardMaterial({
                    color: 0xf3ce8b,
                    emissive: 0x80501c,
                    emissiveIntensity: 0.6,
                    metalness: 0.4,
                    roughness: 0.3,
                }),
            );
            star.position.y = y + height * 0.58;
            tree.add(star);
        }
    });

    const baubleGeometry = new THREE.SphereGeometry(0.075, 9, 7);
    const baubleMaterials = [
        new THREE.MeshStandardMaterial({ color: 0xd37858, roughness: 0.28, metalness: 0.18 }),
        new THREE.MeshStandardMaterial({ color: 0xe6c185, roughness: 0.25, metalness: 0.48 }),
    ];
    [
        [-0.32, 0.84, 0.48], [0.31, 1.04, 0.42], [0, 1.43, 0.61],
        [-0.25, 1.75, 0.34], [0.23, 1.9, 0.28], [0, 2.24, 0.39],
    ].forEach((point, index) => {
        const bauble = new THREE.Mesh(baubleGeometry, baubleMaterials[index % baubleMaterials.length]);
        bauble.position.set(...point);
        tree.add(bauble);
    });
}

function addCabin(THREE, parent, options) {
    const { x, z, width, height, depth, wall, roof, snow } = options;
    const cabin = new THREE.Group();
    cabin.position.set(x, 0.25, z);
    parent.add(cabin);

    const wallMaterial = new THREE.MeshStandardMaterial({ color: wall, roughness: 0.88 });
    const roofMaterial = new THREE.MeshStandardMaterial({ color: roof, roughness: 0.82, flatShading: true });
    const snowMaterial = new THREE.MeshStandardMaterial({ color: snow, roughness: 0.98 });
    const trimMaterial = new THREE.MeshStandardMaterial({ color: 0xe6d1b4, roughness: 0.8 });
    const woodMaterial = new THREE.MeshStandardMaterial({ color: 0x644338, roughness: 0.94 });
    const glassMaterial = new THREE.MeshStandardMaterial({
        color: 0xf3bf76,
        emissive: 0xb95c2b,
        emissiveIntensity: 0.7,
        roughness: 0.32,
    });

    box(THREE, cabin, [width, height, depth], wallMaterial, [0, height / 2, 0]);

    const roofAngle = 0.62;
    const panelLength = width * 0.67;
    [-1, 1].forEach((side) => {
        const angle = side < 0 ? roofAngle : -roofAngle;
        const roofX = side * width * 0.235;
        const roofY = height + 0.27;
        box(THREE, cabin, [panelLength, 0.2, depth + 0.32], roofMaterial, [roofX, roofY, 0], [0, 0, angle]);
        box(THREE, cabin, [panelLength * 0.98, 0.15, depth + 0.38], snowMaterial,
            [roofX, roofY + 0.115, 0], [0, 0, angle]);
    });

    const gable = new THREE.Shape();
    gable.moveTo(-width * 0.48, 0);
    gable.lineTo(width * 0.48, 0);
    gable.lineTo(0, 0.93);
    gable.closePath();
    const frontGable = new THREE.Mesh(
        new THREE.ShapeGeometry(gable),
        new THREE.MeshStandardMaterial({ color: wall, roughness: 0.9, side: THREE.DoubleSide }),
    );
    frontGable.position.set(0, height - 0.01, depth / 2 + 0.012);
    cabin.add(frontGable);

    const doorWidth = width * 0.19;
    const doorHeight = height * 0.68;
    box(THREE, cabin, [doorWidth, doorHeight, 0.08], woodMaterial,
        [0, doorHeight / 2, depth / 2 + 0.055]);
    box(THREE, cabin, [doorWidth * 0.72, doorHeight * 0.78, 0.035], trimMaterial,
        [0, doorHeight * 0.53, depth / 2 + 0.105]);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xe9bc79, metalness: 0.65, roughness: 0.3 }));
    knob.position.set(doorWidth * 0.25, doorHeight * 0.42, depth / 2 + 0.135);
    cabin.add(knob);

    [-1, 1].forEach((side) => {
        const windowX = side * width * 0.31;
        const windowY = height * 0.57;
        const windowW = width * 0.18;
        const windowH = height * 0.25;
        box(THREE, cabin, [windowW + 0.12, windowH + 0.12, 0.09], trimMaterial,
            [windowX, windowY, depth / 2 + 0.07]);
        box(THREE, cabin, [windowW, windowH, 0.04], glassMaterial,
            [windowX, windowY, depth / 2 + 0.125]);
        box(THREE, cabin, [0.045, windowH + 0.04, 0.035], woodMaterial,
            [windowX, windowY, depth / 2 + 0.15]);
        box(THREE, cabin, [windowW + 0.04, 0.045, 0.035], woodMaterial,
            [windowX, windowY, depth / 2 + 0.15]);
    });

    box(THREE, cabin, [width + 0.42, 0.16, depth + 0.42], snowMaterial,
        [0, height + 0.03, 0]);
}

function createParticleTexture(THREE, color) {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const context = canvas.getContext("2d");
    const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
    glow.addColorStop(0, color);
    glow.addColorStop(0.24, color.replace(", 1)", ", 0.74)"));
    glow.addColorStop(0.62, color.replace(", 1)", ", 0.2)"));
    glow.addColorStop(1, color.replace(", 1)", ", 0)"));
    context.fillStyle = glow;
    context.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(canvas);
}

function addAtmosphere(THREE, parent) {
    const snowTexture = createParticleTexture(THREE, "rgba(255, 246, 229, 1)");
    const goldTexture = createParticleTexture(THREE, "rgba(255, 199, 112, 1)");
    const snowParticles = Array.from({ length: 68 }, () => ({
        x: (Math.random() - 0.5) * 11.5,
        y: 0.35 + Math.random() * 3.8,
        z: 0.25 + Math.random() * 2.5,
        speed: 0.2 + Math.random() * 0.33,
        phase: Math.random() * Math.PI * 2,
    }));
    const goldParticles = Array.from({ length: 24 }, () => ({
        x: (Math.random() - 0.5) * 10.2,
        y: 0.45 + Math.random() * 2.7,
        z: 1.2 + Math.random() * 1.4,
        speed: 0.11 + Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
    }));

    function makePoints(particles, texture, color, size, opacity, blending) {
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particles.length * 3);
        particles.forEach((particle, index) => {
            positions[index * 3] = particle.x;
            positions[index * 3 + 1] = particle.y;
            positions[index * 3 + 2] = particle.z;
        });
        geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

        const material = new THREE.PointsMaterial({
            color,
            map: texture,
            size,
            transparent: true,
            opacity,
            blending,
            depthWrite: false,
            sizeAttenuation: true,
        });
        const points = new THREE.Points(geometry, material);
        points.frustumCulled = false;
        parent.add(points);
        return { particles, geometry };
    }

    return {
        snow: makePoints(
            snowParticles,
            snowTexture,
            0xfff4df,
            0.18,
            0.78,
            THREE.NormalBlending,
        ),
        gold: makePoints(
            goldParticles,
            goldTexture,
            0xffc778,
            0.26,
            0.72,
            THREE.AdditiveBlending,
        ),
    };
}

export function createChristmasScene(THREE, container) {
    let renderer;
    let resizeObserver;
    let resizeHandler;
    let usesWindowResize = false;
    let animationFrame = 0;
    let rendered = false;

    try {
        const scene = new THREE.Scene();
        const camera = new THREE.OrthographicCamera(-6, 6, 3, -3, 0.1, 100);
        renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.domElement.className = "cena-natalina__canvas";
        renderer.domElement.setAttribute("aria-hidden", "true");

        scene.add(new THREE.HemisphereLight(0xe4e8dd, 0x1a2c25, 2.1));
        const warmLight = new THREE.DirectionalLight(0xffd5a1, 2.4);
        warmLight.position.set(-3.5, 7, 6);
        scene.add(warmLight);
        const fillLight = new THREE.PointLight(0x8bb39a, 7, 16, 2);
        fillLight.position.set(2, 3.5, 4);
        scene.add(fillLight);

        const village = new THREE.Group();
        scene.add(village);

        const platformSide = new THREE.MeshStandardMaterial({ color: 0xe3d3bd, roughness: 0.96 });
        const platformTop = new THREE.MeshStandardMaterial({ color: 0xf0e6d7, roughness: 1 });
        box(THREE, village, [12.4, 0.42, 3.15], platformSide, [0, 0.02, 0]);
        box(THREE, village, [12.5, 0.13, 3.2], platformTop, [0, 0.25, 0]);

        const snowGround = new THREE.Mesh(
            new THREE.PlaneGeometry(20, 20),
            new THREE.MeshBasicMaterial({ color: 0x18312a, transparent: true, opacity: 0.55 }),
        );
        snowGround.rotation.x = -Math.PI / 2;
        snowGround.position.y = -0.22;
        village.add(snowGround);

        const snow = 0xf1e6d4;
        addCabin(THREE, village, {
            x: -3.7, z: -0.02, width: 2.45, height: 1.65, depth: 1.65,
            wall: 0x745044, roof: 0x594037, snow,
        });
        addCabin(THREE, village, {
            x: -0.02, z: -0.12, width: 2.75, height: 1.93, depth: 1.8,
            wall: 0x8c5143, roof: 0xb4654d, snow,
        });
        addCabin(THREE, village, {
            x: 3.72, z: 0, width: 2.35, height: 1.58, depth: 1.62,
            wall: 0x526048, roof: 0x873f37, snow,
        });

        addFir(THREE, village, -5.45, -0.08, 1.05, 0x254d3a, snow);
        addFir(THREE, village, -2.02, -0.34, 0.74, 0x315c43, snow);
        addFir(THREE, village, 1.88, -0.38, 0.73, 0x315c43, snow);
        addFir(THREE, village, 5.32, -0.1, 1.02, 0x254d3a, snow);

        const starMaterial = new THREE.MeshBasicMaterial({ color: 0xecc88f });
        const starGeometry = new THREE.SphereGeometry(0.035, 7, 6);
        [
            [-5.6, 3.45, 0.2], [-4.7, 2.9, 0.25], [-2.75, 3.35, 0.15],
            [-1.35, 3.58, 0.3], [0.82, 3.36, 0.2], [2.5, 3.55, 0.28],
            [4.45, 3.2, 0.18], [5.65, 3.56, 0.23], [-0.2, 2.9, 0.28],
        ].forEach((point, index) => {
            const star = new THREE.Mesh(starGeometry, starMaterial);
            star.position.set(...point);
            star.scale.setScalar(index % 3 === 0 ? 1.35 : 1);
            village.add(star);
        });

        const atmosphere = addAtmosphere(THREE, village);

        camera.position.set(0, 5.7, 12);
        camera.lookAt(0, 1.55, 0);
        container.appendChild(renderer.domElement);

        resizeHandler = () => {
            const width = container.clientWidth;
            const height = container.clientHeight;
            if (width <= 0 || height <= 0) return;

            const aspect = width / height;
            const viewHeight = 5.2;
            const viewWidth = viewHeight * aspect;
            camera.left = -viewWidth / 2;
            camera.right = viewWidth / 2;
            camera.top = viewHeight / 2;
            camera.bottom = -viewHeight / 2;
            camera.updateProjectionMatrix();
            village.scale.x = Math.min(1, aspect / 2.25);
            renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 600 ? 1.25 : 1.5));
            renderer.setSize(width, height, false);
            renderer.render(scene, camera);
            rendered = true;
        };

        resizeHandler();
        if (!rendered) throw new Error("A área da vila ainda não possui dimensões para renderização.");

        if (typeof window.ResizeObserver === "function") {
            resizeObserver = new window.ResizeObserver(resizeHandler);
            resizeObserver.observe(container);
        } else {
            window.addEventListener("resize", resizeHandler, { passive: true });
            usesWindowResize = true;
        }

        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            let previousTime = 0;
            const animate = (time) => {
                animationFrame = window.requestAnimationFrame(animate);
                if (document.hidden) {
                    previousTime = time;
                    return;
                }

                const delta = previousTime === 0 ? 0 : Math.min((time - previousTime) / 1000, 0.04);
                previousTime = time;
                const elapsed = time / 1000;

                [atmosphere.snow, atmosphere.gold].forEach(({ particles, geometry }) => {
                    const positions = geometry.attributes.position.array;
                    particles.forEach((particle, index) => {
                        if (particles === atmosphere.snow.particles) {
                            particle.y -= particle.speed * delta;
                            particle.x += Math.sin(elapsed * 0.8 + particle.phase) * delta * 0.16;
                            if (particle.y < 0.32) {
                                particle.y = 4.25 + Math.random() * 0.45;
                                particle.x = (Math.random() - 0.5) * 11.5;
                            }
                        } else {
                            particle.y += particle.speed * delta;
                            particle.x += Math.sin(elapsed * 0.65 + particle.phase) * delta * 0.12;
                            if (particle.y > 3.45) {
                                particle.y = 0.38 + Math.random() * 0.65;
                                particle.x = (Math.random() - 0.5) * 10.2;
                            }
                        }

                        positions[index * 3] = particle.x;
                        positions[index * 3 + 1] = particle.y;
                        positions[index * 3 + 2] = particle.z;
                    });
                    geometry.attributes.position.needsUpdate = true;
                });
                renderer.render(scene, camera);
            };
            animationFrame = window.requestAnimationFrame(animate);
        }
    } catch (error) {
        if (animationFrame) window.cancelAnimationFrame(animationFrame);
        resizeObserver?.disconnect();
        if (usesWindowResize) window.removeEventListener("resize", resizeHandler);
        if (renderer) {
            renderer.domElement.remove();
            renderer.dispose();
        }
        throw error;
    }
}
