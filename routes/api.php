<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Events\WebRTCSignal;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('/signal', function (Request $request) {
    $signal = new WebRTCSignal($request->roomId, $request->senderId, $request->only('sessionId', 'receiverId', 'offer', 'answer', 'candidate', 'stop'));
    event($signal);
});




