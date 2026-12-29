<?php

namespace Tests\Feature;

use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class LandingPageTest extends TestCase
{
    public function test_landing_page_renders_with_required_props(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Landing')
            ->has('brand')
            ->has('bakeryHighlights', 3)
            ->has('bestSellers', 4)
            ->has('articles', 3)
            ->has('reviews', 3)
        );
    }
}
