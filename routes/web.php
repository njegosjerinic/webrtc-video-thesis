<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/sender', function () {
    return view('sender');
});

Route::get('/receiver', function () {
    return view('receiver');
});

Route::get('/room/{roomId}', function ($roomId) {
    return view('room', compact('roomId'));
});