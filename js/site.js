(function () {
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

    function paragraphs(value) {
        if (!value) return '';
        const items = Array.isArray(value) ? value : [value];
        return items.map(function (sentence) { return '<p>' + sentence + '</p>'; }).join('');
    }

    function render() {
        document.querySelectorAll('[data-content="author-name"]').forEach(function (el) {
            if (siteContent.author.name) el.textContent = siteContent.author.name;
        });

        document.querySelectorAll('[data-content="author-photo"]').forEach(function (el) {
            if (siteContent.author.profileImage) {
                el.src = siteContent.author.profileImage;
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
                        '<img src="' + city.image + '" alt="' + city.name + '" onerror="this.style.opacity=\'0\'">' +
                        blurb +
                        '<div class="city-meta">' +
                        '<span class="city-name">' + city.name + '</span>' +
                        years +
                        '</div></div>';
                }).join('') + '</div>';
            }).join('');
        }

        const trilogyBlurb = document.getElementById('trilogy-blurb');
        if (trilogyBlurb && siteContent.trilogy) {
            trilogyBlurb.innerHTML = paragraphs(siteContent.trilogy.description);
        }

        const predictionsBlurb = document.getElementById('predictions-blurb');
        if (predictionsBlurb && siteContent.predictions) {
            predictionsBlurb.innerHTML = paragraphs(siteContent.predictions.description);
        }

        const booksGrid = document.getElementById('books-grid');
        if (booksGrid) {
            const order = { book1: 1, book2: 2, book4: 3, book3: 4 };
            const orderedBooks = siteContent.books.slice().sort(function (a, b) {
                return (order[a.id] || 99) - (order[b.id] || 99);
            });
            booksGrid.innerHTML = orderedBooks.map(function (book) {
                const hasCover = book.coverImage !== null && book.coverImage !== undefined;
                const coverClass = hasCover ? 'book-cover' : 'book-cover coming-soon-cover';
                const cover = hasCover
                    ? '<img src="' + book.coverImage + '" alt="' + book.title + '" onerror="this.style.display=\'none\';">'
                    : '<div class="coming-soon">Coming Soon</div>';
                return '<div class="book">' +
                    '<a href="#' + book.id + '" class="book-cover-link"><div class="' + coverClass + '">' + cover + '</div></a>' +
                    '<div class="book-info">' +
                    '<a href="#' + book.id + '" class="book-title-link"><h2 class="book-title">' + book.title + '</h2></a>' +
                    '<p class="book-year">' + book.year + '</p>' +
                    '</div></div>';
            }).join('');
        }

        const predictionsGrid = document.getElementById('predictions-grid');
        if (predictionsGrid && siteContent.predictions && siteContent.predictions.list) {
            predictionsGrid.innerHTML = siteContent.predictions.list.map(function (prediction) {
                const hasCover = prediction.coverImage !== null && prediction.coverImage !== undefined;
                const cursor = prediction.link ? ' style="cursor: pointer;"' : '';
                const image = hasCover
                    ? '<img src="' + prediction.coverImage + '" alt="' + prediction.title + '" onerror="this.style.display=\'none\'; this.parentElement.querySelector(\'.coming-soon\').style.display=\'flex\';">'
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
                    coverElement.addEventListener('click', openProtected(prediction.link, 'Please enter the password to access the prediction:'), true);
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

        function paint(shareList, index) {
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
                    if (covered) pinMetaTop(item.panel, item.box, shift, item.first, item.last, height);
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

    function initPanel() {
        const panel = document.getElementById('home-panel');
        if (!panel) return;
        const sheet = document.getElementById('home-panel-sheet');
        const pdfLink = document.getElementById('panel-book-pdf');
        const kindleBtn = document.getElementById('panel-book-kindle');
        const kindleSteps = document.getElementById('panel-book-kindle-steps');
        const kindleDownload = document.getElementById('panel-book-kindle-download');
        const booksGrid = document.getElementById('books-grid');
        let lastTrigger = null;
        let active = null;

        function setPageTitle(name) {
            const book = bookById(name);
            const pages = { books: 'Books', predictions: 'Predictions' };
            const page = document.body.dataset.page;
            if (book) document.title = book.title + ' - ' + siteContent.author.name;
            else if (pages[page]) document.title = pages[page] + ' - ' + siteContent.author.name;
            else document.title = siteContent.author.name;
        }

        function fillBook(book) {
            const title = document.getElementById('home-panel-book-title');
            const year = document.getElementById('panel-book-year');
            const summary = document.getElementById('panel-book-summary');
            const coverWrap = document.getElementById('panel-book-cover-wrap');
            const cover = document.getElementById('panel-book-cover');
            title.textContent = book.title;
            year.textContent = book.year;
            summary.replaceChildren();
            const paragraph = document.createElement('p');
            paragraph.textContent = book.summary;
            summary.appendChild(paragraph);
            let soon = coverWrap.querySelector('.coming-soon');
            if (book.coverImage) {
                cover.style.display = 'block';
                cover.src = book.coverImage;
                cover.alt = book.title;
                coverWrap.classList.remove('coming-soon-cover');
                if (soon) soon.style.display = 'none';
            } else {
                cover.style.display = 'none';
                cover.removeAttribute('src');
                cover.alt = '';
                coverWrap.classList.add('coming-soon-cover');
                if (!soon) {
                    soon = document.createElement('div');
                    soon.className = 'coming-soon';
                    soon.textContent = 'Coming Soon';
                    coverWrap.appendChild(soon);
                }
                soon.style.display = 'flex';
            }
            if (book.pdfLink && book.coverImage) {
                pdfLink.style.display = 'inline-block';
                pdfLink.setAttribute('data-pdf', book.pdfLink);
            } else {
                pdfLink.style.display = 'none';
                pdfLink.removeAttribute('data-pdf');
            }
            const kindleFile = book.coverImage ? (book.epubLink || book.pdfLink) : null;
            kindleSteps.hidden = true;
            kindleBtn.setAttribute('aria-expanded', 'false');
            if (kindleFile) {
                kindleBtn.style.display = 'inline-block';
                kindleDownload.setAttribute('data-file', kindleFile);
                kindleDownload.textContent = book.epubLink ? 'Download the EPUB file' : 'Download the PDF file';
            } else {
                kindleBtn.style.display = 'none';
                kindleDownload.removeAttribute('data-file');
            }
        }

        function show(book) {
            fillBook(book);
            panel.hidden = false;
            document.body.classList.add('panel-open');
            sheet.scrollTop = 0;
            active = book.id;
            setPageTitle(book.id);
            const closeBtn = sheet.querySelector('.home-panel-close');
            if (closeBtn) closeBtn.focus();
        }

        function hide() {
            if (panel.hidden) return;
            panel.hidden = true;
            document.body.classList.remove('panel-open');
            active = null;
            if (lastTrigger) lastTrigger.focus();
        }

        function close() {
            if (bookById(location.hash.slice(1))) {
                history.pushState(null, '', location.pathname + location.search);
            }
            hide();
            setPageTitle('');
        }

        function sync() {
            const hash = location.hash.slice(1);
            const book = bookById(hash);
            if (book) {
                if (!lastTrigger && booksGrid) {
                    lastTrigger = booksGrid.querySelector('a[href="#' + hash + '"]');
                }
                show(book);
            } else if (active) {
                hide();
                setPageTitle(hash);
            } else {
                setPageTitle(hash);
            }
        }

        if (booksGrid) {
            booksGrid.addEventListener('click', function (e) {
                const link = e.target.closest('a[href^="#"]');
                if (link) lastTrigger = link;
            });
        }

        panel.addEventListener('click', function (e) {
            if (e.target.closest('[data-panel-back]') || e.target.closest('[data-close-panel]')) close();
        });

        document.addEventListener('keydown', function (e) {
            if (panel.hidden) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                close();
                return;
            }
            if (e.key !== 'Tab' || !active) return;
            const focusable = Array.from(sheet.querySelectorAll('a[href], button:not([disabled])')).filter(function (el) {
                return el.getClientRects().length > 0;
            });
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (!first || !last) return;
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });

        pdfLink.addEventListener('click', function (e) {
            const link = pdfLink.getAttribute('data-pdf');
            if (!link) {
                e.preventDefault();
                return;
            }
            openProtected(link, 'Please enter the password to access the PDF:')(e);
        });

        kindleBtn.addEventListener('click', function () {
            const open = kindleSteps.hidden;
            kindleSteps.hidden = !open;
            kindleBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        kindleDownload.addEventListener('click', function (e) {
            const link = kindleDownload.getAttribute('data-file');
            if (!link) {
                e.preventDefault();
                return;
            }
            openProtected(link, 'Please enter the password to download the file:')(e);
        });

        window.addEventListener('hashchange', sync);
        window.addEventListener('popstate', sync);
        sync();
    }

    function relocateLegacyHash() {
        if (document.body.dataset.page !== 'landing') return false;
        const hash = location.hash.slice(1);
        const pages = { books: 'books.html', predictions: 'predictions.html' };
        if (pages[hash]) {
            location.replace(pages[hash]);
            return true;
        }
        if (bookById(hash)) {
            location.replace('books.html#' + hash);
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
        initCityHover();
        initSocial();
        initPanel();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
