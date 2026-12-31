<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;

class BundleController
{
    /**
     * Return the catalog, or 304 when the client already has this version.
     */
    public function __invoke(Request $request): JsonResponse
    {
        // Sent as is: decoding to PHP arrays would turn an empty {} into [].
        $response = JsonResponse::fromJsonString(File::get(config('bundle.path')));

        $response->setEtag(md5($response->getContent()));
        $response->headers->set('Cache-Control', 'no-cache');
        $response->isNotModified($request);

        return $response;
    }
}
