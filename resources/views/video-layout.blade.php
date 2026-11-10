<!doctype html>
<html lang="bs">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>@yield('title') · Video demo</title>

        @fonts
        @vite('resources/css/app.css')
        @yield('scripts')
    </head>
    <body class="min-h-screen bg-slate-100 font-sans text-slate-900">
        <div class="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
            <header class="mb-5">
                <a href="{{ url('/') }}" class="rounded text-sm font-semibold text-slate-700 hover:text-slate-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-slate-900">Video demo</a>
            </header>

            <main class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
                <h1 class="text-2xl font-semibold tracking-tight sm:text-3xl">@yield('title')</h1>
                @yield('content')
            </main>
        </div>
    </body>
</html>
