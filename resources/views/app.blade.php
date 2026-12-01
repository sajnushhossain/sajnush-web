<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" class="dark">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="description" content="Sajnush Hossain — The Art of Becoming. Laravel Full-Stack Developer, 3D Web Creator & Documentary Photographer. Where Logic Meets The Shutter.">

        {{-- Dark Architectural Background Style --}}
        <style>
            html, body {
                background-color: #050505;
                color: #f5f3ef;
                margin: 0;
                padding: 0;
                overflow-x: hidden;
            }
        </style>

        <link rel="icon" type="image/x-icon" href="/favicon.ico?v=2" sizes="16x16 32x32 48x48">
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png?v=2">
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=2">
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=2">
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=2">
        <link rel="manifest" href="/site.webmanifest?v=2">
        <meta name="theme-color" content="#050505">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        <x-inertia::head>
            <title>{{ config('app.name', 'SAJNUSH — The Art of Becoming') }}</title>
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased bg-[#050505] text-bone selection:bg-[#272624] selection:text-bone">
        <x-inertia::app />
    </body>
</html>
