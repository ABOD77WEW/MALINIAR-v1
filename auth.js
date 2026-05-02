// auth.js - Handles frontend authentication logic

// --- Global Theme Init (Applies instantly to all pages) ---
(function() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
})();

const API_BASE_URL = 'http://localhost:3000'; // Added this so you can use any Live Server!

// --- Custom Toast System ---
function showToast(message, type = 'error') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `maliniar-toast ${type}`;
    
    // SVG Icons
    const icon = type === 'error' 
        ? `<svg width="24" height="24" viewBox="0 0 24 24" fill="#FF3B30"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>`
        : `<svg width="24" height="24" viewBox="0 0 24 24" fill="#23a559"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>`;

    toast.innerHTML = `${icon} <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 300); // Wait for fade-out
    }, 3000); // Show for 3 seconds
}

// --- Global Loading System ---
function showLoader() {
    let loader = document.getElementById('global-loader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'global-loader';
        loader.className = 'global-loader-overlay';
        loader.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" height="200px" width="200px" viewBox="0 0 200 200" class="pencil">
                <defs>
                    <clipPath id="pencil-eraser"><rect height="30" width="30" ry="5" rx="5"></rect></clipPath>
                </defs>
                <circle transform="rotate(-113,100,100)" stroke-linecap="round" stroke-dashoffset="439.82" stroke-dasharray="439.82 439.82" stroke-width="2" stroke="currentColor" fill="none" r="70" class="pencil__stroke"></circle>
                <g transform="translate(100,100)" class="pencil__rotate">
                    <g fill="none">
                        <circle transform="rotate(-90)" stroke-dashoffset="402" stroke-dasharray="402.12 402.12" stroke-width="30" stroke="hsl(223,90%,50%)" r="64" class="pencil__body1"></circle>
                        <circle transform="rotate(-90)" stroke-dashoffset="465" stroke-dasharray="464.96 464.96" stroke-width="10" stroke="hsl(223,90%,60%)" r="74" class="pencil__body2"></circle>
                        <circle transform="rotate(-90)" stroke-dashoffset="339" stroke-dasharray="339.29 339.29" stroke-width="10" stroke="hsl(223,90%,40%)" r="54" class="pencil__body3"></circle>
                    </g>
                    <g transform="rotate(-90) translate(49,0)" class="pencil__eraser">
                        <g class="pencil__eraser-skew">
                            <rect height="30" width="30" ry="5" rx="5" fill="hsl(223,90%,70%)"></rect>
                            <rect clip-path="url(#pencil-eraser)" height="30" width="5" fill="hsl(223,90%,60%)"></rect>
                            <rect height="20" width="30" fill="hsl(223,10%,90%)"></rect>
                            <rect height="20" width="15" fill="hsl(223,10%,70%)"></rect>
                            <rect height="20" width="5" fill="hsl(223,10%,80%)"></rect>
                            <rect height="2" width="30" y="6" fill="hsla(223,10%,10%,0.2)"></rect>
                            <rect height="2" width="30" y="13" fill="hsla(223,10%,10%,0.2)"></rect>
                        </g>
                    </g>
                    <g transform="rotate(-90) translate(49,-30)" class="pencil__point">
                        <polygon points="15 0,30 30,0 30" fill="hsl(33,90%,70%)"></polygon>
                        <polygon points="15 0,6 30,0 30" fill="hsl(33,90%,50%)"></polygon>
                        <polygon points="15 0,20 10,10 10" fill="hsl(223,10%,10%)"></polygon>
                    </g>
                </g>
            </svg>
        `;
        document.body.appendChild(loader);
    }
    // Small delay to ensure display:flex applies before opacity transition
    setTimeout(() => loader.classList.add('active'), 10);
}

function hideLoader() {
    const loader = document.getElementById('global-loader');
    if (loader) {
        loader.classList.remove('active');
        setTimeout(() => loader.remove(), 300); // Remove after fade out
    }
}

document.addEventListener('DOMContentLoaded', () => {
    updateAuthUI();

    // Register Form Handler
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const confirmPassword = document.getElementById('confirm-password').value;

            if (password !== confirmPassword) {
                showToast('Passwords do not match!', 'error');
                return;
            }

            showLoader();
            try {
                const res = await fetch(`${API_BASE_URL}/api/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });
                const data = await res.json();
                hideLoader();

                if (res.ok) {
                    localStorage.setItem('token', data.token);
                    // Redirect directly to Profile (Onboarding Forge) after Sign Up!
                    window.location.href = 'profile.html';
                } else {
                    showToast(data.error || 'Registration failed', 'error');
                }
            } catch (err) {
                hideLoader();
                console.error(err);
                showToast('Error connecting to the server. Is the Node.js server running on port 3000?', 'error');
            }
        });
    }

    // Login Form Handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            showLoader();
            try {
                const res = await fetch(`${API_BASE_URL}/api/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();
                hideLoader();

                if (res.ok) {
                    localStorage.setItem('token', data.token);
                    window.location.href = 'index.html';
                } else {
                    showToast(data.error || 'Login failed', 'error');
                }
            } catch (err) {
                hideLoader();
                console.error(err);
                showToast('Error connecting to the server. Is the Node.js server running on port 3000?', 'error');
            }
        });
    }

    // Profile Page Handler
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        loadProfileData();

        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const full_name = document.getElementById('full_name').value;
            const bio = document.getElementById('bio').value;
            
            // Because setup.html/profile.html might use global variables for these, we grab them directly or from DOM
            const avatar = typeof currentAvatar !== 'undefined' ? currentAvatar : document.getElementById('preview-avatar').src;
            const profile_font = typeof currentFont !== 'undefined' ? currentFont : 'Nunito';
            // Fallback for settings page
            const bannerInput = document.getElementById('banner-color-input') || document.getElementById('banner-color');
            const banner_color = bannerInput ? bannerInput.value : '#FF7B00';

            const token = localStorage.getItem('token');
            showLoader();
            try {
                const res = await fetch(`${API_BASE_URL}/api/profile`, {
                    method: 'PUT',
                    headers: { 
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ full_name, bio, avatar, profile_font, banner_color })
                });
                const data = await res.json();
                hideLoader();
                
                if (res.ok) {
                    showToast('Profile saved successfully!', 'success');
                    loadProfileData(); // Reload to show new data
                    
                    // If we arrived from registration, proxyForm in profile.html will handle the redirect.
                } else {
                    showToast(data.error || 'Failed to update profile', 'error');
                }
            } catch (err) {
                hideLoader();
                console.error(err);
                showToast('Error updating profile.', 'error');
            }
        });
    }
});

// Update the Navigation Bar based on Login Status
function updateAuthUI() {
    const token = localStorage.getItem('token');
    const headerActions = document.querySelector('.header-actions');
    const authContainer = document.querySelector('.auth-buttons-container');

    if (token && headerActions && authContainer) {
        // User is logged in -> Hide Auth Buttons and show Profile & Sign Out
        authContainer.style.display = 'none';

        if (!document.getElementById('profile-btn')) {
            const profileLink = document.createElement('a');
            profileLink.href = 'javascript:void(0)';
            profileLink.id = 'profile-btn';
            profileLink.className = 'nav-item';
            // Pill-shaped elegant profile button
            profileLink.style.cssText = 'cursor: pointer; text-decoration: none; background: #1e252d; color: #fff; box-shadow: 0 4px 0 #111418; padding: 6px 16px 6px 6px; display: flex; align-items: center; gap: 10px; border-radius: 30px; font-weight: 800; border: 2px solid #2b333e; transition: all 0.2s;';
            profileLink.title = "Your Profile";
            profileLink.innerHTML = `
                <img id="header-avatar" src="images/luffy.png" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover; border: 2px solid var(--accent-color);">
                <span id="header-username" style="font-size: 14px;">Loading...</span>
            `;
            
            // Fetch profile quietly to populate header (cache-busted to ensure immediate updates)
            fetch(`${API_BASE_URL}/api/profile?t=${Date.now()}`, { headers: { 'Authorization': `Bearer ${token}` } })
                .then(res => {
                    if(!res.ok) throw new Error('Invalid token');
                    return res.json();
                })
                .then(user => {
                    if(user.avatar) document.getElementById('header-avatar').src = user.avatar;
                    document.getElementById('header-username').innerText = user.full_name || user.username || 'Profile';
                    if(user.profile_font) {
                        const cleanFont = user.profile_font.replace(/['"]/g, '');
                        // Force font-family with !important to ensure no style.css rule overrides it
                        document.getElementById('header-username').style.setProperty('font-family', `"${cleanFont}", sans-serif`, 'important');
                    }
                    
                    // Add dropdown logic
                    setupProfileDropdown(profileLink, user);
                }).catch(e => {
                    console.error('Header profile fetch error:', e);
                });
            
            const logoutBtn = document.createElement('button');
            logoutBtn.id = 'logout-btn';
            logoutBtn.className = 'nav-item';
            logoutBtn.style.cssText = 'border: none; cursor: pointer; text-decoration: none; background: linear-gradient(145deg, #FF3B30, #C0392B); color: #fff; box-shadow: 0 5px 0 #922B21; padding: 10px; display: flex; align-items: center; justify-content: center; border-radius: 50%; width: 44px; height: 44px;';
            logoutBtn.title = "Sign Out";
            logoutBtn.innerHTML = `
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.58L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                </svg>
            `;

            logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('token');
                window.location.href = 'index.html';
            });

            const themeSwitch = document.getElementById('theme-switch');
            headerActions.insertBefore(profileLink, themeSwitch);
            headerActions.insertBefore(logoutBtn, themeSwitch);
        }
    }
}

// Fetch and display profile data
async function loadProfileData() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = 'login.html'; // Redirect to login if no token
        return;
    }

    showLoader();
    try {
        const res = await fetch(`${API_BASE_URL}/api/profile?t=${Date.now()}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (res.status === 401 || res.status === 403) {
            hideLoader();
            localStorage.removeItem('token');
            window.location.href = 'login.html';
            return;
        }

        const user = await res.json();
        hideLoader();
        
        // Populate inputs and preview elements if they exist
        const safeSet = (id, val, isSrc = false) => {
            const el = document.getElementById(id);
            if (el) isSrc ? el.src = val : (el.value !== undefined ? el.value = val : el.innerText = val);
        };

        safeSet('preview-username', `@${user.username}`);
        safeSet('full_name', user.full_name || '');
        safeSet('preview-name', user.full_name || 'New User');
        safeSet('bio', user.bio || '');
        safeSet('preview-bio', user.bio || 'No bio provided yet.');
        
        if (user.avatar) {
            safeSet('preview-avatar', user.avatar, true);
            if (typeof currentAvatar !== 'undefined') currentAvatar = user.avatar;
            // Highlight correct avatar button
            document.querySelectorAll('.avatar-option').forEach(img => {
                if (user.avatar.includes(img.getAttribute('src'))) {
                    img.classList.add('selected');
                } else {
                    img.classList.remove('selected');
                }
            });
        }

        if (user.profile_font) {
            if (typeof currentFont !== 'undefined') currentFont = user.profile_font;
            const previewName = document.getElementById('preview-name');
            if (previewName) previewName.style.fontFamily = user.profile_font;
            
            // Highlight correct font button
            document.querySelectorAll('.font-btn').forEach(btn => {
                // Remove formatting from both sides to compare cleanly
                const btnFont = btn.style.fontFamily.replace(/['"]/g, '');
                const userFont = user.profile_font.replace(/['"]/g, '');
                if (btnFont === userFont) {
                    btn.classList.add('selected');
                } else {
                    btn.classList.remove('selected');
                }
            });
        }

        if (user.banner_color) {
            safeSet('banner-color-input', user.banner_color);
            safeSet('banner-hex', user.banner_color);
            const previewBanner = document.getElementById('preview-banner');
            if (previewBanner) previewBanner.style.background = user.banner_color;
            
            // Highlight correct swatch
            document.querySelectorAll('.color-swatch').forEach(sw => {
                // Convert both to hex upper case for safe comparison
                const swColor = sw.style.backgroundColor; // rgb(r,g,b)
                // We'll rely on updatePreview() and manual selection since translating rgb to hex is annoying here
                // Actually, just compare hex if it's stored in a data attribute.
                // Wait, it's easier to just call updatePreview from profile.html
            });
        }
        
        // Trigger global preview update if the function exists
        if (typeof updatePreview === 'function') {
            updatePreview();
        }
    } catch (err) {
        console.error('Failed to load profile data', err);
    }
}

// Discord-style Dropdown Profile Logic
function setupProfileDropdown(parentElement, user) {
    // Ensure parent is relative
    parentElement.style.position = 'relative';
    
    let dropdown = document.getElementById('discord-profile-dropdown');
    if (!dropdown) {
        dropdown = document.createElement('div');
        dropdown.id = 'discord-profile-dropdown';
        
        const cleanFont = user.profile_font ? user.profile_font.replace(/['"]/g, '') : 'Nunito';
        
        dropdown.innerHTML = `
            <div class="d-popup-card" style="
                background: var(--surface-color, #151a21); width: 320px; border-radius: 16px; overflow: hidden;
                box-shadow: 0 25px 50px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,255,255,0.05);
                position: relative;
            ">
                <div style="height: 100px; background: ${user.banner_color || '#FF7B00'};"></div>
                
                <div style="position: relative; padding: 0 16px; margin-top: -30px; display: flex; justify-content: space-between; align-items: flex-end;">
                    <div style="position: relative;">
                        <img src="${user.avatar || 'images/luffy.png'}" style="
                            width: 60px; height: 60px; border-radius: 50%; object-fit: cover;
                            border: 5px solid var(--surface-color, #151a21); background: var(--bg-color, #090b0e);
                        ">
                        <div style="position: absolute; bottom: 2px; right: 2px; width: 16px; height: 16px; background: #23a559; border: 3px solid var(--surface-color, #151a21); border-radius: 50%;"></div>
                    </div>
                </div>

                <div style="padding: 16px;">
                    <div style="background: var(--bg-color, #090b0e); border-radius: 12px; padding: 12px; border: 1px solid rgba(255,255,255,0.02);">
                        <h2 style="font-size: 20px; font-weight: 900; color: var(--text-primary, #fff); margin-bottom: 2px; font-family: '${cleanFont}', sans-serif; word-break: break-word; line-height: 1.1;">${user.full_name || user.username || 'User'}</h2>
                        <p style="font-size: 13px; color: var(--text-secondary, #b9bbbe); font-weight: 600;">@${user.username || 'username'}</p>
                        
                        <div style="margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.05);">
                            <h4 style="font-size: 10px; text-transform: uppercase; font-weight: 900; color: var(--text-secondary, #8e9297); margin-bottom: 6px; letter-spacing: 1px;">About Me</h4>
                            <p style="color: var(--text-primary, #dcddde); font-size: 12px; font-weight: 600; line-height: 1.4; white-space: pre-wrap; max-height: 60px; overflow-y: auto; scrollbar-width: none;">${user.bio || 'No bio provided yet.'}</p>
                        </div>
                    </div>

                    <a href="profile.html" style="
                        display: flex; justify-content: center; align-items: center; gap: 8px; width: 100%; padding: 12px;
                        background: linear-gradient(145deg, #FF7B00, #FF4500); color: #fff; font-weight: 900; text-transform: uppercase;
                        border-radius: 12px; margin-top: 12px; text-decoration: none; font-size: 12px; letter-spacing: 0.5px;
                        box-shadow: 0 4px 0 #CC3700; transition: transform 0.2s, box-shadow 0.2s;
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 0 #CC3700';" 
                       onmouseout="this.style.transform='none'; this.style.boxShadow='0 4px 0 #CC3700';"
                       onmousedown="this.style.transform='translateY(4px)'; this.style.boxShadow='0 0 0 #CC3700';">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
                        Customize Identity
                    </a>
                </div>
            </div>
        `;
        
        dropdown.style.cssText = `
            position: absolute;
            top: calc(100% + 15px);
            right: 0;
            z-index: 100000;
            opacity: 0;
            visibility: hidden;
            transform: translateY(-10px) scale(0.95);
            transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            transform-origin: top right;
            pointer-events: none;
        `;
        
        // Add an invisible bridge to prevent losing hover when moving mouse from button to dropdown
        const bridge = document.createElement('div');
        bridge.style.cssText = 'position: absolute; top: -15px; left: 0; width: 100%; height: 15px;';
        dropdown.appendChild(bridge);

        parentElement.appendChild(dropdown);
    }
    
    // Hover Events
    let timeout;
    parentElement.addEventListener('mouseenter', () => {
        clearTimeout(timeout);
        dropdown.style.opacity = '1';
        dropdown.style.visibility = 'visible';
        dropdown.style.transform = 'translateY(0) scale(1)';
        dropdown.style.pointerEvents = 'auto';
    });
    
    parentElement.addEventListener('mouseleave', () => {
        timeout = setTimeout(() => {
            dropdown.style.opacity = '0';
            dropdown.style.visibility = 'hidden';
            dropdown.style.transform = 'translateY(-10px) scale(0.95)';
            dropdown.style.pointerEvents = 'none';
        }, 150); // Small delay to make it feel smoother
    });
}

