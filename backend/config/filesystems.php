<?php

return [

    // Keep Laravel from exposing storage/ over HTTP: this API only reads the catalog.
    'disks' => [
        'local' => [
            'driver' => 'local',
            'root' => storage_path('app/private'),
            'serve' => false,
        ],
    ],

];
