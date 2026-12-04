<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\OrderStatusHistory;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class WatchStoreRelationshipsTest extends TestCase
{
    use RefreshDatabase;

    protected function beforeRefreshingDatabase(): void
    {
        $connection = DB::connection();

        $this->assertSame('sqlite', $connection->getDriverName());
        $this->assertSame(':memory:', $connection->getDatabaseName());
    }

    public function test_product_loads_its_category_brand_and_only_its_own_images(): void
    {
        $category = Category::factory()->create();
        $brand = Brand::factory()->create();
        $product = Product::factory()->for($category)->for($brand)->create(['price' => '1450000.25']);
        $later = ProductImage::factory()->for($product)->create(['sort_order' => 2]);
        $cover = ProductImage::factory()->for($product)->create(['sort_order' => 1, 'is_primary' => true]);
        ProductImage::factory()->create(['is_primary' => true]);

        $product = Product::query()->with(['category', 'brand', 'images', 'primaryImage'])->findOrFail($product->id);

        $this->assertTrue($product->category->is($category));
        $this->assertTrue($product->brand->is($brand));
        $this->assertSame([$product->id], $category->products()->pluck('id')->all());
        $this->assertSame([$product->id], $brand->products()->pluck('id')->all());
        $this->assertSame([$cover->id, $later->id], $product->images->modelKeys());
        $this->assertTrue($product->primaryImage->is($cover));
        $this->assertTrue($product->primaryImage->is_primary);
        $this->assertSame('1450000.25', $product->price);
    }

    public function test_member_cart_resolves_its_owner_and_products(): void
    {
        $member = User::factory()->create();
        $cart = Cart::factory()->for($member)->create();
        $product = Product::factory()->create();
        $item = CartItem::factory()->for($cart)->for($product)->create(['quantity' => 2]);
        CartItem::factory()->for($product)->create();

        $member = User::query()->with('cart.items.product')->findOrFail($member->id);
        $cartItem = $member->cart->items->sole();

        $this->assertTrue($member->cart->user->is($member));
        $this->assertTrue($cartItem->is($item));
        $this->assertTrue($cartItem->cart->is($cart));
        $this->assertTrue($cartItem->product->is($product));
        $this->assertSame(2, $cartItem->quantity);
        $this->assertSame(2, $product->cartItems()->count());
    }

    public function test_guest_orders_and_status_actors_use_their_own_foreign_keys(): void
    {
        $member = User::factory()->create();
        $admin = User::factory()->create(['role' => 'admin']);
        $memberOrder = Order::factory()->for($member)->create();
        $guest = Order::factory()->guest()->create();
        $product = Product::factory()->create(['price' => '1450000.25']);
        $item = OrderItem::factory()->for($guest, 'order')->for($product)->create(['quantity' => 2]);
        $initial = OrderStatusHistory::factory()->for($guest, 'order')->create(['changed_at' => now()->subMinute()]);
        $confirmed = OrderStatusHistory::factory()->for($guest, 'order')->for($admin, 'actor')->create([
            'from_status' => 'pending',
            'to_status' => 'confirmed',
            'actor_type' => 'admin',
        ]);

        $guest = Order::query()->with(['user', 'items.product', 'statusHistories.actor'])->findOrFail($guest->id);
        $guestItem = $guest->items->sole();
        $history = $guest->statusHistories;

        $this->assertNull($guest->user);
        $this->assertTrue($memberOrder->user->is($member));
        $this->assertSame([$memberOrder->id], $member->orders()->pluck('id')->all());
        $this->assertTrue($guestItem->order->is($guest));
        $this->assertTrue($guestItem->product->is($product));
        $this->assertSame([$item->id], $product->orderItems()->pluck('id')->all());
        $this->assertSame('1450000.25', $guestItem->unit_price);
        $this->assertSame('2900000.50', $guestItem->subtotal);
        $this->assertSame([$initial->id, $confirmed->id], $history->modelKeys());
        $this->assertNull($history->first()->actor);
        $this->assertTrue($history->first()->order->is($guest));
        $this->assertTrue($history->last()->actor->is($admin));
        $this->assertSame([$confirmed->id], $admin->orderStatusChanges()->pluck('id')->all());
    }
}
