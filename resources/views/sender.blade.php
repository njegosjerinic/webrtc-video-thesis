@extends('video-layout')

@section('title', 'Slanje videa')

@section('scripts')
    @vite('resources/js/sender.js')
@endsection

@section('content')
    <p class="mt-2 text-sm leading-6 text-slate-600">Ovdje ćeš vidjeti pregled svoje kamere.</p>

    @include('measurement-timer')

    <video id="webcam" class="mt-5 aspect-4/3 w-full rounded-xl bg-slate-900 object-contain" aria-label="Pregled kamere" autoplay playsinline muted width="640" height="480"></video>

    <div class="mt-5 flex flex-wrap gap-3">
        <button id="send" type="button" class="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 disabled:opacity-50">Pokreni video</button>
        <button id="stop" type="button" disabled class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900 disabled:opacity-50">Prekini prijenos</button>
    </div>
    <p id="videoError" role="status" class="mt-3 text-sm text-red-700 empty:hidden"></p>

    <section id="videoDiagnostics" hidden class="mt-5 border-t border-slate-200 pt-5">
        <h2 class="font-semibold">Dijagnostika prijenosa</h2>
        <p data-progress class="mt-1 text-sm text-slate-600"></p>
        <div data-results hidden class="mt-3">
            <dl class="grid grid-cols-2 gap-3 sm:grid-cols-4">
                @foreach ([
                    'bitrate' => 'Prosječni bitrate',
                    'fps' => 'Prosječni FPS',
                    'loss' => 'Gubitak paketa',
                    'rtt' => 'Prosječni RTT',
                ] as $metric => $label)
                    <div class="rounded-lg bg-slate-100 p-3">
                        <dt class="text-xs text-slate-600">{{ $label }}</dt>
                        <dd data-stat="{{ $metric }}" class="mt-1 text-sm font-semibold"></dd>
                    </div>
                @endforeach
            </dl>
        </div>
    </section>
@endsection
