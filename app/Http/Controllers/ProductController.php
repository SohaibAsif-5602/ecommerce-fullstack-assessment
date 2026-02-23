<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ProductController extends Controller
{
    /**
     * Return a paginated list of products.
     * Optional query params: search, category
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = Product::query();

        if ($request->filled('search')) {
            $query->search($request->input('search'));
        }

        if ($request->filled('category')) {
            $query->byCategory($request->input('category'));
        }

        $products = $query->latest()->paginate(12);

        return ProductResource::collection($products);
    }

    /**
     * Return a single product's details.
     */
    public function show(Product $product): ProductResource
    {
        return new ProductResource($product);
    }
}
