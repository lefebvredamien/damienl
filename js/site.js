(function () {
    if (location.protocol !== 'file:' && /\.html?$/i.test(location.pathname)) {
        var cleanPath = location.pathname.replace(/\/index\.html?$/i, '').replace(/\.html?$/i, '');
        if (cleanPath === '' || cleanPath === '/index') cleanPath = '/';
        if (cleanPath !== location.pathname) {
            location.replace(cleanPath + location.search + location.hash);
            return;
        }
    }

    function getPassword() {
        return String.fromCharCode(77, 111, 110, 97, 99, 111);
    }

    function openProtected(link, message) {
        return function (e) {
            e.preventDefault();
            e.stopPropagation();
            const password = prompt(message);
            if (password === null) return;
            if (password !== getPassword()) {
                alert('Incorrect password. Please try again.');
                return;
            }
            window.open(link, '_blank', 'noopener');
        };
    }

    function filePrefix() {
        const path = decodeURIComponent(location.pathname).replace(/\\/g, '/').toLowerCase();
        const markers = ['/books/', '/predictions/', '/pages/', '/archive/'];
        let best = -1;
        markers.forEach(function (marker) {
            const index = path.lastIndexOf(marker);
            if (index > best) best = index;
        });
        if (best === -1) return '';
        const depth = path.slice(best).split('/').length - 2;
        if (depth < 1) return '';
        return new Array(depth + 1).join('../');
    }

    function fileTarget(clean) {
        const key = clean.replace(/\/+$/, '');
        if (key === '' || key === 'index.html') return 'index.html';
        if (/\.[a-z0-9]+$/i.test(key)) return clean;
        if (key.indexOf('/') === -1) return key + '.html';
        return key + '/index.html';
    }

    function sitePath(path) {
        if (!path || path.charAt(0) !== '/' || location.protocol !== 'file:') return path;
        const hashAt = path.indexOf('#');
        const route = hashAt === -1 ? path : path.slice(0, hashAt);
        const hash = hashAt === -1 ? '' : path.slice(hashAt);
        return filePrefix() + fileTarget(route.replace(/^\/+/, '')) + hash;
    }

    function bookById(id) {
        if (typeof siteContent === 'undefined' || !siteContent.books) return null;
        return siteContent.books.find(function (book) { return book.id === id; }) || null;
    }

    function text(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
    }

    function attr(value) {
        return text(value).replace(/"/g, '&quot;');
    }

    function paragraphs(value) {
        if (!value) return '';
        const items = Array.isArray(value) ? value : [value];
        return items.map(function (sentence) { return '<p>' + sentence + '</p>'; }).join('');
    }

    function languageFlag(language) {
        if (language !== 'France') return '';
        return '<svg class="book-flag" viewBox="0 0 3 2" role="img" aria-label="France">' +
            '<rect width="1" height="2" fill="#0055A4"/>' +
            '<rect x="1" width="1" height="2" fill="#FFFFFF"/>' +
            '<rect x="2" width="1" height="2" fill="#EF4135"/>' +
            '</svg>';
    }

    function render() {
        document.querySelectorAll('[data-content="author-name"]').forEach(function (el) {
            if (siteContent.author.name) el.textContent = siteContent.author.name;
        });

        document.querySelectorAll('[data-content="author-photo"]').forEach(function (el) {
            if (siteContent.author.profileImage) {
                el.src = sitePath(siteContent.author.profileImage);
                el.alt = siteContent.author.name;
            } else {
                el.style.display = 'none';
            }
        });

        const citiesStage = document.getElementById('cities-stage');
        if (citiesStage && siteContent.author.cities) {
            const rowGroups = [[0, 1], [2, 3, 4]];
            citiesStage.innerHTML = rowGroups.map(function (indexes) {
                return '<div class="city-row">' + indexes.map(function (index) {
                    const city = siteContent.author.cities[index];
                    if (!city) return '';
                    const years = city.years ? '<span class="city-years">' + city.years + '</span>' : '';
                    const favoriteLabels = { restaurant: 'Favorite restaurant', run: 'Favorite run', museum: 'Favorite museum' };
                    const favorites = city.favorites
                        ? '<div class="city-favorites">' + ['restaurant', 'run', 'museum'].map(function (key) {
                            if (!city.favorites[key]) return '';
                            return '<p class="city-fav"><span class="city-fav-label">' + favoriteLabels[key] + '</span>' + text(city.favorites[key]) + '</p>';
                        }).join('') + '</div>'
                        : '';
                    const blurb = (city.blurb || favorites)
                        ? '<div class="city-blurb">' +
                            (city.blurb ? '<p class="city-blurb-line">' + text(city.blurb) + '</p>' : '') +
                            favorites +
                          '</div>'
                        : '';
                    return '<div class="city-panel" data-city="' + index + '">' +
                        '<img src="' + sitePath(city.image) + '" alt="' + city.name + '" onerror="this.style.opacity=\'0\'">' +
                        blurb +
                        '<div class="city-meta">' +
                        '<span class="city-name">' + city.name + '</span>' +
                        years +
                        '</div></div>';
                }).join('') + '</div>';
            }).join('');
        }

        const predictionsBlurb = document.getElementById('predictions-blurb');
        if (predictionsBlurb && siteContent.predictions) {
            predictionsBlurb.innerHTML = paragraphs(siteContent.predictions.description);
        }

        const booksList = document.getElementById('books-list');
        if (booksList) {
            const readLabel = function (minutes) {
                const nearestHour = Math.round(minutes / 60);
                if (nearestHour >= 1 && Math.abs(minutes - nearestHour * 60) <= 15) {
                    return '~' + nearestHour + 'h read';
                }
                const rounded = Math.max(5, Math.round(minutes / 5) * 5);
                return '~' + rounded + ' min read';
            };
            const coversOnly = siteContent.coversOnly === true;
            booksList.innerHTML = siteContent.books.map(function (book) {
                const hasCover = book.coverImage !== null && book.coverImage !== undefined;
                const coverClass = hasCover ? 'book-cover' : 'book-cover coming-soon-cover';
                const coverLabel = book.series ? book.series + ', ' + book.title : book.title;
                const cover = hasCover
                    ? '<button type="button" class="book-cover-button" aria-label="Enlarge ' + attr(coverLabel) + '">' +
                        '<img src="' + attr(sitePath(book.coverImage)) + '" alt="' + attr(coverLabel) + '" onerror="this.style.display=\'none\';">' +
                        '</button>'
                    : '<div class="coming-soon">Coming Soon</div>';
                const bookObject = coversOnly
                    ? '<div class="book-stage book-stage-flat">' +
                        '<div class="' + coverClass + ' book-cover-flat">' + cover + '</div></div>'
                    : '<div class="book-stage">' +
                        '<div class="' + coverClass + '">' +
                        '<div class="book-back" aria-hidden="true"></div>' +
                        '<div class="book-spine" aria-hidden="true"></div>' +
                        '<div class="book-pages" aria-hidden="true"></div>' +
                        '<div class="book-top" aria-hidden="true"></div>' +
                        '<div class="book-front">' + cover + '</div>' +
                        '</div></div>';
                const kindleFile = hasCover ? (book.epubLink || book.pdfLink || '') : '';
                const stepsId = 'kindle-steps-' + book.id;
                const pdf = book.pdfLink && hasCover
                    ? '<a href="#" class="pdf-link" data-pdf="' + attr(book.pdfLink) + '">' +
                        '<svg class="pdf-lock" viewBox="0 0 16 16" aria-hidden="true">' +
                        '<rect x="3.2" y="7" width="9.6" height="6.6" rx="1" fill="none" stroke="currentColor" stroke-width="1.4"/>' +
                        '<path d="M5.3 7V5.1a2.7 2.7 0 0 1 5.4 0V7" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
                        '</svg>Read PDF</a>'
                    : '';
                const kindle = kindleFile
                    ? '<button type="button" class="pdf-link kindle-link" aria-expanded="false" aria-controls="' + stepsId + '">Send to Kindle</button>'
                    : '';
                const steps = kindleFile
                    ? '<div class="kindle-steps" id="' + stepsId + '" hidden>' +
                        '<ol>' +
                        '<li>' + (book.epubLink ? 'Download the EPUB file' : 'Download the PDF file') + '</li>' +
                        '<li>Open <a href="https://www.amazon.com/sendtokindle" target="_blank" rel="noopener">Amazon\'s Send to Kindle page</a> and drop the file in</li>' +
                        '</ol></div>'
                    : '';
                const soon = !pdf && !kindle
                    ? '<button type="button" class="pdf-link coming-soon-link" disabled>Coming soon</button>'
                    : '';
                return '<article class="book" id="' + attr(book.id) + '">' +
                    '<div class="book-content">' +
                    bookObject +
                    '<div class="book-details">' +
                    (book.series ? '<p class="book-series">' + text(book.series) + '</p>' : '') +
                    '<h2 class="book-title">' + text(book.title) + '</h2>' +
                    ((book.genre || book.language || book.publication || book.minutes)
                        ? '<p class="book-meta"><span class="book-length">' +
                            [
                                (book.genre || book.language)
                                    ? '<span>' + (book.genre ? text(book.genre) : '') + languageFlag(book.language) + '</span>'
                                    : '',
                                book.publication ? '<span>' + text(book.publication) + '</span>' : '',
                                book.minutes ? '<span>' + text(readLabel(book.minutes)) + '</span>' : ''
                            ].filter(Boolean).join('<span class="book-sep" aria-hidden="true">·</span>') +
                            '</span></p>'
                        : '') +
                    '<div class="book-summary"><p>' + book.summary + '</p></div>' +
                    '<button type="button" class="summary-more" hidden aria-expanded="false">Read more</button>' +
                    '<div class="book-actions">' + pdf + kindle + soon + '</div>' +
                    steps +
                    '</div></div></article>';
            }).join('');
        }

        const predictionsGrid = document.getElementById('predictions-grid');
        if (predictionsGrid && siteContent.predictions && siteContent.predictions.list) {
            predictionsGrid.innerHTML = siteContent.predictions.list.map(function (prediction) {
                const hasCover = prediction.coverImage !== null && prediction.coverImage !== undefined;
                const cursor = prediction.link ? ' style="cursor: pointer;"' : '';
                const image = hasCover
                    ? '<img src="' + sitePath(prediction.coverImage) + '" alt="' + prediction.title + '" onerror="this.style.display=\'none\'; this.parentElement.querySelector(\'.coming-soon\').style.display=\'flex\';">'
                    : '';
                const soon = hasCover
                    ? '<div class="coming-soon" style="display: none;">Coming Soon</div>'
                    : '<div class="coming-soon">Coming Soon</div>';
                const year = prediction.year ? '<p class="prediction-year">' + prediction.year + '</p>' : '';
                return '<div class="prediction" data-prediction-id="' + prediction.id + '">' +
                    '<div class="prediction-cover"' + cursor + '>' + image + soon + '</div>' +
                    '<div class="prediction-info"><h2 class="prediction-title">' + prediction.title + '</h2>' + year + '</div>' +
                    '</div>';
            }).join('');

            siteContent.predictions.list.forEach(function (prediction) {
                if (!prediction.link) return;
                const predictionElement = predictionsGrid.querySelector('[data-prediction-id="' + prediction.id + '"]');
                if (!predictionElement) return;
                const coverElement = predictionElement.querySelector('.prediction-cover');
                if (coverElement) {
                    coverElement.addEventListener('click', openProtected(sitePath(prediction.link), 'Please enter the password to access the prediction:'), true);
                }
            });
        }

    }

    function initCityHover() {
        const stage = document.getElementById('cities-stage');
        const landing = stage && stage.closest('.landing');
        if (!stage || !landing || landing.dataset.citiesReady) return;
        if (stage.querySelectorAll('.city-panel').length < 2) return;
        landing.dataset.citiesReady = '1';

        const duration = 1000;
        let hitShares = [];
        let visualShares = [];
        let active = null;
        let frame = 0;
        let detailCity = null;
        let holdClosed = false;

        function finePointer() {
            return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        }

        function panels() {
            return Array.prototype.slice.call(stage.querySelectorAll('.city-panel'));
        }

        function ease(t) {
            const x1 = 0.4;
            const y1 = 0;
            const x2 = 0.2;
            const y2 = 1;
            function curve(u, a, b) {
                const o = 1 - u;
                return 3 * a * o * o * u + 3 * b * o * u * u + u * u * u;
            }
            function slope(u, a, b) {
                const o = 1 - u;
                return 3 * a * o * o + 6 * (b - a) * o * u + 3 * (1 - b) * u * u;
            }
            let u = t;
            for (let i = 0; i < 5; i++) {
                const x = curve(u, x1, x2) - t;
                const d = slope(u, x1, x2);
                if (Math.abs(d) < 1e-5) break;
                u = Math.min(1, Math.max(0, u - x / d));
            }
            return curve(Math.min(1, Math.max(0, u)), y1, y2);
        }

        function rowShift(width, height, count) {
            return Math.min(height * 0.42, width / count * 0.72);
        }

        function targetShares(index) {
            const shares = [];
            stage.querySelectorAll('.city-row').forEach(function (row) {
                const items = Array.prototype.slice.call(row.querySelectorAll('.city-panel'));
                const count = items.length;
                const local = index === null ? -1 : items.findIndex(function (panel) {
                    return Number(panel.getAttribute('data-city')) === index;
                });
                const base = 1 / count;
                const hovered = local === -1 ? base : Math.min(0.78, base + 0.24);
                const rest = local === -1 ? base : (1 - hovered) / (count - 1);
                items.forEach(function (panel, i) {
                    shares[Number(panel.getAttribute('data-city'))] = i === local ? hovered : rest;
                });
            });
            return shares;
        }

        function placeBlurb(panel, rowRect, panelLeft, box, shift, first, last) {
            const blurb = panel.querySelector('.city-blurb');
            if (!blurb) return;
            const idEl = document.querySelector('.identity-panel');
            const idRect = idEl ? idEl.getBoundingClientRect() : null;
            const gutter = 14;
            let x0 = panelLeft + (first ? 0 : shift / 2) + gutter;
            let x1 = panelLeft + box - (last ? 0 : shift / 2) - gutter;
            const pockets = [];
            const coversRow = idRect && idRect.bottom > rowRect.top + 4 && idRect.top < rowRect.bottom - 4;
            if (coversRow && idRect.left < x1 && idRect.right > x0) {
                if (idRect.left - gutter - x0 >= 150) pockets.push([x0, idRect.left - gutter]);
                if (x1 - (idRect.right + gutter) >= 150) pockets.push([idRect.right + gutter, x1]);
            } else if (x1 - x0 >= 80) {
                pockets.push([x0, x1]);
            }
            if (pockets.length) {
                pockets.sort(function (a, b) { return (b[1] - b[0]) - (a[1] - a[0]); });
                const span = pockets[0];
                const spanW = span[1] - span[0];
                const column = Math.min(spanW, 440);
                blurb.style.left = (span[0] + (spanW - column) / 2 - panelLeft) + 'px';
                blurb.style.width = column + 'px';
                blurb.style.right = 'auto';
                blurb.style.top = '50%';
                blurb.style.bottom = 'auto';
                blurb.classList.remove('is-band');
                return;
            }
            const meta = panel.querySelector('.city-meta');
            const metaRect = meta ? meta.getBoundingClientRect() : null;
            const metaH = metaRect ? metaRect.height : 72;
            const metaTop = metaRect ? metaRect.top - rowRect.top : rowRect.height - metaH;
            const above = idRect ? idRect.top - rowRect.top : rowRect.height;
            const below = idRect ? rowRect.bottom - idRect.bottom - (metaTop > rowRect.height / 2 ? metaH : 0) : 0;
            blurb.style.left = Math.max(gutter, x0 - panelLeft) + 'px';
            blurb.style.width = Math.max(40, x1 - x0) + 'px';
            blurb.style.right = 'auto';
            blurb.classList.add('is-band');
            if (metaTop < rowRect.height / 2) {
                blurb.style.top = (metaTop + metaH + 10) + 'px';
                blurb.style.bottom = 'auto';
            } else if (below > above) {
                blurb.style.top = 'auto';
                blurb.style.bottom = (metaH + 10) + 'px';
            } else {
                blurb.style.top = '0.85rem';
                blurb.style.bottom = 'auto';
            }
        }

        function metaIntersects(meta, idRect) {
            if (!meta || !idRect) return false;
            return Array.prototype.some.call(meta.querySelectorAll('.city-name, .city-years'), function (node) {
                const r = node.getBoundingClientRect();
                if (!r.width || !r.height) return false;
                return r.top < idRect.bottom - 4 &&
                    r.bottom > idRect.top + 4 &&
                    r.left < idRect.right - 4 &&
                    r.right > idRect.left + 4;
            });
        }

        function resetMeta(panel) {
            const meta = panel.querySelector('.city-meta');
            panel.classList.remove('meta-top');
            if (!meta) return;
            meta.style.top = '';
            meta.style.bottom = '';
            meta.style.left = '';
            meta.style.right = '';
            meta.style.width = '';
        }

        function pinMetaTop(panel, box, shift, first, last, height) {
            const meta = panel.querySelector('.city-meta');
            if (!meta) return;
            panel.classList.add('meta-top');
            const band = meta.offsetHeight || 72;
            const pad = 4;
            const insetLeft = (first ? 0 : shift) + pad;
            const insetRight = (last ? 0 : shift * Math.min(1, band / height)) + pad;
            meta.style.top = '0px';
            meta.style.bottom = 'auto';
            meta.style.left = insetLeft + 'px';
            meta.style.right = 'auto';
            meta.style.width = Math.max(48, box - insetLeft - insetRight) + 'px';
        }

        function syncIdentityDetail(index) {
            const slot = document.getElementById('identity-detail');
            const body = document.getElementById('identity-detail-copy');
            const back = slot && slot.querySelector('[data-detail-back]');
            if (!slot || !body) return;
            function closeDetail() {
                slot.classList.remove('is-open');
                landing.classList.remove('detail-open');
                slot.setAttribute('aria-hidden', 'true');
                if (back) back.disabled = true;
                detailCity = null;
            }
            if (window.innerWidth > 768 || index === null) {
                closeDetail();
                return;
            }
            const panel = stage.querySelector('.city-panel[data-city="' + index + '"]');
            const blurb = panel && panel.querySelector('.city-blurb');
            const idEl = document.querySelector('.identity-panel');
            const idRect = idEl ? idEl.getBoundingClientRect() : null;
            const rowRect = panel ? panel.closest('.city-row').getBoundingClientRect() : null;
            if (!blurb) {
                closeDetail();
                return;
            }
            if (detailCity !== index && (!rowRect || !blurbHidden(blurb, idRect, rowRect))) {
                closeDetail();
                return;
            }
            if (detailCity !== index) {
                body.innerHTML = blurb.innerHTML;
                detailCity = index;
            }
            landing.classList.add('detail-open');
            slot.classList.add('is-open');
            slot.setAttribute('aria-hidden', 'false');
            if (back) back.disabled = false;
        }

        function blurbHidden(blurb, idRect, rowRect) {
            const r = blurb.getBoundingClientRect();
            if (!r.width || !r.height) return false;
            const covers = idRect && r.top < idRect.bottom - 2 && r.bottom > idRect.top + 2 && r.left < idRect.right - 2 && r.right > idRect.left + 2;
            const clipped = r.bottom > rowRect.bottom + 1 || r.top < rowRect.top - 1;
            return !!(covers || clipped);
        }

        let fitKey = '';

        function fitIdentity() {
            const panel = document.querySelector('.identity-panel');
            if (!panel) return;
            const open = landing.classList.contains('detail-open');
            const available = landing.clientHeight;
            const key = (open ? '1' : '0') + ':' + available;
            if (key === fitKey) return;
            if (open) {
                panel.style.removeProperty('--card-fit');
                fitKey = key;
                return;
            }
            panel.style.setProperty('--card-fit', '1');
            const needed = panel.offsetHeight;
            if (!available || !needed) {
                panel.style.removeProperty('--card-fit');
                fitKey = key;
                return;
            }
            const limit = available * 0.6;
            let fit = Math.min(1, limit / needed);
            if (fit > 0.97) {
                panel.style.removeProperty('--card-fit');
                fitKey = key;
                return;
            }
            fit = Math.max(0.58, fit);
            panel.style.setProperty('--card-fit', String(Math.round(fit * 1000) / 1000));
            let actual = panel.offsetHeight;
            if (actual > available - 28) {
                fit = Math.max(0.42, fit * (available - 28) / actual);
                panel.style.setProperty('--card-fit', String(Math.round(fit * 1000) / 1000));
            } else if (actual > limit && fit > 0.58) {
                fit = Math.max(0.58, fit * limit / actual);
                panel.style.setProperty('--card-fit', String(Math.round(fit * 1000) / 1000));
            }
            fitKey = key;
        }

        function paint(shareList, index) {
            fitIdentity();
            const idEl = document.querySelector('.identity-panel');
            const idRect = idEl ? idEl.getBoundingClientRect() : null;
            stage.querySelectorAll('.city-row').forEach(function (row) {
                const items = Array.prototype.slice.call(row.querySelectorAll('.city-panel'));
                const rect = row.getBoundingClientRect();
                const width = rect.width;
                const height = rect.height;
                const count = items.length;
                if (!count || !width || !height) return;
                const shift = rowShift(width, height, count);
                let before = 0;
                const placed = [];
                items.forEach(function (panel, local) {
                    const cityIndex = Number(panel.getAttribute('data-city'));
                    const share = shareList[cityIndex];
                    const first = local === 0;
                    const last = local === count - 1;
                    const left = first ? 0 : before * width - shift / 2;
                    const edge = first || last ? shift / 2 : shift;
                    const box = share * width + edge;
                    const bottom = height + 'px';
                    const maxBox = Math.min(0.78, 1 / count + 0.24) * width + edge;
                    const img = panel.querySelector('img');
                    if (img) {
                        img.style.left = ((box - maxBox) / 2) + 'px';
                        img.style.width = maxBox + 'px';
                        img.style.height = bottom;
                    }
                    const clip = first
                        ? 'polygon(0px 0px, ' + box + 'px 0px, ' + (box - shift) + 'px ' + bottom + ', 0px ' + bottom + ')'
                        : last
                            ? 'polygon(' + shift + 'px 0px, ' + box + 'px 0px, ' + box + 'px ' + bottom + ', 0px ' + bottom + ')'
                            : 'polygon(' + shift + 'px 0px, ' + box + 'px 0px, ' + (box - shift) + 'px ' + bottom + ', 0px ' + bottom + ')';
                    panel.style.left = left + 'px';
                    panel.style.width = box + 'px';
                    panel.style.height = bottom;
                    panel.style.clipPath = clip;
                    panel.style.zIndex = cityIndex === index ? String(count + 2) : String(count - local);
                    panel.style.setProperty('--shift', shift + 'px');
                    panel.classList.toggle('is-active', cityIndex === index);
                    resetMeta(panel);
                    placed.push({ panel: panel, box: box, left: left, first: first, last: last });
                    before += share;
                });
                const covered = !!(idRect && placed.some(function (item) {
                    return metaIntersects(item.panel.querySelector('.city-meta'), idRect);
                }));
                placed.forEach(function (item) {
                    const cityIndex = Number(item.panel.getAttribute('data-city'));
                    if (covered || cityIndex === 0 || cityIndex === 1) pinMetaTop(item.panel, item.box, shift, item.first, item.last, height);
                    placeBlurb(item.panel, rect, rect.left + item.left, item.box, shift, item.first, item.last);
                });
            });
            syncIdentityDetail(index);
            visualShares = shareList.slice();
        }

        function layout(index, animate) {
            const next = targetShares(index);
            hitShares = next;
            if (!visualShares.length) visualShares = next.slice();
            cancelAnimationFrame(frame);
            if (!animate) {
                visualShares = next.slice();
                paint(visualShares, index);
                active = index;
                return;
            }
            const start = visualShares.slice();
            const began = performance.now();
            active = index;
            function step(now) {
                const t = Math.min(1, (now - began) / duration);
                const eased = ease(t);
                paint(start.map(function (share, i) {
                    return share + (next[i] - share) * eased;
                }), index);
                if (t < 1) frame = requestAnimationFrame(step);
            }
            frame = requestAnimationFrame(step);
        }

        layout(null, false);
        window.addEventListener('resize', function () {
            layout(active, false);
        });
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
                fitKey = '';
                layout(active, false);
            });
        }

        function cityAt(event) {
            if (event.target.closest && event.target.closest('.identity-panel')) return null;
            const rows = stage.querySelectorAll('.city-row');
            for (let r = 0; r < rows.length; r++) {
                const rect = rows[r].getBoundingClientRect();
                if (event.clientY >= rect.bottom && r < rows.length - 1) continue;
                const items = rows[r].querySelectorAll('.city-panel');
                const count = items.length;
                if (!count || !rect.width || !rect.height) return 0;
                const shift = rowShift(rect.width, rect.height, count);
                const seamOffset = shift * (0.5 - (event.clientY - rect.top) / rect.height);
                let edge = rect.left;
                for (let i = 0; i < count - 1; i++) {
                    edge += hitShares[Number(items[i].getAttribute('data-city'))] * rect.width;
                    if (event.clientX < edge + seamOffset) return Number(items[i].getAttribute('data-city'));
                }
                return Number(items[count - 1].getAttribute('data-city'));
            }
            return 0;
        }

        landing.addEventListener('mousemove', function (event) {
            if (!finePointer() || holdClosed) return;
            const index = cityAt(event);
            if (index !== active) layout(index, true);
        });

        landing.addEventListener('mouseleave', function () {
            holdClosed = false;
            if (!finePointer()) return;
            layout(null, true);
        });

        landing.addEventListener('click', function (event) {
            if (event.target.closest('[data-detail-back]')) {
                event.preventDefault();
                holdClosed = true;
                layout(null, true);
                return;
            }
            if (finePointer()) return;
            if (event.target.closest('.identity-panel, a, button')) return;
            holdClosed = false;
            const index = cityAt(event);
            layout(index === active ? null : index, true);
        });
    }

    function initSocial() {
        const socialIcons = {
            email: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>',
            linkedin: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
            instagram: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>'
        };

        const homeSocial = document.getElementById('home-social');
        if (!homeSocial || !siteContent.social) return;

        homeSocial.innerHTML = siteContent.social.map(function (item) {
            const icon = socialIcons[item.type] || '';
            if (item.type === 'linkedin' || item.type === 'instagram') {
                return '<a href="' + item.url + '" class="contact-link" aria-label="' + item.title + '" title="' + item.title + '" target="_blank" rel="noopener noreferrer">' + icon + '</a>';
            }
            const displayUrl = item.url.replace(/^(mailto:|tel:)/, '');
            return '<button type="button" class="contact-link" data-copy="' + displayUrl + '" data-tooltip="' + displayUrl + '" aria-label="' + item.title + '">' + icon + '</button>';
        }).join('');

        homeSocial.querySelectorAll('button.contact-link').forEach(function (button) {
            button.addEventListener('click', function () {
                const textToCopy = button.getAttribute('data-copy');
                if (!textToCopy || button.getAttribute('data-tooltip') === 'Copied!') return;
                navigator.clipboard.writeText(textToCopy).then(function () {
                    button.setAttribute('data-tooltip', 'Copied!');
                    setTimeout(function () {
                        button.setAttribute('data-tooltip', textToCopy);
                    }, 2000);
                }).catch(function (err) {
                    console.error('Failed to copy:', err);
                });
            });
        });
    }

    function initBooks() {
        const booksList = document.getElementById('books-list');
        if (!booksList) return;

        const coverDialog = document.createElement('dialog');
        coverDialog.className = 'cover-lightbox';
        const coverView = document.createElement('img');
        coverView.alt = '';
        coverDialog.appendChild(coverView);
        document.body.appendChild(coverDialog);
        coverDialog.addEventListener('click', function () {
            coverDialog.close();
        });
        coverDialog.addEventListener('close', function () {
            coverView.removeAttribute('src');
            coverView.alt = '';
        });

        booksList.addEventListener('click', function (e) {
            const coverButton = e.target.closest('button.book-cover-button');
            if (coverButton) {
                const source = coverButton.querySelector('img');
                const src = source && (source.currentSrc || source.getAttribute('src'));
                if (!src) return;
                coverView.src = src;
                coverView.alt = source.alt || '';
                if (!coverDialog.open) coverDialog.showModal();
                return;
            }
            const pdf = e.target.closest('a.pdf-link[data-pdf]');
            if (pdf) {
                const link = pdf.getAttribute('data-pdf');
                if (!link) {
                    e.preventDefault();
                    return;
                }
                openProtected(link, 'Please enter the password to access the PDF:')(e);
                return;
            }
            const more = e.target.closest('button.summary-more');
            if (more) {
                const summary = more.previousElementSibling;
                const open = !summary.classList.contains('is-open');
                summary.classList.toggle('is-open', open);
                summary.classList.toggle('is-clipped', !open);
                more.textContent = open ? 'Read less' : 'Read more';
                more.setAttribute('aria-expanded', open ? 'true' : 'false');
                return;
            }
            const kindleBtn = e.target.closest('button.kindle-link');
            if (!kindleBtn) return;
            const steps = document.getElementById(kindleBtn.getAttribute('aria-controls'));
            if (!steps) return;
            const open = steps.hidden;
            steps.hidden = !open;
            kindleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        const narrowWindow = window.matchMedia('(max-width: 768px)');

        function fitBlurbs() {
            const narrow = narrowWindow.matches;
            booksList.querySelectorAll('.book-summary').forEach(function (summary) {
                const more = summary.nextElementSibling;
                if (!more || !more.classList.contains('summary-more')) return;
                if (!narrow) {
                    summary.classList.remove('is-clipped', 'is-open');
                    more.hidden = true;
                    more.textContent = 'Read more';
                    more.setAttribute('aria-expanded', 'false');
                    return;
                }
                if (summary.classList.contains('is-open')) {
                    summary.classList.remove('is-clipped');
                    more.hidden = false;
                    more.textContent = 'Read less';
                    more.setAttribute('aria-expanded', 'true');
                    return;
                }
                summary.classList.add('is-clipped');
                const text = summary.querySelector('p');
                const overflows = text.scrollHeight > text.clientHeight + 1;
                more.hidden = !overflows;
                more.textContent = 'Read more';
                more.setAttribute('aria-expanded', 'false');
                if (!overflows) summary.classList.remove('is-clipped');
            });
        }

        fitBlurbs();
        window.addEventListener('resize', fitBlurbs);
        if (typeof narrowWindow.addEventListener === 'function') {
            narrowWindow.addEventListener('change', fitBlurbs);
        }
        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(fitBlurbs);
        }

        function revealHash() {
            const id = location.hash.slice(1);
            if (!bookById(id)) return;
            const book = document.getElementById(id);
            if (book) book.scrollIntoView({ block: 'start' });
        }

        window.addEventListener('hashchange', revealHash);
        revealHash();
    }

    function relocateLegacyHash() {
        if (document.body.dataset.page !== 'landing') return false;
        const hash = location.hash.slice(1);
        const pages = { books: sitePath('/books'), predictions: sitePath('/predictions') };
        if (pages[hash]) {
            location.replace(pages[hash]);
            return true;
        }
        if (bookById(hash)) {
            location.replace(sitePath('/books') + '#' + hash);
            return true;
        }
        return false;
    }

    function init() {
        if (typeof siteContent === 'undefined') {
            console.error('content.js not loaded');
            return;
        }
        if (relocateLegacyHash()) return;
        render();
        if (location.protocol === 'file:') {
            document.querySelectorAll('a[href^="/"]').forEach(function (link) {
                link.setAttribute('href', sitePath(link.getAttribute('href')));
            });
        }
        initSocial();
        initCityHover();
        initBooks();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
