<?php

return [

    /*
    | The catalog the storefront is built from. It is the same file the
    | frontend bundles as its offline copy, so there is one source of truth.
    */
    'path' => env('BUNDLE_PATH', base_path('../src/data/bundle.json')),

];
