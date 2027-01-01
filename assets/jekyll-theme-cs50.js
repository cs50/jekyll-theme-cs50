// Infer baseurl from this file's (known) path
const a = document.createElement('a');
a.href = document.currentScript.src;
const matches = a.pathname.match(/^(.+)\/assets\/jekyll-theme-cs50\.js$/);
if (matches) {
    window.baseurl = matches[1];
}

// Restore .sort, which jQuery 4 removed, since project galleries in courses' other branches still call it on jQuery objects
// https://jquery.com/upgrade-guide/4.0/#breaking-change-remove-undocumented-array-methods
$.fn.sort = [].sort;

// Don't scroll smoothly until page has loaded, else links to headings lead elsewhere
// if content above them (e.g., a recording or image) arrives in the meantime
$('html').css('scroll-behavior', 'auto');
$(window).on('load', function() {
    $('html').css('scroll-behavior', '');
});

// Don't let browser keep text in place until page has been laid out (below), else reloaded pages end up elsewhere
$('html').css('overflow-anchor', 'none');

// On DOMContentLoaded
$(document).on('DOMContentLoaded', function() {

    // Current timestamp
    const now = luxon.DateTime.local();

    // data-after, data-before
    $('[data-after], [data-before]').each(function(index, element) {

        // Return true iff element should be removed
        const remove = function() {
            if (data = $(element).attr('data-before')) {
                return !(now < luxon.DateTime.fromISO($(element).attr('data-before')));
            }
            else if (data = $(element).attr('data-after')) {
                return !(now > luxon.DateTime.fromISO($(element).attr('data-after')));
            }
        };

        // Remember element's siblings
        const $prev = $(element).prev(), $next = $(element).next();

        // Siblings to be merged
        const SIBLINGS = ['DL', 'OL', 'UL'];

        // If element should be removed
        if (remove()) {

            // Remove element
            $(element).remove();

            // Merge siblings
            if (SIBLINGS.includes($prev.prop('tagName')) && $prev.prop('tagName') === $next.prop('tagName')) {
                $prev.append($next.children());
                $next.remove();
            }
        }
        else {

            // Unwrap element
            const $children = $(element).children().unwrap();

            // If element had one child
            if ($children.length === 1) {

                // Merge siblings
                if (SIBLINGS.includes($children.prop('tagName'))) {
                    if ($prev.prop('tagName') === $children.prop('tagName')) {
                        $children.prepend($prev.children());
                        $prev.remove();
                    }
                    if ($children.prop('tagName') == $next.prop('tagName')) {
                        $children.append($next.children());
                        $next.remove();
                    }
                }
            }
        }
    });

    // Remembers that alert with hash has been dismissed by storing hash in localStorage
    const dismiss = function(hash) {
        let alert;
        try {
            alert = JSON.parse(localStorage.getItem('alert'));
            if (!Array.isArray(alert)) {
                throw new Error();
            }
        }
        catch (err) {
            alert = [];
        }
        if (!alert.includes(hash)) {
            alert.push(hash);
        }
        localStorage.setItem('alert', JSON.stringify(alert));
    };

    // Returns true iff alert with hash has already been dismissed
    const dismissed = function(hash) {
        try {
            const alert = JSON.parse(localStorage.getItem('alert'));
            return Array.isArray(alert) && alert.includes(hash);
        }
        catch (err) {
            return false;
        }
    };

    // Listen for dismissal of fixed-top alert
    $('#alert').on('closed.bs.alert', function() {

        // Resize UI
        $(window).trigger('resize');

        // Remember that alert has been dismissed
        dismiss($(this).attr('data-hash'));
    });

    // Remove fixed-top alert if already dismissed
    if (dismissed($('#alert').attr('data-hash'))) {
        $('#alert').remove();
    }

    // Listen for details in fixed-top alert
    $('#alert details').on('toggle', function() {

        // Resize UI
        $(window).trigger('resize');
    });

    // data-alert
    $('[data-alert]').each(function(index, element) {

        // Split data-alert on whitespace
        for (let alert of $(element).attr('data-alert').split(/ +/)) {

            // If valid class
            if (['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark', 'dismissible'].includes(alert)) {

                // Add it to element
                $(element).addClass('alert-' + alert);
            }
        }

        // If dismissible, reveal button
        if ($(element).hasClass('alert-dismissible')) {
            $(element).children('[data-bs-dismiss]').removeClass('d-none');
        }

        // Add .alert-link to links
        $(element).find('a').addClass('alert-link');

        // Add .alert-heading to headings
        $(element).find('h1, h2, h3, h4, h5, h6').each(function(index, element) {
            const tagName = $(element).prop('tagName');
            $(element).replaceWith(function() {
                return $('<p>').append($(this).contents()).addClass(tagName.toLowerCase()).addClass('alert-heading');
            });
        });
    });

    // data-calendar
    $('[data-calendar]').each(function(index, element) {

        // Display calendar in user's time zone
        // https://stackoverflow.com/a/32511510/5156190
        if ($(element).attr('data-calendar')) {
            let src = $(element).attr('data-calendar');
            src += '&ctz=' + luxon.DateTime.local().zoneName;
            $(element).attr('src', src);
        }
    });

    // data-local
    // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/DateTimeFormat/DateTimeFormat#Syntax
    // https://english.stackexchange.com/a/100754
    $('[data-local]').each(function(index, element) {

        // HTML to display
        let html;

        // Parse attribute
        const local = $(element).attr('data-local');
        const locals = local.split('/');

        // If range
        if (locals.length == 2) {

            // Parse start
            const start = luxon.DateTime.fromISO(locals[0]).setLocale(CS50.locale);

            // Parse end
            const end = luxon.DateTime.fromISO(locals[1]).setLocale(CS50.locale);

            // Options for formatting start
            const opts = {
                day: CS50.local.day,
                hour: CS50.local.hour,
                hour12: CS50.local.hour12,
                minute: CS50.local.minute,
                month: CS50.local.month,
                weekday: CS50.local.weekday,
                year: CS50.local.year
            };

            // If start and end on different dates or if clocks change between start and end
            if (start.toLocaleString(luxon.DateTime.DATE_SHORT) !== end.toLocaleString(luxon.DateTime.DATE_SHORT) ||
                start.toLocal().offsetNameLong !== end.toLocal().offsetNameLong) {

                // Add time zone to start
                opts.timeZoneName = CS50.local.timeZoneName;
            }

            // If start and end on same date (and English locale), or if end on midnight of start
            if (CS50.locale === 'en' && (
                start.toLocaleString(luxon.DateTime.DATE_SHORT) === end.toLocaleString(luxon.DateTime.DATE_SHORT) ||
                end.toLocaleString(luxon.DateTime.TIME_24_WITH_SECONDS) === '24:00:00' &&
                    start.toLocaleString(luxon.DateTime.DATE_SHORT) == end.minus({days: 1}).toLocaleString(luxon.DateTime.DATE_SHORT))) {

                // Format end without date
                html = start.toLocaleString(opts) + ' – ' + end.toLocaleString({
                    hour: CS50.local.hour,
                    hour12: CS50.local.hour12,
                    minute: CS50.local.minute,
                    timeZoneName: CS50.local.timeZoneName
                });
            }

            // If start and end on different dates
            else {

                // Format end without date
                html = start.toLocaleString(opts) + ' – ' + end.toLocaleString({
                    day: CS50.local.day,
                    hour: CS50.local.hour,
                    hour12: CS50.local.hour12,
                    minute: CS50.local.minute,
                    month: CS50.local.month,
                    timeZoneName: CS50.local.timeZoneName,
                    weekday: CS50.local.weekday,
                    year: CS50.local.year
                });
            }
        }
        else {

            // Parse start
            const start = luxon.DateTime.fromISO(locals[0]).setLocale(CS50.locale);

            // Format start
            html = start.toLocaleString({
                day: CS50.local.day,
                hour: CS50.local.hour,
                hour12: CS50.local.hour12,
                minute: CS50.local.minute,
                month: CS50.local.month,
                timeZoneName: CS50.local.timeZoneName,
                weekday: CS50.local.weekday,
                year: CS50.local.year
            });
        }

        // Display HTML
        $(this).html(html);
    });

    // Enable tooltips
    const enableTooltips = function() {
        $('[data-bs-toggle="tooltip"]').each(function(index, element) {
            new bootstrap.Tooltip(element);
        });
    };
    enableTooltips();

    // Re-attach tooltips after tables have responded
    // https://github.com/wenzhixin/bootstrap-table/issues/572#issuecomment-76503607
    $('table').on('post-body.bs.table', function() {
        enableTooltips();
    });

    // Ensure tables are responsive
    // https://bootstrap-table.com/docs/extensions/mobile/
    $('table').each(function(index, element) {

        // Workaround for https://github.com/wenzhixin/bootstrap-table/issues/5470
        $(element).find('thead td, thead th').each(function(index, element) {
            if ($(element).css('text-align')) {
                $(element).wrapInner('<div style="text-align: ' + $(element).css('text-align') + '">');
            }
        });

        // Enable bootstrap-table
        try {
            $(element).bootstrapTable({
                classes: 'table table-bordered table-striped',
                minWidth: 992, // https://getbootstrap.com/docs/5.0/layout/breakpoints/#available-breakpoints
                mobileResponsive: true,
                onPostBody: function(data) {

                    // Left-align cards on mobile
                    $(element).find('.card-view-title, .card-view-title > *, .card-view-value').css('text-align', 'left');
                }
            });
        }
        catch(err) {} // In case no thead
    });

    // data-marker
    $('[data-marker]').each(function(index, element) {

        // Add .fa-ul to parent ul
        $(element).parent().addClass('fa-ul');

        // Filter
        const filter = function() {
            return !$(this).is('ol, ul');
        };

        // Listener
        const click = function(eventObject) {

            // If it wasn't a descendent link that was clicked
            if (!$(eventObject.target).is('a')) {

                // Don't propgate to nested lists
                eventObject.stopPropagation();

                // Toggle marker
                const marker = $(element).attr('data-marker');
                if (marker === '+') {
                    $(element).attr('data-marker', '-');
                    $(element).find('> .fa-li > .fa-square-plus').removeClass('fa-square-plus').addClass('fa-square-minus');
                }
                else if (marker === '-') {
                    $(element).attr('data-marker', '+');
                    $(element).find('> .fa-li > .fa-square-minus').removeClass('fa-square-minus').addClass('fa-square-plus');
                }
                $(window).trigger('resize');
            }
        };

        // Icons
        const plus = $('<span class="fa-li"><i class="fa-regular fa-square-plus"></i></span>').click(click);
        const minus = $('<span class="fa-li"><i class="fa-regular fa-square-minus"></i></span>').click(click);
        const square = $('<span class="fa-li"><i class="fa-solid fa-square"></i></span>');

        // Wrapper
        const $span = $('<span>').click(click);

        // If +
        if ($(element).attr('data-marker') === '+') {
            $(element).contents().filter(filter).wrap($span);
            $(element).prepend(plus);
        }

        // If -
        else if ($(element).attr('data-marker') === '-') {
            $(element).contents().filter(filter).wrap($span);
            $(element).prepend(minus);
        }

        // If *
        else if ($(element).attr('data-marker') === '*') {
            $(element).prepend(square);
        }
    });

    // Also add .fa-ul to TOC, if any, for consistency
    $('.markdown-toc').addClass('fa-ul');

    // Get next slice of elements
    function next(element) {

        // Next siblings
        const siblings = element.nextAll();

        // First sibling after this element
        const start = siblings.index(element) + 1;

        // Following buttons
        const buttons = siblings.slice(start).find('[data-next]');

        // Last sibling before next button
        let end = (buttons.length > 0) ? siblings.index(buttons[0]) : siblings.length;

        // Next slice
        return siblings.slice(start, end);
    }

    // data-next
    $('[data-next]').each(function(index, element) {

        // Hide next elements
        next($(this).parent()).addClass('next');

        // Listen for clicks
        $(this).click(function() {

            // Show next elements
            next($(this).parent()).removeClass('next');

            // Update margin
            $(window).trigger('resize');

            // Remember p-wrapped button's offset
            let top = $(this).parent().offset().top;
            let bottom = top + $(this).parent().outerHeight(true);

            // Scroll to next elements
            $('html, body').animate({scrollTop: bottom + 1}, 500);

            // Disable button
            $(this).prop('disabled', true);
        });
    });

    // Ensure iframes responsive in Safari on iOS (for, e.g., Google Calendars), per https://stackoverflow.com/a/23083463/5156190
    $('iframe').each(function(index, element) {
        if (!$(this).attr('scrolling')) {
            $(this).attr('scrolling', 'no');
        }
    });

    // Hide Mermaid diagrams' source until they're rendered, reserving roughly as much space as they'll need, so that content
    // below them moves less. (That's only an estimate: most are about three times as tall as their source, unless horizontal,
    // and few are much taller than their column is wide.)
    const $sources = $('code[class="language-mermaid"]').parent();
    $sources.each(function(index, element) {
        const horizontal = /^\s*(flowchart|graph)\s+(LR|RL)\b/.test($(element).text());
        const height = Math.min($(element).outerHeight() * (horizontal ? 1 : 3), $(element).outerWidth() * 4 / 3);
        $(element).attr('data-original-code', $(element).text()); // Before any emoji are parsed (below)
        $(element).css({minHeight: height + 'px', visibility: 'hidden'});
    });

    // Load Mermaid, if needed, only now, since it's so large that page would otherwise stay blank until it arrives
    // https://mermaid.js.org/
    const script = document.createElement('script');
    script.src = new URL('mermaid/dist/mermaid.min.js' + a.search, a.href); // Relative to this file
    if ($sources.length || $('div.mermaid').length) {
        document.head.append(script);
    }

    // Show diagrams, or their source if Mermaid can't be loaded
    const show = function(elements) {
        $(elements).css({minHeight: '', visibility: ''});
        $(window).trigger('resize'); // Update margin
    };
    script.onerror = function() {
        show($sources);
    };

    // Render Mermaid diagrams
    script.onload = function() {

        // In case Mermaid doesn't support (older) browser
        if (typeof mermaid === 'undefined') {
            show($sources);
            return;
        }

        // Convert Jekyll's code blocks to Mermaid's format
        $sources.each(function(index, element) {

            // Replace pre > code with div
            const $element = $(element);
            const $div = $('<div class="mermaid">').text($element.attr('data-original-code'));
            $div.attr('data-original-code', $element.attr('data-original-code')); // https://github.com/mermaid-js/mermaid/issues/1945#issuecomment-1661264708
            $div.attr('style', $element.attr('style'));
            $element.replaceWith($div);
        });

        // Allow for theme changing
        const render = function() {

            // Configure Mermaid, overriding 12.x's new defaults (ELK layout, "neo" look, uniform node widths) to preserve diagrams' appearance,
            // and using counter-based ids rather than Date.now(), so that diagrams rendered in the same millisecond can't collide
            // https://mermaid.js.org/config/schema-docs/config.html
            const theme = (window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'default';
            mermaid.initialize({
                deterministicIds: true,
                flowchart: {
                    minNodeWidth: 0,
                    wrappingWidth: 200
                },
                layout: 'dagre',
                look: 'classic',
                startOnLoad: false,
                theme: theme
            });

            // Restore diagrams' source, per https://github.com/mermaid-js/mermaid/issues/1945#issuecomment-1661264708
            const nodes = $('div.mermaid').removeAttr('data-processed').each(function(index, element) {
                $(element).text($(element).attr('data-original-code'));
            }).get();

            // (Re-)render diagrams
            // https://mermaid.js.org/config/usage.html#using-mermaid-run
            mermaid.run({nodes: nodes}).catch(function(err) {
                console.error(err);
            }).finally(function() {
                show(nodes);
            });
        };
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', render);
        try {
            render();
        }
        catch (err) {
            console.error(err);
            show('div.mermaid');
        }
    };

    // Render Scratch blocks
    scratchblocks.renderMatching('pre code.language-scratch', {
        scale: 0.675,
        style: 'scratch3'
    });

    // Remove PRE wrapper, since not actually preformatted text
    $('pre code.language-scratch').each(function(index, element) {
        $(element).parent().replaceWith($(element).children());
    });

    // Get headings
    const headings = $([
        'main h1',
        'main h2',
        'main h3',
        'main h4',
        'main h5',
        'main h6'].join(','));
    headings.each(function(index, element) {

        // If it has an id
        if ($(element).attr('id')) {

            // Link heading's children to heading (unless already linked)
            $(element).contents().each(function(index, node) {
                if (!$(node).is('a')) {
                    $(node).wrapAll($('<a data-id href="#' + $(element).attr('id') + '"></a>'));
                }
            });

            // Relocate id to an anchor
            $(element).before($('<a data-id id="' + $(element).attr('id') + '"></a>'))
            $(element).removeAttr('id');
        }
    });

    // Listen for hashchange
    $(window).on('hashchange', function() {

        // Find heading
        let heading;
        try {
            heading = $(window.location.hash); // In case syntactically invalid ID
        }
        catch (err) {
            return false;
        }
        if (!heading.length) {
            return false;
        }

        // Previous siblings
        heading.prevAll().removeClass('next').find('[data-next]').prop('disabled', true);

        // This heading
        heading.removeClass('next');

        // Next siblings
        next(heading).removeClass('next');
    });
    $(window).trigger('hashchange');

    // Stay at linked heading, if any, even if content above it (e.g., a recording or image) arrives late,
    // until visitor scrolls, unless page was reloaded or revisited
    let staying = !['back_forward', 'reload'].includes(performance.getEntriesByType('navigation')[0]?.type);
    let heading, top, y;

    // Scroll only if and as far as needed, else scrolling that visitor has just started might be canceled
    const scroll = function(distance) {
        if (Math.abs(distance) >= 1) {
            window.scrollBy({behavior: 'instant', top: distance});
        }
    };

    // Put heading right below alert
    const align = function() {
        scroll(heading[0].getBoundingClientRect().top - ($('#alert').outerHeight(true) || 0));
    };

    const stay = function() {

        // In Firefox, :target is still heading itself, even though its id has been relocated to an anchor. But if page
        // was opened at some text instead, :target is that text's parent, in which case leave page where it is. Ditto
        // if heading isn't visible (e.g., in a closed spoiler), until it is.
        // https://developer.mozilla.org/en-US/docs/Web/URI/Reference/Fragment/Text_fragments
        heading = $('main :target').filter('[id], h1, h2, h3, h4, h5, h6').filter(':visible');
        if (!staying || !heading.length) {
            return;
        }

        // Take over from browser, which otherwise might scroll as well. In particular, Chrome itself keeps going to
        // heading until page has loaded, unless page is actually scrolled in the meantime, hence to top and back
        $('html').css('overflow-anchor', 'none');
        if (y === undefined) {
            window.scrollTo({behavior: 'instant', top: 0});
        }

        // Remember where heading is on page and how far page is scrolled
        align();
        top = heading.offset().top;
        y = $(window).scrollTop();
    };

    // Go to (another) heading, even if browser is already scrolling there
    const go = function() {
        y = undefined;
        stay();
    };
    $(window).on('hashchange', go);

    // Once visitor scrolls, or is about to, let browser keep text in place instead
    const leave = function() {
        staying = false;
        $('html').css('overflow-anchor', '');
        $(document).off('.stay');
        $(window).off('.stay');
    };
    const scrolling = function(event) {
        if (event.key && ![' ', 'ArrowDown', 'ArrowUp', 'End', 'Home', 'PageDown', 'PageUp', 'Tab'].includes(event.key)) {
            return;
        }
        if (staying && heading.length) {
            scroll(heading.offset().top - top); // In case content above heading has just arrived
        }
        leave();
    };

    // In case browser then scrolls to another heading or, above an on-screen keyboard, to an input
    $(document).on('click.stay', 'a, input', scrolling);

    // Window loses focus if visitor, e.g., opens browser's own search
    $(window).on('blur.stay keydown.stay touchmove.stay wheel.stay', scrolling);

    // Listen for resize
    $(window).on('resize', function() {

        // Return true iff small device (on which aside will be above main)
        const mobile = function() {
            return $('aside').position().top < $('main').position().top;
        };

        // Get headings
        const headings = $([
            'main h1:not(.next)',
            'main h2:not(.next)',
            'main h3:not(.next)',
            'main h4:not(.next)',
            'main h5:not(.next)',
            'main h6:not(.next)'].join(','));

        // Ensure last heading, if any, can be anchored atop page
        if (headings.last().offset()) {
            var top = headings.last().offset().top;
        }
        else {
            var top = 0;
        }

        // On small devices
        if (mobile()) {
            var margin = $(window).height() - ($('main').outerHeight() + $('aside').outerHeight() - top);
        }

        // On large devices
        else {
            var margin = $(window).height() - ($('main').outerHeight() - top);
        }

        // Update margin
        $('main').css('margin-bottom', Math.max(0, Math.ceil(margin)) + 'px');

        // Resize search UI
        if (mobile()) {

            // Shrink
            $('#search .form-control').removeClass('form-control-lg');
            $('#search .btn').removeClass('btn-lg');
        }
        else {

            // Grow
            $('#search .form-control').addClass('form-control-lg');
            $('#search .btn').addClass('btn-lg');
        }

        // Calculate height of alert, if any
        const height = $('#alert').outerHeight(true) || 0;

        // Position aside
        if (mobile()) {
            $('aside').css('height', '');
            $('aside').css('margin-top', height + 'px');
            $('aside').css('top', '');
            $('main').css('margin-top', '');
        }
        else {
            $('aside').css('height', ($(window).height() - height) + 'px');
            $('aside').css('margin-top', '');
            $('aside').css('top', height + 'px');
            $('main').css('margin-top', height + 'px');
        }

        // Scroll headings to below alert
        $('html').css('scroll-padding-top', height + 'px');
        stay();

    });
    $(window).trigger('resize');

    // Measure alert again whenever its height changes (e.g., once its font has loaded)
    $('#alert').each(function(index, element) {
        new ResizeObserver(function() {

            // If heading is right below alert, keep it there, else browser would leave it underneath taller alert
            const padding = parseFloat($('html').css('scroll-padding-top'));
            const below = heading.length && Math.abs(heading[0].getBoundingClientRect().top - padding) < 5;
            $(window).trigger('resize');
            if (below) {
                align();
            }
        }).observe(element);
    });

    // Stay at heading whenever page's height changes
    const observer = new ResizeObserver(stay);
    $('aside, main').each(function(index, element) {
        observer.observe(element);
    });

    // Now that page has been laid out, let browser keep text in place, unless staying at heading
    requestAnimationFrame(function() {
        if (!staying || !heading.length) {
            $('html').css('overflow-anchor', '');
        }
    });

    // Once page's own scripts have run
    $(function() {

        // In case they focused something elsewhere
        go();

        // In case visitor scrolls without any of the above events (e.g., with a scroll bar or screen reader)
        $(window).on('scroll.stay', function() {
            if (!staying || !heading.length) {
                return;
            }
            const scrolled = $(window).scrollTop() - y;
            const moved = heading.offset().top - top;

            // Unless page hasn't really scrolled, relative to heading, or has only become too short to stay
            if (Math.abs(scrolled) > 2
                && Math.abs(scrolled - moved) > 2
                && (scrolled > 0 || $(window).scrollTop() + window.innerHeight < $(document).height() - 2)) {
                leave();
            }
        });
    });

    // Resize iframes dynamically, except those deferred until their spoiler is opened (see below)
    // https://iframe-resizer.com/licenses/
    const options = {
        license: 'GPLv3',
        waitForLoad: false
    };
    iframeResize(options, 'iframe:not([data-src])');

    // Load deferred iframes once their spoiler is opened, since YouTube's player
    // otherwise chooses a tiny (blurry) poster for a still-hidden iframe
    const load = function() {
        $(this).find('iframe[data-src]').each(function(index, element) {

            // Skip iframes still inside a closed (nested) spoiler
            if ($(element).closest('details:not([open])').length) {
                return;
            }

            // Load iframe, then resize it dynamically (iframe-resizer needs src for its origin check)
            $(element).attr('src', $(element).attr('data-src')).removeAttr('data-src');
            iframeResize(options, element);
        });
    };
    $('details').on('toggle', load);

    // In case a spoiler is already open (e.g., via find-in-page)
    $('details[open]').each(load);

    // Parse emoji
    // https://github.com/twitter/twemoji/issues/580#issuecomment-1376299586
    twemoji.parse(document.body, {base: 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/'});

    // Reveal page
    $('body').removeClass('opacity-0');
});
