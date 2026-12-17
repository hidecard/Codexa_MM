<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        // The CI backend job does not build frontend assets, so
        // public/build/manifest.json does not exist there. Without
        // this, every full-page request fails with "Vite manifest
        // not found" in CI while passing locally (where a stale
        // local build masks the problem).
        $this->withoutVite();
    }
}
