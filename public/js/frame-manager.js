//    FRAME MANAGER

let selectedFrameFile = null;
let frameContext = 'desktop'; // default

//   OPEN FRAME PICKER
function openFramePicker(context = 'desktop') {
    frameContext = context;

    Swal.fire({
        title: 'Pilih Frame PNG',
        html: `
            <div id="dropZone" style="
                border: 2px dashed #aaa;
                padding: 30px;
                border-radius: 12px;
                cursor: pointer;
                background: #f8f9fa;
            ">
                <p class="mb-2">Drag & Drop file PNG here</p>
                <p class="text-muted mb-2">or</p>
                <input type="file" id="frameInput" accept=".png" class="form-control">
                <small class="text-muted d-block mt-2">
                    Maximum file size: <strong>10 MB</strong>
                </small>
            </div>
        `,
        showConfirmButton: false,
        didOpen: () => {
            const dropZone = document.getElementById('dropZone');
            const input = document.getElementById('frameInput');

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
                handleFrameFile(e.dataTransfer.files[0]);
                Swal.close();
            });

            input.addEventListener('change', () => {
                handleFrameFile(input.files[0]);
                Swal.close();
            });
        }
    });
}

//   HANDLE FILE
function handleFrameFile(file) {
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.png')) {
        Swal.fire('Error', 'File harus PNG', 'error');
        return;
    }

    if (file.size > 10 * 1024 * 1024) {
        Swal.fire('Error', 'Ukuran > 10MB', 'error');
        return;
    }

    selectedFrameFile = file;

    const inputId =
        frameContext === 'mobile'
            ? 'frameNameMobile'
            : 'frameNameDesktop';

    const input = document.getElementById(inputId);
    if (input) {
        input.value = file.name;
    }
}


function createFrameItem(path, isMobile = false) {
    const col = document.createElement('div');
    col.className = isMobile
        ? 'col-6 frame-item'
        : 'col-4 frame-item';

    col.innerHTML = `
        <div class="frame-card card shadow-sm p-2 text-center">
            <img src="${path}?v=${Date.now()}" class="mb-2 img-fluid">
            <button class="btn btn-sm btn-danger"
                onclick="deleteFrame('${path}', this)">
                <i class="bi bi-trash"></i>
            </button>
        </div>
        <button class="btn btn-sm btn-success w-100 mt-2"
            onclick="useFrame('${path}')"
            ${isMobile ? 'data-bs-dismiss="modal"' : ''}>
            <i class="bi bi-check-circle"></i> Use
        </button>
    `;

    return col;
}

//    UPLOAD FRAME
function uploadFrame() {
    if (!selectedFrameFile) {
        Swal.fire('Oops', 'Pilih frame terlebih dahulu', 'warning');
        return;
    }

    const formData = new FormData();
    formData.append('frame', selectedFrameFile);

    fetch('/frame/upload', {
        method: 'POST',
        headers: {
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
        },
        body: formData
    })
    .then(res => res.json())
    .then(data => {
        if (!data.success || !data.path) throw data;

        // ➕ DESKTOP
        document.getElementById('frameList')
            .appendChild(createFrameItem(data.path, false));

        // ➕ MOBILE
        document.getElementById('frameListMobile')
            .appendChild(createFrameItem(data.path, true));

        // 🔁 REFRESH PAGINATION
        desktopPagination.goLast();
        mobilePagination.goLast();
        
        // RESET STATE
        selectedFrameFile = null;

        // reset desktop
        const desktopInput = document.getElementById('frameNameDesktop');
        if (desktopInput) desktopInput.value = '';

        // reset mobile
        const mobileInput = document.getElementById('frameNameMobile');
        if (mobileInput) mobileInput.value = '';

        Swal.fire('Berhasil', 'Frame berhasil diupload', 'success');
    })
    .catch(err => {
        Swal.fire('Upload gagal', err.message || 'Server error', 'error');
    });
}

//    DELETE FRAME
function deleteFrame(path, btn) {
    Swal.fire({
        title: 'Hapus frame?',
        text: 'Frame akan dihapus permanen',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Ya, hapus'
    }).then(result => {
        if (!result.isConfirmed) return;

        fetch('/frame/delete', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content
            },
            body: JSON.stringify({ path })
        })
        .then(res => res.json())
        .then(data => {
            if (!data.success) return;

            // ❌ HAPUS DI DESKTOP
            document.querySelectorAll(`#frameList img[src*="${path}"]`)
                .forEach(img => img.closest('.frame-item')?.remove());

            // ❌ HAPUS DI MOBILE
            document.querySelectorAll(`#frameListMobile img[src*="${path}"]`)
                .forEach(img => img.closest('.frame-item')?.remove());

            // 🔁 REFRESH PAGINATION
            desktopPagination.refresh();
            mobilePagination.refresh();

            Swal.fire('Terhapus!', 'Frame berhasil dihapus', 'success');
        });
    });
}
