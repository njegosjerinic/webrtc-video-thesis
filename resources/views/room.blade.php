@extends('video-layout')

@section('title', 'Video soba')

@section('content')
    <p class="mt-2 text-sm leading-6 text-slate-600">Otvori „Gledaj video” u drugoj kartici prije pokretanja prijenosa.</p>

    <div class="mt-6 flex flex-wrap gap-3">
        <a href="{{ url('/sender', [], false).'?'.http_build_query(['room' => $roomId]) }}" class="inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900">Šalji video</a>
        <a href="{{ url('/receiver', [], false).'?'.http_build_query(['room' => $roomId]) }}" target="_blank" class="inline-flex rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900">Gledaj video</a>
    </div>
@endsection
