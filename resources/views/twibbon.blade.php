<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<title>Twibbon Generator</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="csrf-token" content="{{ csrf_token() }}">

<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons/font/bootstrap-icons.css" rel="stylesheet">
<link rel="stylesheet" href="{{ asset('css/style.css') }}">


</head>

<body class="bg-light">
<div class="container py-4">

<h3 class="mb-4">
    <i class="bi bi-image"></i> Twibbon Generator
</h3>

    <!-- MOBILE FRAME BUTTON -->
    <button class="btn btn-primary frame-fab d-md-none" onclick="openFrameModal()">
        <i class="bi bi-plus-square"></i>
    </button>

<div class="row">
    <!-- LEFT -->
    <div class="col-md-5">
        <div class="card shadow-sm p-3">
            <label class="fw-bold mb-2">
                <i class="bi bi-plus-lg"></i> Add Image
            </label>

            <div class="input-group mb-3">
                <button class="btn btn-outline-secondary" onclick="openImagePicker()">
                    <i class="bi bi-folder2-open"></i>
                </button>
                <input type="text" id="imageName" class="form-control"
                    placeholder="There are no files here yet" readonly>
            </div>

            <canvas id="canvas" width="500" height="500"></canvas>

            <div class="mt-3">
                <div class="d-flex justify-content-between align-items-center mb-1">
                    <label class="form-label mb-0">Zoom Picture</label>
                    <small class="text-muted">
                        <span id="zoomValue">100%</span>
                    </small>
                </div>

                <input type="range"
                    min="0.2"
                    max="3"
                    step="0.01"
                    value="1"
                    id="zoomRange"
                    class="form-range">
            </div>

            <button class="btn btn-success mt-3 w-100" onclick="downloadImage()"><i class="bi bi-download"></i> Download</button>
            <button class="btn btn-outline-danger mt-2 w-100" onclick="resetCanvas()">
            <i class="bi bi-arrow-counterclockwise"></i> Reset Canvas
            </button>

        </div>
    </div>

    <!-- RIGHT -->
    <div class="col-md-7 d-none d-md-block">
        <div class="card shadow-sm p-3 mb-3">
        <label class="fw-bold mb-2"><i class="bi bi-plus-lg"></i>Add Frame</label>

        <div class="input-group mb-2">
            <button class="btn btn-outline-secondary" onclick="openFramePicker('desktop')">
                <i class="bi bi-folder2-open"></i>
            </button>
            <input type="text" id="frameNameDesktop" class="form-control" placeholder="There are no files here yet" readonly>
            <button class="btn btn-primary" onclick="uploadFrame()">
                <i class="bi bi-plus-lg"></i> Add
            </button>
        </div>

        <div class="row mt-2 g-3" id="frameList">
            @foreach(glob(public_path('frames/*.png')) as $frame)
            <div class="col-4  frame-item">
                <div class="frame-card card shadow-sm p-2 text-center">
                    <img src="{{ asset('frames/'.basename($frame)) }}" class="mb-2 frame-preview">
                    <button class="btn btn-sm btn-danger "
                        onclick="deleteFrame('{{ asset('frames/'.basename($frame)) }}', this)">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
                <div class="d-flex justify-content-center">
                    <button class="btn mt-1 btn-sm btn-success w-100 mb-1"
                        onclick="useFrame('{{ asset('frames/'.basename($frame)) }}')">
                        <i class="bi bi-check-circle"></i> Use
                    </button>
                </div>
            </div>
            @endforeach
        </div>
        <!-- PAGINATION  -->
        <nav class="mt-3">
            <ul class="pagination pagination-sm justify-content-center"
                id="framePaginationDesktop"></ul>
        </nav>
    </div>
    </div>
</div>

</div>

<div class="modal fade slide-up-modal" id="frameModal" tabindex="-1">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title">
            <i class="bi bi-collection"></i> Select Frames
        </h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
      </div>

      <div class="modal-body">
        <!-- COPY isi frameList -->
        <label class="fw-bold mb-2"><i class="bi bi-plus-lg"></i>Add Frame</label>

        <div class="input-group mb-2">
            <button class="btn btn-outline-secondary"  onclick="openFramePicker('mobile')">
                <i class="bi bi-folder2-open"></i>
            </button>
            <input type="text" id="frameNameMobile" class="form-control" placeholder="There are no files here yet" readonly>
            <button class="btn btn-primary" onclick="uploadFrame()">
                <i class="bi bi-plus-lg"></i> Add
            </button>
        </div>
        <div class="frame-scroll">
            <div class="row g-3" id="frameListMobile">
                @foreach(glob(public_path('frames/*.png')) as $frame)
                <div class="col-6 frame-item">
                    <div class="frame-card card shadow-sm p-2 text-center">
                        <img src="{{ asset('frames/'.basename($frame)) }}" class="mb-2">
                        <button class="btn btn-sm btn-danger "
                            onclick="deleteFrame('{{ asset('frames/'.basename($frame)) }}', this)">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                        <button class="btn btn-sm btn-success w-100 mt-2"
                            onclick="useFrame('{{ asset('frames/'.basename($frame)) }}')"
                            data-bs-dismiss="modal">
                            <i class="bi bi-check-circle"></i> Use
                        </button>
                </div>
                @endforeach
            </div>
        </div>
        <div class="frame-pagination">
            <nav>
                <ul class="pagination pagination-sm justify-content-center  "
                    id="framePaginationMobile"></ul>
            </nav>
        </div>
      </div>
    </div>
  </div>
</div>

<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
<script src="{{ asset('js/frame-manager.js') }}"></script>
<script src="{{ asset('js/canvas-editor.js') }}"></script>
<script src="{{ asset('js/pagination.js') }}"></script>
<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>

<script>
function openFrameModal() {
    new bootstrap.Modal(document.getElementById('frameModal')).show();
}
</script>

</body>
</html>
