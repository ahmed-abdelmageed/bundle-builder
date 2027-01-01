<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class BundleController
{
    public function __invoke(Request $request): JsonResponse
    {
        // Return the raw file, decoding would turn {} into [].
        $response = JsonResponse::fromJsonString(File::get(config('bundle.path')));

        $response->setEtag(md5($response->getContent()));
        $response->headers->set('Cache-Control', 'no-cache');
        $response->isNotModified($request);

        return $response;
    }
}
