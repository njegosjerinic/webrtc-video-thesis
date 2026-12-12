@extends('video-layout')

@section('title', 'Gledanje videa')

@section('scripts')
    @vite('resources/js/receiver.js')
@endsection

@section('content')
    <p id="receiverStatus" role="status" class="mt-2 text-sm leading-6 text-slate-600">Spajanje na sobu…</p>

    @include('measurement-timer')

    <video id="streamDisplay" class="mt-5 aspect-4/3 w-full rounded-xl bg-slate-900 object-contain" aria-label="Primljeni video" autoplay playsinline muted controls></video>
@endsection
