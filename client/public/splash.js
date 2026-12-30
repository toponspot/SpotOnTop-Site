(function () {
    // Skip the animation only for visitors who prefer reduced motion.
    try {
        if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    } catch (e) { }
    // The team's admin screens are a work tool, not the public site: no intro animation there.
    if (/^\/admin(\/|$)/.test(location.pathname)) return;

    var s = document.createElement('div');
    s.id = 'sot-splash';
    s.setAttribute('role', 'status');
    s.setAttribute('aria-label', 'Loading');
    // The app icon from the logo pack, in pieces so the bars can rise and the dot can drop.
    var dark = document.documentElement.classList.contains('dark');
    if (dark) s.className = 'is-dark';
    s.innerHTML =
        '<svg class="sot-logo" viewBox="0 0 100 100" aria-hidden="true">' +
        '<path fill="#D9231E" d="M100.00,50.00 L99.98,63.69 L99.94,68.06 L99.86,71.23 L99.75,73.81 L99.61,76.01 L99.44,77.94 L99.24,79.68 L99.01,81.26 L98.74,82.71 L98.44,84.05 L98.11,85.30 L97.74,86.46 L97.35,87.55 L96.91,88.57 L96.44,89.52 L95.94,90.43 L95.39,91.27 L94.81,92.07 L94.19,92.82 L93.53,93.53 L92.82,94.19 L92.07,94.81 L91.27,95.39 L90.43,95.94 L89.52,96.44 L88.57,96.91 L87.55,97.35 L86.46,97.74 L85.30,98.11 L84.05,98.44 L82.71,98.74 L81.26,99.01 L79.68,99.24 L77.94,99.44 L76.01,99.61 L73.81,99.75 L71.23,99.86 L68.06,99.94 L63.69,99.98 L50.00,100.00 L36.31,99.98 L31.94,99.94 L28.77,99.86 L26.19,99.75 L23.99,99.61 L22.06,99.44 L20.32,99.24 L18.74,99.01 L17.29,98.74 L15.95,98.44 L14.70,98.11 L13.54,97.74 L12.45,97.35 L11.43,96.91 L10.48,96.44 L9.57,95.94 L8.73,95.39 L7.93,94.81 L7.18,94.19 L6.47,93.53 L5.81,92.82 L5.19,92.07 L4.61,91.27 L4.06,90.43 L3.56,89.52 L3.09,88.57 L2.65,87.55 L2.26,86.46 L1.89,85.30 L1.56,84.05 L1.26,82.71 L0.99,81.26 L0.76,79.68 L0.56,77.94 L0.39,76.01 L0.25,73.81 L0.14,71.23 L0.06,68.06 L0.02,63.69 L0.00,50.00 L0.02,36.31 L0.06,31.94 L0.14,28.77 L0.25,26.19 L0.39,23.99 L0.56,22.06 L0.76,20.32 L0.99,18.74 L1.26,17.29 L1.56,15.95 L1.89,14.70 L2.26,13.54 L2.65,12.45 L3.09,11.43 L3.56,10.48 L4.06,9.57 L4.61,8.73 L5.19,7.93 L5.81,7.18 L6.47,6.47 L7.18,5.81 L7.93,5.19 L8.73,4.61 L9.57,4.06 L10.48,3.56 L11.43,3.09 L12.45,2.65 L13.54,2.26 L14.70,1.89 L15.95,1.56 L17.29,1.26 L18.74,0.99 L20.32,0.76 L22.06,0.56 L23.99,0.39 L26.19,0.25 L28.77,0.14 L31.94,0.06 L36.31,0.02 L50.00,0.00 L63.69,0.02 L68.06,0.06 L71.23,0.14 L73.81,0.25 L76.01,0.39 L77.94,0.56 L79.68,0.76 L81.26,0.99 L82.71,1.26 L84.05,1.56 L85.30,1.89 L86.46,2.26 L87.55,2.65 L88.57,3.09 L89.52,3.56 L90.43,4.06 L91.27,4.61 L92.07,5.19 L92.82,5.81 L93.53,6.47 L94.19,7.18 L94.81,7.93 L95.39,8.73 L95.94,9.57 L96.44,10.48 L96.91,11.43 L97.35,12.45 L97.74,13.54 L98.11,14.70 L98.44,15.95 L98.74,17.29 L99.01,18.74 L99.24,20.32 L99.44,22.06 L99.61,23.99 L99.75,26.19 L99.86,28.77 L99.94,31.94 L99.98,36.31Z"/>' +
        '<g fill="#fff"><rect x="20.5" y="65" width="15" height="19" rx="3.6"/><rect x="42.5" y="53" width="15" height="31" rx="3.6"/><rect x="64.5" y="39" width="15" height="45" rx="3.6"/></g>' +
        '<circle class="sot-dot" cx="72" cy="23.6" r="8.2" fill="#FFC800"/></svg>' +
        '<img class="sot-name" src="/brand/wordmark-' + (dark ? 'dark' : 'light') + '.svg" width="326" height="68" alt="Spot On Top">' +
        '<div class="sot-bar"><b></b></div>' +
        '<div class="sot-tag">Be seen on top</div>';
    document.body.prepend(s);

    // MIN = minimum time (ms) the splash stays up so the logo can finish drawing.
    var t0 = performance.now(), MIN = 1200;
    var finished = false;

    // Wait for two painted frames so the page behind is settled before we fade.
    function afterPaint(fn) {
        requestAnimationFrame(function () { requestAnimationFrame(fn); });
    }

    function finish() {
        if (finished) return;
        finished = true;
        var wait = Math.max(0, MIN - (performance.now() - t0));
        setTimeout(function () {
            s.classList.add('ready');
            setTimeout(function () {
                afterPaint(function () {
                    s.classList.add('done');
                    s.addEventListener('transitionend', function (e) {
                        if (e.target === s) s.remove();
                    });
                    setTimeout(function () { s.remove(); }, 800); // fallback
                });
            }, 500);
        }, wait);
    }

    if (document.readyState === 'complete') afterPaint(finish);
    else addEventListener('load', function () { afterPaint(finish); });

    // Safety: never block the site for more than 6 seconds.
    setTimeout(finish, 6000);
})();