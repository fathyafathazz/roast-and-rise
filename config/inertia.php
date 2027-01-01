<?php

return [

    // Folder halaman memakai huruf "P" besar. Linux (CI/server) membedakan huruf besar dan kecil.
    'pages' => [
        'ensure_pages_exist' => false,
        'paths' => [resource_path('js/Pages')],
        'extensions' => ['js', 'jsx'],
    ],

];
