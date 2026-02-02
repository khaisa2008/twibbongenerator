<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Intervention\Image\ImageManager;
use Intervention\Image\Drivers\Gd\Driver;


Route::get('/', function () {
    return view('twibbon');
});

Route::post('/frame/upload', function (Request $request) {

    try {

        // 🔍 LOG REQUEST AWAL (DEBUG)
        logger()->info('RAW REQUEST FILES', [
            'all_files' => $request->allFiles(),
            'files'     => $request->files->all(),
            'post'      => $request->all(),
        ]);

        // ❌ FILE TIDAK TERKIRIM
        if (!$request->hasFile('frame')) {
            return response()->json([
                'success' => false,
                'message' => 'File tidak ditemukan',
                'debug'   => $request->files->all(),
            ], 400);
        }

        $file = $request->file('frame');

        // ❌ FILE INVALID
        if (!$file->isValid()) {
            throw new Exception('File upload tidak valid');
        }

        // 🔍 LOG DETAIL FILE
        logger()->info('FRAME DEBUG', [
            'name'  => $file->getClientOriginalName(),
            'mime'  => $file->getMimeType(),
            'ext'   => $file->getClientOriginalExtension(),
            'size'  => $file->getSize(),
        ]);

        // ❌ VALIDASI EXTENSION MANUAL (PNG SAJA)
        if (strtolower($file->getClientOriginalExtension()) !== 'png') {
            throw new Exception('File bukan PNG');
        }

        // ❌ VALIDASI SIZE (10MB)
        if ($file->getSize() > 10 * 1024 * 1024) {
            throw new Exception('Ukuran file melebihi 10MB');
        }

        // 📁 PASTIKAN FOLDER ADA & WRITABLE
        $framePath = public_path('frames');

        if (!File::exists($framePath)) {
            File::makeDirectory($framePath, 0755, true);
        }

        if (!is_writable($framePath)) {
            throw new Exception('Folder frames tidak writable');
        }

        // 🧾 NAMA FILE AMAN
        $filename = time() . '_' . preg_replace(
            '/[^a-zA-Z0-9._-]/',
            '_',
            $file->getClientOriginalName()
        );

        // 🚀 PINDAHKAN FILE
        $file->move($framePath, $filename);

        // ✅ RESPONSE SUKSES
        return response()->json([
            'success' => true,
            'path'    => asset('frames/' . $filename),
        ]);

    } catch (\Throwable $e) {

        // ❌ LOG ERROR DETAIL
        logger()->error('FRAME UPLOAD ERROR', [
            'message' => $e->getMessage(),
            'trace'   => $e->getTraceAsString(),
        ]);

        return response()->json([
            'success' => false,
            'message' => $e->getMessage(),
        ], 500);
    }
});

Route::delete('/frame/delete', function (Request $request) {

    $request->validate([
        'path' => 'required|string',
    ]);

    $filePath = public_path('frames/' . basename($request->path));

    if (File::exists($filePath)) {
        File::delete($filePath);
    }

    return response()->json([
        'success' => true,
    ]);
});
