// Constantes y variables para el DOM (SIN CAMBIOS)
const figureSelect = document.getElementById('figure-select');
const parametersContainer = document.getElementById('parameters-container');
const calculateButton = document.getElementById('calculate-button');
const volumeOutput = document.getElementById('volume-output');
const sceneContainer = document.getElementById('scene-container');

// Variables para Three.js
let scene, camera, renderer, currentMesh;

// --- 1. Definiciones de Figuras y Fórmulas (SIN CAMBIOS) ---
const figures = {
  // ... Las definiciones de cubo, esfera, cilindro, cono y piramide se mantienen ...
  cubo: {
    parameters: [
      { id: 'lado', label: 'Lado (l)', unit: 'u' }
    ],
    calculateVolume: (params) => {
      const l = parseFloat(params.lado);
      return l * l * l;
    },
    createGeometry: (params) => {
      const l = parseFloat(params.lado);
      return new THREE.BoxGeometry(l, l, l);
    }
  },
  esfera: {
    parameters: [
      { id: 'radio', label: 'Radio (r)', unit: 'u' }
    ],
    calculateVolume: (params) => {
      const r = parseFloat(params.radio);
      return (4 / 3) * Math.PI * r * r * r;
    },
    createGeometry: (params) => {
      const r = parseFloat(params.radio);
      return new THREE.SphereGeometry(r, 32, 32);
    }
  },
  cilindro: {
    parameters: [
      { id: 'radio', label: 'Radio (r)', unit: 'u' },
      { id: 'altura', label: 'Altura (h)', unit: 'u' }
    ],
    calculateVolume: (params) => {
      const r = parseFloat(params.radio);
      const h = parseFloat(params.altura);
      return Math.PI * r * r * h;
    },
    createGeometry: (params) => {
      const r = parseFloat(params.radio);
      const h = parseFloat(params.altura);
      return new THREE.CylinderGeometry(r, r, h, 32);
    }
  },
  cono: {
    parameters: [
      { id: 'radio', label: 'Radio (r)', unit: 'u' },
      { id: 'altura', label: 'Altura (h)', unit: 'u' }
    ],
    calculateVolume: (params) => {
      const r = parseFloat(params.radio);
      const h = parseFloat(params.altura);
      return (1 / 3) * Math.PI * r * r * h;
    },
    createGeometry: (params) => {
      const r = parseFloat(params.radio);
      const h = parseFloat(params.altura);
      return new THREE.ConeGeometry(r, h, 32);
    }
  },
  piramide: {
    parameters: [
      { id: 'ladoBase', label: 'Lado de la Base (l)', unit: 'u' },
      { id: 'altura', label: 'Altura (h)', unit: 'u' }
    ],
    calculateVolume: (params) => {
      const l = parseFloat(params.ladoBase);
      const h = parseFloat(params.altura);
      return (1 / 3) * l * l * h;
    },
    createGeometry: (params) => {
      const l = parseFloat(params.ladoBase);
      const h = parseFloat(params.altura);
      return new THREE.ConeGeometry(l / 2, h, 4);
    }
  }
};


// --- 2. Lógica de la Interfaz ---
function generateInputs() {
  const selectedFigure = figureSelect.value;
  parametersContainer.innerHTML = '';
  calculateButton.disabled = true;
  volumeOutput.textContent = '--';

  if (!selectedFigure) return;

  const figureData = figures[selectedFigure];

  figureData.parameters.forEach(param => {
    const div = document.createElement('div');
    div.innerHTML = `
            <label for="${param.id}">${param.label}</label>
            <input type="number" id="${param.id}" min="0.1" step="0.1" placeholder="Ingrese ${param.label.toLowerCase()} (${param.unit})" required>
        `;
    parametersContainer.appendChild(div);
  });

  const inputs = parametersContainer.querySelectorAll('input');
  inputs.forEach(input => {
    input.addEventListener('input', validateInputs);
  });

  validateInputs();
}

function validateInputs() {
  const inputs = parametersContainer.querySelectorAll('input');
  let allValid = true;

  inputs.forEach(input => {
    const value = parseFloat(input.value);
    if (isNaN(value) || value <= 0) {
      allValid = false;
    }
  });

  calculateButton.disabled = !allValid;
}

figureSelect.addEventListener('change', generateInputs);

calculateButton.addEventListener('click', () => {
  const selectedFigure = figureSelect.value;
  const figureData = figures[selectedFigure];
  const params = {};

  figureData.parameters.forEach(param => {
    params[param.id] = document.getElementById(param.id).value;
  });

  if (!calculateButton.disabled) {
    const volume = figureData.calculateVolume(params);
    volumeOutput.textContent = `${volume.toFixed(2)} u³`;

    create3DVisualization(figureData.createGeometry(params));
  }
});


// --- 3. Lógica Three.js---

function initScene() {
  sceneContainer.innerHTML = '';

  scene = new THREE.Scene();

  const aspect = sceneContainer.clientWidth / sceneContainer.clientHeight;
  camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
  camera.position.z = 5;

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(sceneContainer.clientWidth, sceneContainer.clientHeight);
  sceneContainer.appendChild(renderer.domElement);

  // 1. Fondo Azul Oscuro
  scene.background = new THREE.Color(0x002D5D);

  // Agregar Luz
  const ambientLight = new THREE.AmbientLight(0x404040, 3);
  scene.add(ambientLight);
  const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
  directionalLight.position.set(5, 5, 5).normalize();
  scene.add(directionalLight);

  window.addEventListener('resize', onWindowResize, false);
}

function onWindowResize() {
  if (renderer) {
    const width = sceneContainer.clientWidth;
    const height = sceneContainer.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
  }
}

function create3DVisualization(geometry) {
  if (!scene) {
    initScene();
  }

  if (currentMesh) {
    scene.remove(currentMesh);
    currentMesh.geometry.dispose();
    currentMesh.material.dispose();
  }

  // ************ MODIFICACIÓN: COLOR DE LA FIGURA ************
  const material = new THREE.MeshPhongMaterial({
    color: 0xFD8E650,
    specular: 0xcccccc,
    shininess: 50,
    transparent: true,
    opacity: 0.9
  });
  // **********************************************************

  currentMesh = new THREE.Mesh(geometry, material);
  scene.add(currentMesh);

  geometry.computeBoundingBox();
  const box = geometry.boundingBox;
  const center = new THREE.Vector3();
  box.getCenter(center);
  currentMesh.position.sub(center);

  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(size.x, size.y, size.z);
  camera.position.z = maxDim * 1.5;

  animate();
}

/**
 * Bucle de animación. Rotación automática lenta.
 */
function animate() {
  requestAnimationFrame(animate);

  if (currentMesh) {
    // Rotación LENTA
    const rotationSpeed = 0.002;
    currentMesh.rotation.x += rotationSpeed;
    currentMesh.rotation.y += rotationSpeed;
  }

  if (renderer) {
    renderer.render(scene, camera);
  }
}

// Inicializar la interfaz al cargar la página
window.onload = () => {
  generateInputs();
  onWindowResize();
};
