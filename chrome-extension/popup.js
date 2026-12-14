document.addEventListener("DOMContentLoaded", function () {
    const loader = document.getElementById('loading');
    const iframe = document.getElementById('app-frame');

    const hideLoader = () => {
        setTimeout(() => {
            if (loader) loader.classList.add('hidden');
        }, 500);
    };

    // Listen for iframe load
    iframe.addEventListener('load', hideLoader);

    // Fallback: If network is slow or event misses, always hide loader after 3 seconds
    setTimeout(hideLoader, 3000);
});