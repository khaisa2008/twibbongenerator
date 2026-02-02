
let selectedImageFile = null;

//   IMAGE PICKER (AUTO APPLY)
function openImagePicker() {
    Swal.fire({
        title: 'Add Image',
        html: `
            <div id="imageDropZone" style="
                border: 2px dashed #aaa;
                padding: 30px;
                border-radius: 12px;
                cursor: pointer;
                background: #f8f9fa;
            ">
                <p class="mb-2 fw-semibold">Drag & Drop image here</p>
                <p class="text-muted mb-2">or</p>

                <input type="file" id="imageInput"
                       accept="image/*"
                       class="form-control">

                <small class="text-muted d-block mt-2">
                    Maximum file size: <strong>10 MB</strong>
                </small>
            </div>
        `,
        showConfirmButton: false,
        showCloseButton: true,
        didOpen: () => {
            const dropZone = document.getElementById('imageDropZone');
            const input = document.getElementById('imageInput');

            dropZone.addEventListener('dragover', e => {
                e.preventDefault();
                dropZone.style.background = '#e9ecef';
            });

            dropZone.addEventListener('dragleave', () => {
                dropZone.style.background = '#f8f9fa';
            });

            dropZone.addEventListener('drop', e => {
                e.preventDefault();
                dropZone.style.background = '#f8f9fa';

                const file = e.dataTransfer.files[0];
                if (file) loadImageToCanvas(file);
            });

            input.addEventListener('change', () => {
                if (input.files[0]) loadImageToCanvas(input.files[0]);
            });
        }
    });
}

//    LOAD IMAGE TO CANVAS
function loadImageToCanvas(file) {
    if (!file.type.startsWith('image/')) {
        Swal.fire('Invalid file', 'Please select an image file.', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        Swal.fire('File too large', 'Maximum file size is 10 MB.', 'error');
        return;
    }

    selectedImageFile = file;
    document.getElementById('imageName').value = file.name;

    const reader = new FileReader();
    reader.onload = e => {
        userImage.src = e.target.result;
        scale = 1;
        offsetX = 0;
        offsetY = 0;
    };
    reader.readAsDataURL(file);

    Swal.close();
}

//    CANVAS INIT
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

let userImage = new Image();
let frameImage = new Image();

/* transform */
let scale = 1;
let offsetX = 0;
let offsetY = 0;

/* drag */
let isDragging = false;
let startX = 0;
let startY = 0;

userImage.onload = draw;
frameImage.onload = draw;

//    DRAW CANVAS
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (userImage.src) {
        const w = userImage.width * scale;
        const h = userImage.height * scale;
        const x = (canvas.width - w) / 2 + offsetX;
        const y = (canvas.height - h) / 2 + offsetY;
        ctx.drawImage(userImage, x, y, w, h);
    }

    if (frameImage.src) {
        ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
    }
}

//    DRAG IMAGE
canvas.addEventListener('mousedown', e => {
    isDragging = true;
    startX = e.offsetX - offsetX;
    startY = e.offsetY - offsetY;
});

canvas.addEventListener('mousemove', e => {
    if (!isDragging) return;
    offsetX = e.offsetX - startX;
    offsetY = e.offsetY - startY;
    draw();
});

canvas.addEventListener('mouseup', () => isDragging = false);
canvas.addEventListener('mouseleave', () => isDragging = false);

//    ZOOM IMAGE
const zoomRange = document.getElementById('zoomRange');
const zoomValue = document.getElementById('zoomValue');

zoomRange.addEventListener('input', e => {
    const prevScale = scale;
    scale = parseFloat(e.target.value);

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    offsetX = cx - ((cx - offsetX) * scale / prevScale);
    offsetY = cy - ((cy - offsetY) * scale / prevScale);

    zoomValue.textContent = Math.round(scale * 100) + '%';
    draw();
});

//    USE FRAME
function useFrame(src) {
    frameImage.src = src;
}

//    EXPORT HD
function downloadImage() {
    const size = 2000;
    const hdCanvas = document.createElement('canvas');
    hdCanvas.width = size;
    hdCanvas.height = size;

    const hctx = hdCanvas.getContext('2d');
    const ratio = size / canvas.width;

    if (userImage.src) {
        const w = userImage.width * scale * ratio;
        const h = userImage.height * scale * ratio;
        const x = (size - w) / 2 + offsetX * ratio;
        const y = (size - h) / 2 + offsetY * ratio;
        hctx.drawImage(userImage, x, y, w, h);
    }

    if (frameImage.src) {
        hctx.drawImage(frameImage, 0, 0, size, size);
    }

    const a = document.createElement('a');
    a.href = hdCanvas.toDataURL('image/png');
    a.download = 'twibbon-HD.png';
    a.click();
}

//    RESET CANVAS
function resetCanvas() {
    userImage.src = '';
    frameImage.src = '';
    scale = 1;
    offsetX = 0;
    offsetY = 0;

    selectedImageFile = null;
    document.getElementById('imageName').value = '';

    draw();
}
