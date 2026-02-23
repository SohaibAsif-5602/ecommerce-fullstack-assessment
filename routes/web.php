<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| The SPA catch-all route: serves the Blade view that loads the React app.
| React Router handles all client-side navigation.
|
*/

Route::get('/{any?}', function () {
    return view('app');
})->where('any', '.*');
