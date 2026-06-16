// Intro Modal Elements
const introModal = document.getElementById('intro-modal');
const startAppBtn = document.getElementById('start-app-btn');

// App Elements
const fileInput = document.getElementById('file-input');
const fileLabel = document.getElementById('file-label');
const smashBtn = document.getElementById('smash-btn');
const downloadBtn = document.getElementById('download-btn');
const resetBtn = document.getElementById('reset-btn'); // NEW: Try Again Button
const piston = document.getElementById('piston');
const pdfIcon = document.getElementById('pdf-icon');
const flash = document.getElementById('flash');

const metaName = document.getElementById('meta-name');
const metaSize = document.getElementById('meta-size');
const pressureTxt = document.getElementById('pressure-txt');
const sizeTxt = document.getElementById('size-txt');

const pressureFill = document.getElementById('pressure-fill');
const sizeFill = document.getElementById('size-fill');

let originalFile = null;
let originalSizeBytes = 0;
let currentSizeBytes = 0;
let targetSizeBytes = 5 * 1024 * 1024; // Starts at 5 MB Target
let hydraulicPressure = 0;
let isExploded = false;
let targetShifted = false;

// 1. Dismiss Intro Story
startAppBtn.addEventListener('click', () => {
    introModal.style.display = 'none';
});

// 2. Handle File Upload
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    originalFile = file;
    originalSizeBytes = file.size;
    currentSizeBytes = file.size;

    // Force a mock large file size if uploaded file is too small
    if (originalSizeBytes <= targetSizeBytes) {
        originalSizeBytes = 12.4 * 1024 * 1024;
        currentSizeBytes = originalSizeBytes;
    }

    metaName.textContent = file.name;
    pdfIcon.style.display = 'flex';
    pdfIcon.style.height = '65px';
    pdfIcon.style.transform = 'scale(1)';
    
    // Reset targets for new file
    targetSizeBytes = 5 * 1024 * 1024;
    document.querySelector('.highlight').textContent = "5.00 MB";
    targetShifted = false;
    hydraulicPressure = 0;
    isExploded = false;

    updateUI();
    
    // Hide file label, show eject button
    fileLabel.style.display = 'none';
    resetBtn.style.display = 'block';

    smashBtn.disabled = false;
    smashBtn.focus();
    downloadBtn.style.display = 'none';
    smashBtn.style.display = 'block';
});

// 3. The Core Smasher Logic
function triggerSlam() {
    if (!originalFile || currentSizeBytes <= targetSizeBytes || isExploded) return;

    // Visual slam
    piston.classList.add('slam');
    setTimeout(() => piston.classList.remove('slam'), 50);

    // Crunch bytes
    const compressionPerSlam = Math.floor(Math.random() * 120000) + 80000;
    currentSizeBytes = Math.max(targetSizeBytes, currentSizeBytes - compressionPerSlam);

    // Mid-session target shift annoyance
    if (!targetShifted && currentSizeBytes <= 5.4 * 1024 * 1024) {
        targetShifted = true;
        targetSizeBytes = 4.2 * 1024 * 1024; // Drops to 4.2 MB
        document.querySelector('.highlight').textContent = "4.20 MB (UPDATED BY ADMIN)";
        alert("⚠️ PORTAL SUBMISSION ALERT:\n\nServer overhead detected. Portal configuration rules have updated mid-session. Maximum allowed file size is now 4.20 MB. Continue mashing.");
    }

    // Scale icon
    const completionRatio = (originalSizeBytes - currentSizeBytes) / (originalSizeBytes - targetSizeBytes);
    pdfIcon.style.height = `${65 - (completionRatio * 30)}px`;

    // Increase pressure
    hydraulicPressure += 14; 

    if (hydraulicPressure >= 100) {
        triggerExplosion();
    } else {
        updateUI();
    }
}

// Map Click and Spacebar
smashBtn.addEventListener('click', triggerSlam);
window.addEventListener('keydown', (e) => {
    // Only slam if intro is hidden and btn is active
    if (e.code === 'Space' && !smashBtn.disabled && introModal.style.display === 'none') {
        e.preventDefault(); 
        triggerSlam();
    }
});

// Pressure Bleed Loop
setInterval(() => {
    if (hydraulicPressure > 0 && !isExploded) {
        hydraulicPressure = Math.max(0, hydraulicPressure - 2.5);
        pressureFill.style.width = `${hydraulicPressure}%`;
        pressureTxt.textContent = `${Math.floor(hydraulicPressure)}%`;
    }
}, 100);

// Update Dashboard UI
function updateUI() {
    const currentMB = (currentSizeBytes / (1024 * 1024)).toFixed(2);
    metaSize.textContent = `${currentMB} MB`;

    const totalWorkNeeded = originalSizeBytes - targetSizeBytes;
    const workDone = originalSizeBytes - currentSizeBytes;
    const progressPercent = Math.max(0, Math.min(100, Math.floor((workDone / totalWorkNeeded) * 100)));

    sizeFill.style.width = `${progressPercent}%`;
    sizeTxt.textContent = `${progressPercent}%`;

    if (currentSizeBytes <= targetSizeBytes) {
        metaSize.className = 'highlight';
        statusWon();
    } else {
        metaSize.className = 'danger-text';
    }
}

// Failure State
function triggerExplosion() {
    isExploded = true;
    hydraulicPressure = 100;
    currentSizeBytes = originalSizeBytes; 

    flash.classList.add('flash-active');
    pdfIcon.style.transform = 'scale(2) rotate(45deg)';
    
    setTimeout(() => {
        flash.classList.remove('flash-active');
        alert("💥 REGULATION BLOWOUT!\n\nYou pumped the valve too quickly. The pressure seal breached, decompressing your assignment back to its original raw size. Start mashing again.");
        pdfIcon.style.transform = 'scale(1) rotate(0deg)';
        hydraulicPressure = 0;
        isExploded = false;
        updateUI();
    }, 400);
}

// Success State
function statusWon() {
    smashBtn.disabled = true;
    smashBtn.style.display = 'none';
    downloadBtn.style.display = 'block';
    alert("🎉 SUCCESS!\n\nAgainst all odds, your file met corporate constraints without causing a pressure seal breach. Download initialized.");
}

// Download Trigger
downloadBtn.addEventListener('click', () => {
    if (!originalFile) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(originalFile);
    link.download = `COMPRESSED_${originalFile.name}`;
    link.click();
});

// 4. NEW FEATURE: Eject and Try Again without refreshing
resetBtn.addEventListener('click', () => {
    // Reset Data Variables
    originalFile = null;
    originalSizeBytes = 0;
    currentSizeBytes = 0;
    hydraulicPressure = 0;
    targetSizeBytes = 5 * 1024 * 1024;
    targetShifted = false;

    // Reset UI Elements
    metaName.textContent = "None";
    metaSize.textContent = "0.00 MB";
    document.querySelector('.highlight').textContent = "5.00 MB";
    pdfIcon.style.display = 'none';
    pdfIcon.style.height = '65px';
    sizeFill.style.width = "0%";
    sizeTxt.textContent = "0%";
    pressureFill.style.width = "0%";
    pressureTxt.textContent = "0%";
    
    // Swap buttons back to initial state
    downloadBtn.style.display = 'none';
    resetBtn.style.display = 'none';
    smashBtn.style.display = 'block';
    smashBtn.disabled = true;
    
    // Show File Input again & clear its cache so they can select the same file if they want
    fileLabel.style.display = 'block';
    fileInput.value = ""; 
});