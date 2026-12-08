(function () {
    'use strict';

    var header = document.querySelector('.page_header');
    function updateHeader() {
        if (header) {
            header.classList.toggle('is-scrolled', window.pageYOffset > 18);
        }
    }
    updateHeader();
    window.addEventListener('scroll', updateHeader, { passive: true });

    var revealItems = document.querySelectorAll('.reveal-up');
    if ('IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealItems.forEach(function (item) { observer.observe(item); });
    } else {
        revealItems.forEach(function (item) { item.classList.add('is-visible'); });
    }

    var filters = document.querySelectorAll('.program-filter');
    var programs = document.querySelectorAll('.program-item');
    var emptyState = document.querySelector('.program-empty');

    function applyProgramFilter(level, updateUrl) {
        if (!filters.length || !programs.length) { return; }
        var visible = 0;
        filters.forEach(function (button) {
            button.classList.toggle('active', button.getAttribute('data-filter') === level);
        });
        programs.forEach(function (program) {
            var show = level === 'all' || program.getAttribute('data-level') === level;
            program.classList.toggle('is-hidden', !show);
            if (show) { visible += 1; }
        });
        if (emptyState) { emptyState.hidden = visible !== 0; }
        if (updateUrl && window.history && window.history.replaceState) {
            var url = level === 'all' ? 'programs.html' : 'programs.html?level=' + encodeURIComponent(level);
            window.history.replaceState({}, '', url);
        }
    }

    if (filters.length && programs.length) {
        var params = new URLSearchParams(window.location.search);
        var initialLevel = params.get('level') || 'all';
        var hasMatchingFilter = Array.prototype.some.call(filters, function (btn) {
            return btn.getAttribute('data-filter') === initialLevel;
        });
        applyProgramFilter(hasMatchingFilter ? initialLevel : 'all', false);

        filters.forEach(function (filter) {
            filter.addEventListener('click', function () {
                applyProgramFilter(filter.getAttribute('data-filter'), true);
            });
        });
    }

    document.querySelectorAll('[data-copy-link]').forEach(function (button) {
        button.addEventListener('click', function () {
            var value = button.getAttribute('data-copy-link');
            var original = button.innerHTML;
            function confirmed() {
                button.innerHTML = '<i class="fa fa-check" aria-hidden="true"></i> Link copied';
                window.setTimeout(function () { button.innerHTML = original; }, 1800);
            }
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(value).then(confirmed);
            } else {
                var field = document.createElement('textarea');
                field.value = value; field.style.position = 'fixed'; field.style.opacity = '0';
                document.body.appendChild(field); field.select(); document.execCommand('copy'); field.remove(); confirmed();
            }
        });
    });

    var zoomButton = document.querySelector('[data-certificate-zoom]');
    var certificateModal = document.querySelector('[data-certificate-modal]');
    var closeModal = document.querySelector('[data-certificate-close]');
    function setCertificateModal(open) {
        if (!certificateModal) { return; }
        certificateModal.hidden = !open;
        document.body.style.overflow = open ? 'hidden' : '';
        if (open && closeModal) { closeModal.focus(); }
    }
    if (zoomButton) { zoomButton.addEventListener('click', function () { setCertificateModal(true); }); }
    if (closeModal) { closeModal.addEventListener('click', function () { setCertificateModal(false); }); }
    if (certificateModal) { certificateModal.addEventListener('click', function (event) { if (event.target === certificateModal) { setCertificateModal(false); } }); }
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && certificateModal && !certificateModal.hidden) { setCertificateModal(false); } });
}());
