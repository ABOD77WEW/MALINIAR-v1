document.addEventListener('DOMContentLoaded', () => {
    // Theme Toggle Logic (Animated Switch)
    const themeCheckbox = document.getElementById('checkbox');
    const htmlElement = document.documentElement;

    // Check for saved theme in localStorage or default to dark
    const savedTheme = localStorage.getItem('maliniar-theme') || 'dark';
    htmlElement.setAttribute('data-theme', savedTheme);
    
    // Set checkbox state (if light, checked=true; if dark, checked=false)
    // Note: Based on the provided CSS, 'checked' is the light mode (blue with clouds)
    themeCheckbox.checked = (savedTheme === 'light');

    themeCheckbox.addEventListener('change', () => {
        const newTheme = themeCheckbox.checked ? 'light' : 'dark';
        htmlElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('maliniar-theme', newTheme);
    });

    // Bottom Navigation Logic
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active class from all
            navItems.forEach(nav => nav.classList.remove('active'));
            // Add to clicked
            item.classList.add('active');
            
            // Here you would typically handle tab switching logic,
            // e.g., hiding/showing sections based on data-tab value.
            const tabName = item.getAttribute('data-tab');
            console.log('Switched to tab:', tabName);
            
            // Add a little pop animation to the clicked item
            const svg = item.querySelector('svg');
            svg.style.transform = 'scale(0.8)';
            setTimeout(() => {
                svg.style.transform = ''; // reset to let CSS take over
            }, 150);
        });
    });

    // Button click effect (haptic feedback simulation)
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Optional: integration with navigator.vibrate if available
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }
        });
    });
});
