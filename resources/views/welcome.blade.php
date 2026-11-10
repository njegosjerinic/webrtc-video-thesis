@extends('video-layout')

@section('title', 'Video prijenos')

@section('content')
    <p class="mt-2 text-sm leading-6 text-slate-600">Otvori sobu za slanje i gledanje videa uživo.</p>

    <a href="{{ url('/room/' . \Illuminate\Support\Str::random(12)) }}" class="mt-6 inline-flex rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900">Otvori sobu</a>
@endsection
