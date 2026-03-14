const MAX_IMAGES = 9;
let uploadedImages = [];
let watermarkImage = null;
let processedImages = [];
let currentImageIndex = null;
let currentWatermarkHeight = 6;
let currentWatermarkPosition = 0;
let currentWatermarkOpacity = 100;
let initialWatermarkPosition = 20;

let stickers = [];
let selectedStickerIndex = -1;
let currentStickerSize = 100;
let currentStickerRotation = 0;
let currentStickerOpacity = 100;
let stickerControlPoint = null;

let mosaicData = null;
let isMosaicMode = false;
let currentMosaicSize = 10;
let isDrawing = false;
let mouseX = 0;
let mouseY = 0;

let watermarkOnOriginalImage = null;
let savedStickers = [];
let savedMosaicData = null;
let savedWatermarkState = null;
let originalImageWithoutWatermark = null;

const imageInput = document.getElementById('imageInput');
const watermarkInput = document.getElementById('watermarkInput');
const watermarkFolderInput = document.getElementById('watermarkFolderInput');
const imageCount = document.getElementById('imageCount');
const watermarkName = document.getElementById('watermarkName');
const watermarkPreviewContainer = document.getElementById('watermarkPreviewContainer');
const imagePreviewContainer = document.getElementById('imagePreviewContainer');
const resultContainer = document.getElementById('resultContainer');
const processBtn = document.getElementById('processBtn');
const downloadBtn = document.getElementById('downloadBtn');
const clearBtn = document.getElementById('clearBtn');
const progressContainer = document.getElementById('progressContainer');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');

const modal = document.getElementById('modal');
const editCanvas = document.getElementById('editCanvas');
const closeBtn = document.querySelector('.close-btn');
const watermarkHeightSlider = document.getElementById('watermarkHeight');
const watermarkHeightInput = document.getElementById('watermarkHeightInput');
const heightValue = document.getElementById('heightValue');
const watermarkPositionSlider = document.getElementById('watermarkPosition');
const watermarkPositionInput = document.getElementById('watermarkPositionInput');
const positionValue = document.getElementById('positionValue');
const watermarkOpacitySlider = document.getElementById('watermarkOpacity');
const watermarkOpacityInput = document.getElementById('watermarkOpacityInput');
const opacityValue = document.getElementById('opacityValue');
const watermarkInitialPositionSlider = document.getElementById('watermarkInitialPosition');
const watermarkInitialPositionInput = document.getElementById('watermarkInitialPositionInput');
const initialPositionValue = document.getElementById('initialPositionValue');
const applyChangesBtn = document.getElementById('applyChanges');
const downloadModalBtn = document.getElementById('downloadModal');
const presetButtons = document.querySelectorAll('.preset-btn');
const tabButtons = document.querySelectorAll('.tab-btn');

const stickerInput = document.getElementById('stickerInput');
const stickerFolderInput = document.getElementById('stickerFolderInput');
const stickerSizeSlider = document.getElementById('stickerSize');
const stickerSizeInput = document.getElementById('stickerSizeInput');
const stickerSizeValue = document.getElementById('stickerSizeValue');
const stickerRotationSlider = document.getElementById('stickerRotation');
const stickerRotationInput = document.getElementById('stickerRotationInput');
const stickerRotationValue = document.getElementById('stickerRotationValue');
const stickerOpacitySlider = document.getElementById('stickerOpacity');
const stickerOpacityInput = document.getElementById('stickerOpacityInput');
const stickerOpacityValue = document.getElementById('stickerOpacityValue');
const deleteStickerBtn = document.getElementById('deleteSticker');
const stickerLibrary = document.getElementById('stickerLibrary');

const bringToFrontBtn = document.getElementById('bringToFront');
const sendToBackBtn = document.getElementById('sendToBack');
const moveUpBtn = document.getElementById('moveUp');
const moveDownBtn = document.getElementById('moveDown');

const mosaicSizeSlider = document.getElementById('mosaicSize');
const mosaicSizeInput = document.getElementById('mosaicSizeInput');
const mosaicSizeValue = document.getElementById('mosaicSizeValue');
const startMosaicBtn = document.getElementById('startMosaic');
const clearMosaicBtn = document.getElementById('clearMosaic');

let ctx = editCanvas.getContext('2d');
let originalImageData = null;
let stickerLibraryImages = [];

function initDefaultWatermark() {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
        watermarkOnOriginalImage = img;
        watermarkImage = {
            file: null,
            src: 'sy/sycs.png',
            img: img,
            name: '默认水印'
        };
        updateWatermarkPreview();
        watermarkName.textContent = '默认水印';
    };
    img.onerror = () => {
        console.error('默认水印图片加载失败，请确保 sy/sycs.png 文件存在');
        watermarkImage = null;
    };
    img.src = 'sy/sycs.png';
}

function loadStickerLibrary() {
    stickerLibrary.innerHTML = '<p class="empty-message">加载中...</p>';
    stickerLibraryImages = [];
    
    const imageExtensions = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'];
    
    fetch('tz/')
        .then(response => {
            if (!response.ok) {
                throw new Error('无法访问tz文件夹');
            }
            return response.text();
        })
        .then(html => {
            const parser = new DOMParser();
            const doc = parser.parseFromString(html, 'text/html');
            const links = doc.querySelectorAll('a');
            
            const stickerFiles = [];
            links.forEach(link => {
                const href = link.getAttribute('href');
                if (href) {
                    const filename = href.replace(/\/$/, '');
                    if (filename && filename !== 'tz/') {
                        const ext = filename.toLowerCase().substring(filename.lastIndexOf('.'));
                        if (imageExtensions.includes(ext)) {
                            stickerFiles.push(filename);
                        }
                    }
                }
            });
            
            if (stickerFiles.length === 0) {
                stickerLibrary.innerHTML = '<p class="empty-message">暂无贴纸，请将贴纸文件放入tz文件夹</p>';
                return;
            }
            
            let loadedCount = 0;
            let successCount = 0;
            
            stickerFiles.forEach((filename, index) => {
                const img = new Image();
                img.crossOrigin = 'anonymous';
                img.onload = () => {
                    stickerLibraryImages.push({
                        src: `tz/${filename}`,
                        img: img,
                        name: filename
                    });
                    
                    const div = document.createElement('div');
                    div.className = 'sticker-library-item';
                    div.innerHTML = `<img src="tz/${filename}" alt="${filename}">`;
                    div.onclick = () => selectStickerFromLibrary(stickerLibraryImages.length - 1);
                    stickerLibrary.appendChild(div);
                    
                    loadedCount++;
                    successCount++;
                    if (loadedCount === 1) {
                        stickerLibrary.querySelector('.empty-message')?.remove();
                    }
                };
                
                img.onerror = () => {
                    console.error(`贴纸加载失败: tz/${filename}`);
                    loadedCount++;
                    if (loadedCount === stickerFiles.length) {
                        if (successCount === 0) {
                            stickerLibrary.innerHTML = '<p class="empty-message">暂无贴纸，请将贴纸文件放入tz文件夹</p>';
                        } else {
                            const errorMsg = document.createElement('p');
                            errorMsg.className = 'error-message';
                            errorMsg.style.color = '#f45c43';
                            errorMsg.style.fontSize = '12px';
                            errorMsg.style.marginTop = '10px';
                            errorMsg.textContent = `部分贴纸加载失败 (${stickerFiles.length - successCount}/${stickerFiles.length})`;
                            stickerLibrary.appendChild(errorMsg);
                        }
                    }
                };
                
                img.src = `tz/${filename}`;
            });
        })
        .catch(error => {
            console.error('加载贴纸库失败:', error);
            stickerLibrary.innerHTML = '<p class="empty-message">加载贴纸库失败，请确保tz文件夹存在且包含图片文件</p>';
        });
}

function selectStickerFromLibrary(index) {
    const stickerData = stickerLibraryImages[index];
    
    const stickerImg = stickerData.img;
    const canvasWidth = editCanvas.width;
    const canvasHeight = editCanvas.height;
    
    const stickerWidth = stickerImg.width;
    const stickerHeight = stickerImg.height;
    
    const widthRatio = canvasWidth / stickerWidth;
    const heightRatio = canvasHeight / stickerHeight;
    
    const scale = Math.min(widthRatio, heightRatio, 1);
    
    const newSticker = {
        img: stickerImg,
        src: stickerData.src,
        name: stickerData.name,
        x: canvasWidth / 2,
        y: canvasHeight / 2,
        scale: scale,
        rotation: 0,
        opacity: 100,
        width: stickerWidth,
        height: stickerHeight
    };
    
    stickers.push(newSticker);
    selectedStickerIndex = stickers.length - 1;
    deleteStickerBtn.disabled = false;
    
    currentStickerSize = scale * 100;
    stickerSizeSlider.value = currentStickerSize;
    stickerSizeValue.textContent = `${Math.round(currentStickerSize)}%`;
    
    currentStickerRotation = 0;
    stickerRotationSlider.value = 0;
    stickerRotationValue.textContent = '0°';
    
    const items = stickerLibrary.querySelectorAll('.sticker-library-item');
    items.forEach(item => {
        item.classList.remove('selected');
    });
    
    redrawCanvas();
}

function updateStickerLibrarySelection() {
    const items = stickerLibrary.querySelectorAll('.sticker-library-item');
    items.forEach((item, index) => {
        const stickerData = stickerLibraryImages[index];
        if (selectedStickerIndex >= 0) {
            const selectedSticker = stickers[selectedStickerIndex];
            if (selectedSticker.src === stickerData.src || 
                (selectedSticker.img === stickerData.img && 
                 selectedSticker.name === stickerData.name)) {
                item.classList.add('selected');
            } else {
                item.classList.remove('selected');
            }
        } else {
            item.classList.remove('selected');
        }
    });
}

initDefaultWatermark();
loadStickerLibrary();

imageInput.addEventListener('change', handleImageUpload);
watermarkInput.addEventListener('change', handleWatermarkUpload);
watermarkFolderInput.addEventListener('change', handleWatermarkFolderUpload);
processBtn.addEventListener('click', processImages);
downloadBtn.addEventListener('click', downloadAll);
clearBtn.addEventListener('click', clearAll);

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

watermarkHeightSlider.addEventListener('input', (e) => {
    currentWatermarkHeight = parseInt(e.target.value);
    heightValue.textContent = `1/${currentWatermarkHeight}`;
    watermarkHeightInput.value = currentWatermarkHeight;
    updatePresetButtons();
    redrawCanvas();
});

watermarkHeightInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 1) value = 1;
    if (value > 10) value = 10;
    currentWatermarkHeight = value;
    heightValue.textContent = `1/${currentWatermarkHeight}`;
    watermarkHeightSlider.value = currentWatermarkHeight;
    updatePresetButtons();
    redrawCanvas();
});

watermarkPositionSlider.addEventListener('input', (e) => {
    currentWatermarkPosition = parseInt(e.target.value);
    if (currentWatermarkPosition === 0) {
        positionValue.textContent = '底部';
    } else if (currentWatermarkPosition === 100) {
        positionValue.textContent = '顶部';
    } else {
        positionValue.textContent = `${currentWatermarkPosition}%`;
    }
    watermarkPositionInput.value = currentWatermarkPosition;
    redrawCanvas();
});

watermarkPositionInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 100) value = 100;
    currentWatermarkPosition = value;
    if (currentWatermarkPosition === 0) {
        positionValue.textContent = '底部';
    } else if (currentWatermarkPosition === 100) {
        positionValue.textContent = '顶部';
    } else {
        positionValue.textContent = `${currentWatermarkPosition}%`;
    }
    watermarkPositionSlider.value = currentWatermarkPosition;
    redrawCanvas();
});

watermarkOpacitySlider.addEventListener('input', (e) => {
    currentWatermarkOpacity = parseInt(e.target.value);
    opacityValue.textContent = `${currentWatermarkOpacity}%`;
    watermarkOpacityInput.value = currentWatermarkOpacity;
    redrawCanvas();
});

watermarkOpacityInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 100) value = 100;
    currentWatermarkOpacity = value;
    opacityValue.textContent = `${currentWatermarkOpacity}%`;
    watermarkOpacitySlider.value = currentWatermarkOpacity;
    redrawCanvas();
});

watermarkInitialPositionSlider.addEventListener('input', (e) => {
    initialWatermarkPosition = parseInt(e.target.value);
    initialPositionValue.textContent = `${initialWatermarkPosition}%`;
    watermarkInitialPositionInput.value = initialWatermarkPosition;
});

watermarkInitialPositionInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 100) value = 100;
    initialWatermarkPosition = value;
    initialPositionValue.textContent = `${initialWatermarkPosition}%`;
    watermarkInitialPositionSlider.value = initialWatermarkPosition;
});

presetButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        currentWatermarkHeight = parseInt(btn.dataset.height);
        watermarkHeightSlider.value = currentWatermarkHeight;
        heightValue.textContent = `1/${currentWatermarkHeight}`;
        updatePresetButtons();
        redrawCanvas();
    });
});

tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        tabButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        document.querySelectorAll('.tab-content').forEach(content => {
            content.style.display = 'none';
        });
        document.getElementById(`${btn.dataset.tab}Tab`).style.display = 'block';
        
        if (btn.dataset.tab === 'mosaic') {
            isMosaicMode = true;
            startMosaicBtn.textContent = '停止涂抹';
            editCanvas.style.cursor = 'crosshair';
        } else {
            isMosaicMode = false;
            startMosaicBtn.textContent = '开始涂抹';
            editCanvas.style.cursor = 'default';
            redrawCanvas();
        }
    });
});

stickerInput.addEventListener('change', handleStickerUpload);
stickerFolderInput.addEventListener('change', handleStickerFolderUpload);
stickerSizeSlider.addEventListener('input', (e) => {
    currentStickerSize = parseInt(e.target.value);
    stickerSizeValue.textContent = `${currentStickerSize}%`;
    stickerSizeInput.value = currentStickerSize;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].scale = currentStickerSize / 100;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

stickerSizeInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 200) value = 200;
    currentStickerSize = value;
    stickerSizeValue.textContent = `${currentStickerSize}%`;
    stickerSizeSlider.value = currentStickerSize;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].scale = currentStickerSize / 100;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

stickerRotationSlider.addEventListener('input', (e) => {
    currentStickerRotation = parseInt(e.target.value);
    stickerRotationValue.textContent = `${currentStickerRotation}°`;
    stickerRotationInput.value = currentStickerRotation;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].rotation = currentStickerRotation;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

stickerRotationInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 360) value = 360;
    currentStickerRotation = value;
    stickerRotationValue.textContent = `${currentStickerRotation}°`;
    stickerRotationSlider.value = currentStickerRotation;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].rotation = currentStickerRotation;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

stickerOpacitySlider.addEventListener('input', (e) => {
    currentStickerOpacity = parseInt(e.target.value);
    stickerOpacityValue.textContent = `${currentStickerOpacity}%`;
    stickerOpacityInput.value = currentStickerOpacity;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].opacity = currentStickerOpacity;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

stickerOpacityInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 0) value = 0;
    if (value > 100) value = 100;
    currentStickerOpacity = value;
    stickerOpacityValue.textContent = `${currentStickerOpacity}%`;
    stickerOpacitySlider.value = currentStickerOpacity;
    if (selectedStickerIndex >= 0) {
        stickers[selectedStickerIndex].opacity = currentStickerOpacity;
        stickers[selectedStickerIndex].isDragging = false;
        stickers[selectedStickerIndex].isRotating = false;
        stickers[selectedStickerIndex].isScaling = false;
        redrawCanvas();
    }
});

deleteStickerBtn.addEventListener('click', () => {
    if (selectedStickerIndex >= 0) {
        stickers.splice(selectedStickerIndex, 1);
        selectedStickerIndex = -1;
        deleteStickerBtn.disabled = true;
        redrawCanvas();
    }
});

bringToFrontBtn.addEventListener('click', () => {
    if (selectedStickerIndex >= 0 && selectedStickerIndex < stickers.length - 1) {
        const sticker = stickers.splice(selectedStickerIndex, 1)[0];
        stickers.push(sticker);
        selectedStickerIndex = stickers.length - 1;
        redrawCanvas();
    }
});

sendToBackBtn.addEventListener('click', () => {
    if (selectedStickerIndex > 0) {
        const sticker = stickers.splice(selectedStickerIndex, 1)[0];
        stickers.unshift(sticker);
        selectedStickerIndex = 0;
        redrawCanvas();
    }
});

moveUpBtn.addEventListener('click', () => {
    if (selectedStickerIndex > 0) {
        const temp = stickers[selectedStickerIndex];
        stickers[selectedStickerIndex] = stickers[selectedStickerIndex - 1];
        stickers[selectedStickerIndex - 1] = temp;
        selectedStickerIndex--;
        redrawCanvas();
    }
});

moveDownBtn.addEventListener('click', () => {
    if (selectedStickerIndex >= 0 && selectedStickerIndex < stickers.length - 1) {
        const temp = stickers[selectedStickerIndex];
        stickers[selectedStickerIndex] = stickers[selectedStickerIndex + 1];
        stickers[selectedStickerIndex + 1] = temp;
        selectedStickerIndex++;
        redrawCanvas();
    }
});

mosaicSizeSlider.addEventListener('input', (e) => {
    currentMosaicSize = parseInt(e.target.value);
    mosaicSizeValue.textContent = `${currentMosaicSize}px`;
    mosaicSizeInput.value = currentMosaicSize;
    if (isMosaicMode) {
        redrawCanvas();
    }
});

mosaicSizeInput.addEventListener('input', (e) => {
    let value = parseInt(e.target.value);
    if (value < 1) value = 1;
    if (value > 100) value = 100;
    currentMosaicSize = value;
    mosaicSizeValue.textContent = `${currentMosaicSize}px`;
    mosaicSizeSlider.value = currentMosaicSize;
    if (isMosaicMode) {
        redrawCanvas();
    }
});

startMosaicBtn.addEventListener('click', () => {
    isMosaicMode = !isMosaicMode;
    startMosaicBtn.textContent = isMosaicMode ? '停止涂抹' : '开始涂抹';
    editCanvas.style.cursor = isMosaicMode ? 'crosshair' : 'default';
});

clearMosaicBtn.addEventListener('click', () => {
    mosaicData = null;
    redrawCanvas();
});

editCanvas.addEventListener('mousedown', handleCanvasMouseDown);
editCanvas.addEventListener('mousemove', handleCanvasMouseMove);
editCanvas.addEventListener('mouseup', handleCanvasMouseUp);
editCanvas.addEventListener('mouseleave', handleCanvasMouseLeave);

applyChangesBtn.addEventListener('click', applyChanges);
downloadModalBtn.addEventListener('click', downloadCurrentImage);

function handleImageUpload(e) {
    const files = Array.from(e.target.files);
    
    if (uploadedImages.length + files.length > MAX_IMAGES) {
        alert(`最多只能上传 ${MAX_IMAGES} 张图片！`);
        return;
    }
    
    files.forEach(file => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                uploadedImages.push({
                    file: file,
                    src: event.target.result,
                    img: img,
                    name: file.name
                });
                updateImagePreview();
                updateImageCount();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function handleWatermarkUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            watermarkImage = {
                file: file,
                src: event.target.result,
                img: img,
                name: file.name
            };
            watermarkOnOriginalImage = img;
            updateWatermarkPreview();
            watermarkName.textContent = file.name;
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function handleWatermarkFolderUpload(e) {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        alert('文件夹中没有找到图片文件！');
        return;
    }
    
    const file = imageFiles[0];
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            watermarkImage = {
                file: file,
                src: event.target.result,
                img: img,
                name: file.name
            };
            watermarkOnOriginalImage = img;
            updateWatermarkPreview();
            watermarkName.textContent = file.name;
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
}

function handleStickerUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
            stickers.push({
                img: img,
                src: event.target.result,
                x: editCanvas.width / 2,
                y: editCanvas.height / 2,
                scale: 1,
                rotation: 0,
                opacity: 100,
                width: img.width,
                height: img.height
            });
            selectedStickerIndex = stickers.length - 1;
            deleteStickerBtn.disabled = false;
            redrawCanvas();
        };
        img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    stickerInput.value = '';
}

function handleStickerFolderUpload(e) {
    const files = Array.from(e.target.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    if (imageFiles.length === 0) {
        alert('文件夹中没有找到图片文件！');
        return;
    }
    
    stickerLibrary.innerHTML = '';
    stickerLibraryImages = [];
    
    let loadedCount = 0;
    let successCount = 0;
    
    imageFiles.forEach((file, index) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.crossOrigin = 'anonymous';
            img.onload = () => {
                stickerLibraryImages.push({
                    src: event.target.result,
                    img: img,
                    name: file.name
                });
                
                const div = document.createElement('div');
                div.className = 'sticker-library-item';
                div.innerHTML = `<img src="${event.target.result}" alt="${file.name}">`;
                const currentIndex = stickerLibraryImages.length - 1;
                div.onclick = () => selectStickerFromLibrary(currentIndex);
                stickerLibrary.appendChild(div);
                
                loadedCount++;
                successCount++;
            };
            
            img.onerror = () => {
                console.error(`贴纸加载失败: ${file.name}`);
                loadedCount++;
            };
            
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    });
    
    setTimeout(() => {
        if (successCount === 0) {
            stickerLibrary.innerHTML = '<p class="empty-message">暂无贴纸，请将贴纸文件放入tz文件夹</p>';
        } else {
            const errorMsg = document.createElement('p');
            errorMsg.className = 'error-message';
            errorMsg.style.color = '#f45c43';
            errorMsg.style.fontSize = '12px';
            errorMsg.style.marginTop = '10px';
            errorMsg.textContent = `成功加载 ${successCount} 张贴纸`;
            stickerLibrary.appendChild(errorMsg);
        }
    }, 500);
    
    stickerFolderInput.value = '';
}

function updateImagePreview() {
    if (uploadedImages.length === 0) {
        imagePreviewContainer.innerHTML = '<p class="empty-message">请先上传图片</p>';
        return;
    }
    
    imagePreviewContainer.innerHTML = '';
    uploadedImages.forEach((image, index) => {
        const div = document.createElement('div');
        div.className = 'preview-item';
        div.innerHTML = `
            <img src="${image.src}" alt="上传的图片 ${index + 1}">
            <button class="remove-btn" onclick="removeImage(${index})">×</button>
        `;
        imagePreviewContainer.appendChild(div);
    });
}

function updateWatermarkPreview() {
    if (!watermarkImage) {
        watermarkPreviewContainer.innerHTML = '<p class="empty-message">请先上传水印图片</p>';
        return;
    }
    
    watermarkPreviewContainer.innerHTML = '';
    const div = document.createElement('div');
    div.className = 'preview-item';
    div.innerHTML = `
        <img src="${watermarkImage.src}" alt="水印图片">
        <button class="remove-btn" onclick="removeWatermark()">×</button>
    `;
    watermarkPreviewContainer.appendChild(div);
}

function updateImageCount() {
    imageCount.textContent = uploadedImages.length;
}

function removeImage(index) {
    uploadedImages.splice(index, 1);
    updateImagePreview();
    updateImageCount();
}

function removeWatermark() {
    watermarkImage = null;
    watermarkOnOriginalImage = null;
    watermarkInput.value = '';
    watermarkName.textContent = '未选择';
    updateWatermarkPreview();
}

async function processImages() {
    if (uploadedImages.length === 0) {
        alert('请先上传图片！');
        return;
    }
    
    if (!watermarkImage) {
        alert('请先上传水印图片！');
        return;
    }
    
    processedImages = [];
    resultContainer.style.display = 'none';
    progressContainer.style.display = 'block';
    progressFill.style.width = '0%';
    progressText.textContent = '正在处理: 0/0';
    
    let successCount = 0;
    let errorCount = 0;
    
    for (let i = 0; i < uploadedImages.length; i++) {
        try {
            const processedImage = await addWatermark(
                uploadedImages[i], 
                watermarkImage,
                currentWatermarkHeight,
                initialWatermarkPosition,
                currentWatermarkOpacity
            );
            if (processedImage) {
                processedImages[i] = {
                    ...processedImage,
                    watermarkHeight: currentWatermarkHeight,
                    watermarkPosition: initialWatermarkPosition,
                    watermarkOpacity: currentWatermarkOpacity
                };
                successCount++;
                
                const progress = ((successCount + errorCount) / uploadedImages.length) * 100;
                progressFill.style.width = `${progress}%`;
                progressText.textContent = `正在处理: ${successCount + errorCount}/${uploadedImages.length}`;
            }
        } catch (error) {
            console.error(`处理图片 ${i + 1} 时发生错误:`, error);
            errorCount++;
        }
    }
    
    if (errorCount > 0) {
        alert(`处理完成，但有 ${errorCount} 张图片处理失败，请检查控制台查看详情`);
    }
    
    progressContainer.style.display = 'none';
    resultContainer.style.display = 'block';
    updateResultPreview();
    downloadBtn.disabled = false;
}

function addWatermark(imageData, watermarkData, customWatermarkHeight = null, customPosition = null, customOpacity = null) {
    return new Promise((resolve) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const originalImg = imageData.img;
        const watermarkImg = watermarkData.img;
        
        const processWatermark = () => {
            canvas.width = originalImg.width;
            canvas.height = originalImg.height;
            
            ctx.drawImage(originalImg, 0, 0);
            
            const watermarkHeight = customWatermarkHeight ? canvas.height / customWatermarkHeight : canvas.height / 6;
            const watermarkY = customPosition !== null ? 
                canvas.height - watermarkHeight - (customPosition / 100) * (canvas.height - watermarkHeight) : 
                canvas.height - watermarkHeight - (initialWatermarkPosition / 100) * (canvas.height - watermarkHeight);
            
            const watermarkAspectRatio = watermarkImg.width / watermarkImg.height;
            const watermarkWidth = watermarkHeight * watermarkAspectRatio;
            
            const watermarkX = (canvas.width - watermarkWidth) / 2;
            
            const opacity = customOpacity !== null ? customOpacity / 100 : 1;
            ctx.globalAlpha = opacity;
            
            ctx.drawImage(watermarkImg, watermarkX, watermarkY, watermarkWidth, watermarkHeight);
            
            ctx.globalAlpha = 1;
            
            try {
                const dataURL = canvas.toDataURL('image/png');
                resolve({
                    src: dataURL,
                    name: `watermarked_${imageData.name}`
                });
            } catch (error) {
                console.error('Canvas导出失败:', error);
                resolve({
                    src: imageData.src,
                    name: `watermarked_${imageData.name}`
                });
            }
        };
        
        if (watermarkImg.complete && watermarkImg.naturalWidth > 0) {
            processWatermark();
        } else {
            watermarkImg.onload = processWatermark;
        }
    });
}

function updateResultPreview() {
    if (processedImages.length === 0) {
        resultContainer.innerHTML = '<p class="empty-message">处理后的图片将显示在这里</p>';
        return;
    }
    
    resultContainer.innerHTML = '';
    processedImages.forEach((image, index) => {
        const div = document.createElement('div');
        div.className = 'result-item';
        div.innerHTML = `
            <img src="${image.src}" alt="处理后的图片 ${index + 1}" onclick="openModal(${index})">
            <button class="download-single" onclick="downloadSingle(${index})">下载</button>
        `;
        resultContainer.appendChild(div);
    });
}

function openModal(index) {
    currentImageIndex = index;
    const img = new Image();
    img.onload = () => {
        editCanvas.width = img.width;
        editCanvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        
        const originalImageWithWatermark = ctx.getImageData(0, 0, editCanvas.width, editCanvas.height);
        
        const originalImg = uploadedImages[index].img;
        editCanvas.width = originalImg.width;
        editCanvas.height = originalImg.height;
        ctx.drawImage(originalImg, 0, 0);
        originalImageData = ctx.getImageData(0, 0, editCanvas.width, editCanvas.height);
        
        editCanvas.width = img.width;
        editCanvas.height = img.height;
        ctx.putImageData(originalImageWithWatermark, 0, 0);
        
        stickers = [];
        selectedStickerIndex = -1;
        mosaicData = null;
        isMosaicMode = false;
        
        const savedWatermarkPosition = processedImages[index].watermarkPosition !== undefined ? processedImages[index].watermarkPosition : 20;
        const savedWatermarkHeight = processedImages[index].watermarkHeight !== undefined ? processedImages[index].watermarkHeight : 6;
        const savedWatermarkOpacity = processedImages[index].watermarkOpacity !== undefined ? processedImages[index].watermarkOpacity : 100;
        
        currentWatermarkHeight = savedWatermarkHeight;
        currentWatermarkPosition = savedWatermarkPosition;
        currentWatermarkOpacity = savedWatermarkOpacity;
        
        watermarkHeightSlider.value = currentWatermarkHeight;
        heightValue.textContent = `1/${currentWatermarkHeight}`;
        watermarkHeightInput.value = currentWatermarkHeight;
        watermarkPositionSlider.value = currentWatermarkPosition;
        positionValue.textContent = currentWatermarkPosition === 0 ? '底部' : (currentWatermarkPosition === 100 ? '顶部' : `${currentWatermarkPosition}%`);
        watermarkPositionInput.value = currentWatermarkPosition;
        watermarkOpacitySlider.value = currentWatermarkOpacity;
        opacityValue.textContent = `${currentWatermarkOpacity}%`;
        watermarkOpacityInput.value = currentWatermarkOpacity;
        
        stickerSizeSlider.value = 100;
        stickerSizeValue.textContent = '100%';
        stickerSizeInput.value = 100;
        stickerRotationSlider.value = 0;
        stickerRotationValue.textContent = '0°';
        stickerRotationInput.value = 0;
        stickerOpacitySlider.value = 100;
        stickerOpacityValue.textContent = '100%';
        stickerOpacityInput.value = 100;
        deleteStickerBtn.disabled = true;
        
        mosaicSizeSlider.value = 10;
        mosaicSizeValue.textContent = '10px';
        mosaicSizeInput.value = 10;
        startMosaicBtn.textContent = '开始涂抹';
        
        updatePresetButtons();
        
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
        
        redrawCanvas();
    };
    img.src = processedImages[index].src;
}

function closeModal() {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentImageIndex = null;
    isMosaicMode = false;
}

function updatePresetButtons() {
    presetButtons.forEach(btn => {
        if (parseInt(btn.dataset.height) === currentWatermarkHeight) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function redrawCanvas() {
    if (!originalImageData) return;
    
    ctx.putImageData(originalImageData, 0, 0);
    
    stickers.forEach((sticker, index) => {
        ctx.save();
        ctx.translate(sticker.x, sticker.y);
        ctx.rotate(sticker.rotation * Math.PI / 180);
        ctx.scale(sticker.scale, sticker.scale);
        
        const width = sticker.width;
        const height = sticker.height;
        
        ctx.globalAlpha = sticker.opacity / 100;
        ctx.drawImage(sticker.img, -width / 2, -height / 2, width, height);
        ctx.globalAlpha = 1;
        ctx.restore();
        
        if (index === selectedStickerIndex) {
            ctx.save();
            ctx.translate(sticker.x, sticker.y);
            ctx.rotate(sticker.rotation * Math.PI / 180);
            
            const halfWidth = (width * sticker.scale) / 2;
            const halfHeight = (height * sticker.scale) / 2;
            
            ctx.strokeStyle = '#667eea';
            ctx.lineWidth = 4;
            ctx.strokeRect(-halfWidth - 12, -halfHeight - 12, width * sticker.scale + 24, height * sticker.scale + 24);
            
            ctx.fillStyle = '#667eea';
            const controlSize = 24;
            
            ctx.fillRect(-halfWidth - controlSize / 2, -halfHeight - controlSize / 2, controlSize, controlSize);
            ctx.fillRect(halfWidth - controlSize / 2, -halfHeight - controlSize / 2, controlSize, controlSize);
            ctx.fillRect(-halfWidth - controlSize / 2, halfHeight - controlSize / 2, controlSize, controlSize);
            ctx.fillRect(halfWidth - controlSize / 2, halfHeight - controlSize / 2, controlSize, controlSize);
            
            ctx.fillStyle = '#764ba2';
            ctx.beginPath();
            ctx.arc(0, -halfHeight - 45, controlSize / 2, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#764ba2';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, -halfHeight - 12);
            ctx.lineTo(0, -halfHeight - 33);
            ctx.stroke();
            
            ctx.restore();
        }
    });
    
    if (watermarkOnOriginalImage) {
        const watermarkHeight = editCanvas.height / currentWatermarkHeight;
        const watermarkY = editCanvas.height - watermarkHeight - (currentWatermarkPosition / 100) * (editCanvas.height - watermarkHeight);
        
        const watermarkAspectRatio = watermarkOnOriginalImage.width / watermarkOnOriginalImage.height;
        const watermarkWidth = watermarkHeight * watermarkAspectRatio;
        
        const watermarkX = (editCanvas.width - watermarkWidth) / 2;
        
        ctx.globalAlpha = currentWatermarkOpacity / 100;
        ctx.drawImage(watermarkOnOriginalImage, watermarkX, watermarkY, watermarkWidth, watermarkHeight);
        ctx.globalAlpha = 1;
    }
    
    if (mosaicData) {
        ctx.putImageData(mosaicData, 0, 0);
    }
    
    if (isMosaicMode) {
        drawMosaicCursor();
    }
}

function drawMosaicCursor() {
    const rect = editCanvas.getBoundingClientRect();
    const scaleX = editCanvas.width / rect.width;
    const scaleY = editCanvas.height / rect.height;
    const x = mouseX * scaleX;
    const y = mouseY * scaleY;
    
    ctx.save();
    
    ctx.strokeStyle = '#ff0000';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, currentMosaicSize / 2, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, currentMosaicSize / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.restore();
}

function handleCanvasMouseDown(e) {
    if (isMosaicMode) {
        isDrawing = true;
        applyMosaic(e);
    } else {
        const rect = editCanvas.getBoundingClientRect();
        const scaleX = editCanvas.width / rect.width;
        const scaleY = editCanvas.height / rect.height;
        const x = (e.clientX - rect.left) * scaleX;
        const y = (e.clientY - rect.top) * scaleY;
        
        stickerControlPoint = null;
        
        for (let i = stickers.length - 1; i >= 0; i--) {
            const sticker = stickers[i];
            const halfWidth = (sticker.width * sticker.scale) / 2;
            const halfHeight = (sticker.height * sticker.scale) / 2;
            const controlSize = 24;
            
            const angle = -sticker.rotation * Math.PI / 180;
            const cos = Math.cos(angle);
            const sin = Math.sin(angle);
            
            const rotatePoint = (px, py) => {
                const dx = px - sticker.x;
                const dy = py - sticker.y;
                return {
                    x: sticker.x + dx * cos - dy * sin,
                    y: sticker.y + dx * sin + dy * cos
                };
            };
            
            const topLeft = rotatePoint(sticker.x - halfWidth, sticker.y - halfHeight);
            const topRight = rotatePoint(sticker.x + halfWidth, sticker.y - halfHeight);
            const bottomLeft = rotatePoint(sticker.x - halfWidth, sticker.y + halfHeight);
            const bottomRight = rotatePoint(sticker.x + halfWidth, sticker.y + halfHeight);
            const rotateControl = rotatePoint(sticker.x, sticker.y - halfHeight - 45);
            
            if (Math.abs(x - rotateControl.x) < controlSize && Math.abs(y - rotateControl.y) < controlSize) {
                selectedStickerIndex = i;
                stickerControlPoint = 'rotate';
                sticker.isRotating = true;
                sticker.startAngle = Math.atan2(y - sticker.y, x - sticker.x);
                sticker.startRotation = sticker.rotation;
                deleteStickerBtn.disabled = false;
                redrawCanvas();
                return;
            }
            
            if (Math.abs(x - bottomRight.x) < controlSize && Math.abs(y - bottomRight.y) < controlSize) {
                selectedStickerIndex = i;
                stickerControlPoint = 'scale';
                sticker.isScaling = true;
                sticker.startScale = sticker.scale;
                sticker.startDistance = Math.sqrt(Math.pow(x - sticker.x, 2) + Math.pow(y - sticker.y, 2));
                deleteStickerBtn.disabled = false;
                redrawCanvas();
                return;
            }
            
            if (Math.abs(x - topLeft.x) < controlSize && Math.abs(y - topLeft.y) < controlSize) {
                selectedStickerIndex = i;
                stickerControlPoint = 'scale';
                sticker.isScaling = true;
                sticker.startScale = sticker.scale;
                sticker.startDistance = Math.sqrt(Math.pow(x - sticker.x, 2) + Math.pow(y - sticker.y, 2));
                deleteStickerBtn.disabled = false;
                redrawCanvas();
                return;
            }
            
            if (Math.abs(x - topRight.x) < controlSize && Math.abs(y - topRight.y) < controlSize) {
                selectedStickerIndex = i;
                stickerControlPoint = 'scale';
                sticker.isScaling = true;
                sticker.startScale = sticker.scale;
                sticker.startDistance = Math.sqrt(Math.pow(x - sticker.x, 2) + Math.pow(y - sticker.y, 2));
                deleteStickerBtn.disabled = false;
                redrawCanvas();
                return;
            }
            
            if (Math.abs(x - bottomLeft.x) < controlSize && Math.abs(y - bottomLeft.y) < controlSize) {
                selectedStickerIndex = i;
                stickerControlPoint = 'scale';
                sticker.isScaling = true;
                sticker.startScale = sticker.scale;
                sticker.startDistance = Math.sqrt(Math.pow(x - sticker.x, 2) + Math.pow(y - sticker.y, 2));
                deleteStickerBtn.disabled = false;
                redrawCanvas();
                return;
            }
            
            if (x >= sticker.x - halfWidth && x <= sticker.x + halfWidth &&
                y >= sticker.y - halfHeight && y <= sticker.y + halfHeight) {
                selectedStickerIndex = i;
                stickerControlPoint = 'move';
                sticker.isDragging = true;
                sticker.offsetX = x - sticker.x;
                sticker.offsetY = y - sticker.y;
                deleteStickerBtn.disabled = false;
                
                currentStickerSize = sticker.scale * 100;
                stickerSizeSlider.value = currentStickerSize;
                stickerSizeValue.textContent = `${currentStickerSize}%`;
                
                currentStickerRotation = sticker.rotation;
                stickerRotationSlider.value = currentStickerRotation;
                stickerRotationValue.textContent = `${currentStickerRotation}°`;
                
                currentStickerOpacity = sticker.opacity;
                stickerOpacitySlider.value = currentStickerOpacity;
                stickerOpacityValue.textContent = `${currentStickerOpacity}%`;
                
                redrawCanvas();
                return;
            }
        }
        
        selectedStickerIndex = -1;
        deleteStickerBtn.disabled = true;
        redrawCanvas();
    }
}

function handleCanvasMouseMove(e) {
    const rect = editCanvas.getBoundingClientRect();
    const scaleX = editCanvas.width / rect.width;
    const scaleY = editCanvas.height / rect.height;
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
    
    if (isMosaicMode && isDrawing) {
        applyMosaic(e);
    } else if (isMosaicMode) {
        redrawCanvas();
    } else if (selectedStickerIndex >= 0) {
        const x = mouseX * scaleX;
        const y = mouseY * scaleY;
        
        const sticker = stickers[selectedStickerIndex];
        
        if (sticker.isDragging) {
            sticker.x = x - sticker.offsetX;
            sticker.y = y - sticker.offsetY;
            redrawCanvas();
        } else if (sticker.isRotating) {
            const currentAngle = Math.atan2(y - sticker.y, x - sticker.x);
            const angleDiff = (currentAngle - sticker.startAngle) * 180 / Math.PI;
            sticker.rotation = sticker.startRotation + angleDiff;
            
            currentStickerRotation = sticker.rotation;
            stickerRotationSlider.value = currentStickerRotation;
            stickerRotationValue.textContent = `${Math.round(currentStickerRotation)}°`;
            
            redrawCanvas();
        } else if (sticker.isScaling) {
            const currentDistance = Math.sqrt(Math.pow(x - sticker.x, 2) + Math.pow(y - sticker.y, 2));
            const scaleRatio = currentDistance / sticker.startDistance;
            sticker.scale = Math.max(0.1, Math.min(5, sticker.startScale * scaleRatio));
            
            currentStickerSize = sticker.scale * 100;
            stickerSizeSlider.value = currentStickerSize;
            stickerSizeValue.textContent = `${Math.round(currentStickerSize)}%`;
            
            redrawCanvas();
        }
    }
}

function handleCanvasMouseUp() {
    isDrawing = false;
    if (selectedStickerIndex >= 0) {
        const sticker = stickers[selectedStickerIndex];
        sticker.isDragging = false;
        sticker.isRotating = false;
        sticker.isScaling = false;
    }
}

function handleCanvasMouseLeave() {
    isDrawing = false;
    if (isMosaicMode) {
        redrawCanvas();
    }
    if (selectedStickerIndex >= 0) {
        const sticker = stickers[selectedStickerIndex];
        sticker.isDragging = false;
        sticker.isRotating = false;
        sticker.isScaling = false;
    }
}

function applyMosaic(e) {
    const rect = editCanvas.getBoundingClientRect();
    const scaleX = editCanvas.width / rect.width;
    const scaleY = editCanvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    const size = currentMosaicSize;
    const startX = Math.max(0, Math.floor(x - size / 2));
    const startY = Math.max(0, Math.floor(y - size / 2));
    
    const imageData = ctx.getImageData(startX, startY, size, size);
    const data = imageData.data;
    
    let r = 0, g = 0, b = 0, count = 0;
    
    for (let i = 0; i < data.length; i += 4) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
    }
    
    r = Math.floor(r / count);
    g = Math.floor(g / count);
    b = Math.floor(b / count);
    
    for (let i = 0; i < data.length; i += 4) {
        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
    }
    
    ctx.putImageData(imageData, startX, startY);
    
    if (!mosaicData) {
        mosaicData = ctx.getImageData(0, 0, editCanvas.width, editCanvas.height);
    } else {
        mosaicData = ctx.getImageData(0, 0, editCanvas.width, editCanvas.height);
    }
}

async function applyChanges() {
    if (currentImageIndex === null) return;
    
    selectedStickerIndex = -1;
    deleteStickerBtn.disabled = true;
    updateStickerLibrarySelection();
    redrawCanvas();
    
    const dataURL = editCanvas.toDataURL('image/png');
    processedImages[currentImageIndex].src = dataURL;
    
    updateResultPreview();
    closeModal();
}

function downloadCurrentImage() {
    if (currentImageIndex === null) return;
    
    selectedStickerIndex = -1;
    deleteStickerBtn.disabled = true;
    updateStickerLibrarySelection();
    redrawCanvas();
    
    const image = processedImages[currentImageIndex];
    const link = document.createElement('a');
    link.href = image.src;
    link.download = image.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadSingle(index) {
    const image = processedImages[index];
    const link = document.createElement('a');
    link.href = image.src;
    link.download = image.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function downloadAll() {
    if (processedImages.length === 0) {
        alert('没有可下载的图片！');
        return;
    }
    
    processedImages.forEach((image, index) => {
        setTimeout(() => {
            downloadSingle(index);
        }, index * 500);
    });
}

function clearAll() {
    if (uploadedImages.length > 0 || watermarkImage || processedImages.length > 0) {
        if (!confirm('确定要清空所有内容吗？')) {
            return;
        }
    }
    
    uploadedImages = [];
    watermarkImage = null;
    processedImages = [];
    currentImageIndex = null;
    currentWatermarkHeight = 6;
    currentWatermarkPosition = 0;
    currentWatermarkOpacity = 100;
    
    imageInput.value = '';
    watermarkInput.value = '';
    
    imageCount.textContent = '0';
    watermarkName.textContent = '未选择';
    
    watermarkHeightSlider.value = 6;
    heightValue.textContent = '1/6';
    watermarkHeightInput.value = 6;
    watermarkPositionSlider.value = 0;
    positionValue.textContent = '底部';
    watermarkPositionInput.value = 0;
    watermarkOpacitySlider.value = 100;
    opacityValue.textContent = '100%';
    watermarkOpacityInput.value = 100;
    updatePresetButtons();
    
    updateImagePreview();
    updateWatermarkPreview();
    updateResultPreview();
    
    downloadBtn.disabled = true;
    closeModal();
}