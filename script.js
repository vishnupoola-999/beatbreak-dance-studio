// Ensure Three.js is loaded
if (typeof THREE !== 'undefined') {
    init3DScene();
} else {
    console.error("Three.js not loaded! Make sure the CDN link is correct.");
}

function init3DScene() {
    const container = document.getElementById('canvas-container');
    if (!container) return;
    
    // Scene setup
    const scene = new THREE.Scene();
    
    // Camera setup
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 6;
    camera.position.x = 2; // Offset focus to the right slightly so left content reads clearly

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimize performance
    container.appendChild(renderer.domElement);

    // Create a group for animated center objects
    const group = new THREE.Group();
    scene.add(group);

    // Dynamic 3D Geometry: Audio visualizing-like abstract wireframes
    const torusGeometry = new THREE.TorusGeometry(3.5, 0.15, 16, 100);
    
    // Mesh 1: Neon Pink
    const material1 = new THREE.MeshBasicMaterial({ 
        color: 0xff0055, 
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    });
    const torus1 = new THREE.Mesh(torusGeometry, material1);
    group.add(torus1);

    // Mesh 2: Deep Purple
    const material2 = new THREE.MeshBasicMaterial({ 
        color: 0x7000ff, 
        wireframe: true,
        transparent: true,
        opacity: 0.35,
        side: THREE.DoubleSide
    });
    const torus2 = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.15, 16, 100), material2);
    torus2.rotation.x = Math.PI / 2;
    group.add(torus2);

    // Floating particles for rhythm atmosphere
    const particleCount = 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0xff0055);
    const color2 = new THREE.Color(0x7000ff);

    for(let i = 0; i < particleCount; i++) {
        // spread particles wider
        positions[i * 3] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 15 - 5; // keep some depth

        // mix colors roughly half and half
        const mixedColor = Math.random() > 0.5 ? color1 : color2;
        colors[i*3] = mixedColor.r;
        colors[i*3+1] = mixedColor.g;
        colors[i*3+2] = mixedColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true
    });
    
    const particles = new THREE.Points(geometry, particleMaterial);
    scene.add(particles);

    // Mouse Interaction for parallax effect
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    
    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX);
        mouseY = (event.clientY - windowHalfY);
    });

    // Animation Loop
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Parallax easing
        targetX = mouseX * 0.001;
        targetY = mouseY * 0.001;

        // Rotate toruses to simulate dynamic rhythm
        torus1.rotation.y += 0.004;
        torus1.rotation.x += 0.002;
        torus1.rotation.z += 0.001;
        
        torus2.rotation.y -= 0.003;
        torus2.rotation.z += 0.005;
        torus2.rotation.x -= 0.001;

        // Pulse effect simulating beating bass
        const bassPulse = 1 + Math.sin(time * 3) * 0.04;
        group.scale.set(bassPulse, bassPulse, bassPulse);

        // Slowly rotate particles
        particles.rotation.y = time * 0.03;
        particles.rotation.x = time * 0.01;

        // Camera parallax based on mouse
        camera.position.x += (targetX - camera.position.x) * 0.02;
        camera.position.y += (-targetY - camera.position.y) * 0.02;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    }

    animate();

    // Window Resize Handling
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
