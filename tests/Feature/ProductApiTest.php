<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_list_products(): void
    {
        Product::factory()->count(5)->create();

        $response = $this->getJson('/api/v1/products');

        $response->assertOk()
                 ->assertJsonStructure([
                     'data' => [['id', 'name', 'price', 'stock']],
                     'meta',
                     'links',
                 ]);
    }

    public function test_can_filter_products_by_search(): void
    {
        Product::factory()->create(['name' => 'Unique Gadget']);
        Product::factory()->count(3)->create();

        $response = $this->getJson('/api/v1/products?search=Unique');

        $response->assertOk();
        $this->assertCount(1, $response->json('data'));
    }

    public function test_can_get_single_product(): void
    {
        $product = Product::factory()->create();

        $this->getJson("/api/v1/products/{$product->id}")
             ->assertOk()
             ->assertJsonPath('data.id', $product->id);
    }

    public function test_returns_404_for_missing_product(): void
    {
        $this->getJson('/api/v1/products/99999')
             ->assertNotFound();
    }
}
