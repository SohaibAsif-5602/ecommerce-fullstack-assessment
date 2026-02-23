<?php

namespace Tests\Feature;

use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    private function validPayload(array $items): array
    {
        return [
            'customer_name'    => 'Jane Doe',
            'customer_email'   => 'jane@example.com',
            'shipping_address' => '123 Main St, Springfield',
            'items'            => $items,
        ];
    }

    public function test_can_place_an_order(): void
    {
        $product = Product::factory()->create(['price' => 50.00, 'stock' => 10]);

        $payload = $this->validPayload([
            ['product_id' => $product->id, 'quantity' => 2],
        ]);

        $response = $this->postJson('/api/v1/orders', $payload);

        $response->assertCreated()
                 ->assertJsonPath('data.total_amount', 100.0)
                 ->assertJsonPath('data.status', 'pending');

        // Stock decremented
        $this->assertDatabaseHas('products', ['id' => $product->id, 'stock' => 8]);
        $this->assertDatabaseCount('order_items', 1);
    }

    public function test_order_fails_with_empty_cart(): void
    {
        $this->postJson('/api/v1/orders', $this->validPayload([]))
             ->assertUnprocessable()
             ->assertJsonValidationErrorFor('items');
    }

    public function test_order_fails_when_stock_insufficient(): void
    {
        $product = Product::factory()->outOfStock()->create();

        $payload = $this->validPayload([
            ['product_id' => $product->id, 'quantity' => 1],
        ]);

        $this->postJson('/api/v1/orders', $payload)
             ->assertUnprocessable();
    }

    public function test_order_fails_with_invalid_email(): void
    {
        $product = Product::factory()->create(['stock' => 5]);

        $payload = array_merge(
            $this->validPayload([['product_id' => $product->id, 'quantity' => 1]]),
            ['customer_email' => 'not-an-email']
        );

        $this->postJson('/api/v1/orders', $payload)
             ->assertUnprocessable()
             ->assertJsonValidationErrorFor('customer_email');
    }

    public function test_can_retrieve_an_order(): void
    {
        $product = Product::factory()->create(['stock' => 5]);

        $createResponse = $this->postJson('/api/v1/orders', $this->validPayload([
            ['product_id' => $product->id, 'quantity' => 1],
        ]));

        $orderId = $createResponse->json('data.id');

        $this->getJson("/api/v1/orders/{$orderId}")
             ->assertOk()
             ->assertJsonPath('data.id', $orderId);
    }
}
