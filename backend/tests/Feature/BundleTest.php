<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\File;
use Tests\TestCase;

class BundleTest extends TestCase
{
    public function test_it_serves_the_catalog_unchanged(): void
    {
        $response = $this->get('/api/bundle')->assertOk();

        $response->assertHeader('Content-Type', 'application/json');
        $this->assertSame(File::get(config('bundle.path')), $response->getContent());
        $response->assertJsonPath('products.0.id', 'cam-v4');
    }

    public function test_it_answers_304_when_the_catalog_has_not_changed(): void
    {
        $etag = $this->get('/api/bundle')->headers->get('ETag');

        $this->get('/api/bundle', ['If-None-Match' => $etag])->assertStatus(304);
    }

    public function test_it_returns_a_json_error_when_the_catalog_is_missing(): void
    {
        config(['bundle.path' => '/nowhere/bundle.json']);

        $this->get('/api/bundle')->assertStatus(500)->assertJsonStructure(['message']);
    }
}
