
        (function() {
            'use strict';

            // ----- DOM REFS -----
            const output = document.getElementById('passwordOutput');
            const copyBtn = document.getElementById('copyBtn');
            const generateBtn = document.getElementById('generateBtn');
            const lengthSlider = document.getElementById('lengthSlider');
            const lengthDisplay = document.getElementById('lengthDisplay');
            const chkUpper = document.getElementById('chkUpper');
            const chkLower = document.getElementById('chkLower');
            const chkNumbers = document.getElementById('chkNumbers');
            const chkSymbols = document.getElementById('chkSymbols');
            const strengthFill = document.getElementById('strengthFill');
            const strengthText = document.getElementById('strengthText');

            // ----- CHARACTER SETS -----
            const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            const LOWER = 'abcdefghijklmnopqrstuvwxyz';
            const NUMBERS = '0123456789';
            const SYMBOLS = '!@#$%^&*()_+-=[]{}|;:,.<>?';

            // ----- STATE -----
            let currentPassword = '';

            // ----- HELPERS -----
            function getCharset() {
                let pool = '';
                if (chkUpper.checked) pool += UPPER;
                if (chkLower.checked) pool += LOWER;
                if (chkNumbers.checked) pool += NUMBERS;
                if (chkSymbols.checked) pool += SYMBOLS;
                return pool;
            }

            function generatePassword() {
                const pool = getCharset();
                const length = parseInt(lengthSlider.value, 10);

                if (pool.length === 0) {
                    output.textContent = 'Select at least one option';
                    output.className = 'placeholder';
                    return '';
                }

                let password = '';
                for (let i = 0; i < length; i++) {
                    const idx = Math.floor(Math.random() * pool.length);
                    password += pool[idx];
                }
                return password;
            }

            function evaluateStrength(pw) {
                if (!pw || pw.length === 0) return { score: 0, label: '—', color: '#4a5266' };

                let score = 0;
                if (pw.length >= 12) score += 1;
                if (pw.length >= 16) score += 1;
                if (/[a-z]/.test(pw)) score += 1;
                if (/[A-Z]/.test(pw)) score += 1;
                if (/[0-9]/.test(pw)) score += 1;
                if (/[^a-zA-Z0-9]/.test(pw)) score += 1;

                // Cap at 5 for display
                if (score > 5) score = 5;

                const map = {
                    0: { label: '—', color: '#4a5266', width: 0 },
                    1: { label: 'Weak', color: '#f87171', width: 20 },
                    2: { label: 'Weak', color: '#fbbf24', width: 40 },
                    3: { label: 'Medium', color: '#f59e0b', width: 60 },
                    4: { label: 'Strong', color: '#34d399', width: 80 },
                    5: { label: 'Strong', color: '#22c55e', width: 100 }
                };

                return {
                    score: score,
                    label: map[score].label,
                    color: map[score].color,
                    width: map[score].width
                };
            }

            function updateStrength(pw) {
                const result = evaluateStrength(pw);
                strengthFill.style.width = result.width + '%';
                strengthFill.style.background = result.color;
                strengthText.textContent = result.label;
                strengthText.style.color = result.color;
            }

            function refreshPassword() {
                const pw = generatePassword();
                if (pw) {
                    currentPassword = pw;
                    output.textContent = pw;
                    output.className = '';
                    updateStrength(pw);
                } else {
                    currentPassword = '';
                    output.textContent = 'Select at least one option';
                    output.className = 'placeholder';
                    updateStrength('');
                }
            }

            // ----- COPY -----
            function copyPassword() {
                const text = currentPassword;
                if (!text || text === 'Select at least one option' || text === 'Click Generate') {
                    // Briefly show feedback
                    copyBtn.textContent = '❌';
                    setTimeout(() => { copyBtn.textContent = '📋'; }, 800);
                    return;
                }

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(text)
                        .then(() => {
                            copyBtn.textContent = '✅';
                            copyBtn.classList.add('copied');
                            setTimeout(() => {
                                copyBtn.textContent = '📋';
                                copyBtn.classList.remove('copied');
                            }, 1500);
                        })
                        .catch(() => {
                            // Fallback
                            fallbackCopy(text);
                        });
                } else {
                    fallbackCopy(text);
                }
            }

            function fallbackCopy(text) {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                try {
                    document.execCommand('copy');
                    copyBtn.textContent = '✅';
                    copyBtn.classList.add('copied');
                    setTimeout(() => {
                        copyBtn.textContent = '📋';
                        copyBtn.classList.remove('copied');
                    }, 1500);
                } catch (_) {
                    copyBtn.textContent = '❌';
                    setTimeout(() => { copyBtn.textContent = '📋'; }, 800);
                }
                document.body.removeChild(ta);
            }

            // ----- LENGTH DISPLAY -----
            lengthSlider.addEventListener('input', function() {
                lengthDisplay.textContent = this.value;
                // Auto-generate on slider change (optional, but nice UX)
                refreshPassword();
            });

            // ----- CHECKBOX CHANGE -----
            document.querySelectorAll('.checks input[type="checkbox"]').forEach(cb => {
                cb.addEventListener('change', refreshPassword);
            });

            // ----- GENERATE BUTTON -----
            generateBtn.addEventListener('click', refreshPassword);

            // ----- COPY BUTTON -----
            copyBtn.addEventListener('click', copyPassword);

            // ----- INIT -----
            // Generate a default password on load
            refreshPassword();

        })();
    