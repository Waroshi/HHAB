import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';

/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',

    content: [
        './vendor/laravel/framework/src/Illuminate/Pagination/resources/views/*.blade.php',
        './storage/framework/views/*.php',
        './resources/views/**/*.blade.php',
        './resources/js/**/*.jsx',
    ],

    theme: {
        extend: {
            colors: {
                brand: {
                    50: '#e7f1eb',
                    100: '#d4e9df',
                    200: '#b6dbcc',
                    300: '#86c4ae',
                    400: '#63ad97',
                    500: '#42957f',
                    600: '#2E7D6B',
                    700: '#0F5B4E',
                    800: '#103e36',
                },
                ivory: '#F8F3E7',
                apricot: '#F4A259',
                ink: '#173B34',
                sand: '#DDD6C7',
                expense: '#a83e34',
            },
            height: {
                13: '3.25rem',
            },
            fontFamily: {
                sans: ['Figtree', ...defaultTheme.fontFamily.sans],
            },
        },
    },

    plugins: [forms],
};
