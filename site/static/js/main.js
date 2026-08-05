'use strict';

/**
 * Progressive-enhancement entry point.
 *
 * Every page renders and is readable without this file: it is loaded with
 * `defer` and never required for navigation or for reading prose. Its only
 * job on this Epic's sample position pages is to implement the "hold" —
 * require the reader to submit a candidate move, the opponent's threat, and
 * their reason before the hidden analysis section is revealed (see
 * METAPLAN.md, "Chapter contract: 4. The hold" and
 * EPIC-01-FOUNDATIONS.md's acceptance criterion "The hold appears before
 * revealed analysis").
 *
 * No network request, no CDN script, no build step is required to run this
 * file: it is loaded from a relative path and only touches the DOM already
 * present on the page.
 */
(function () {
  var form = document.getElementById('hold-form');
  var analysis = document.getElementById('analysis');

  if (!form || !analysis) {
    return;
  }

  form.addEventListener('submit', function handleHoldSubmit(event) {
    event.preventDefault();

    // Native constraint validation covers the required radio group and
    // textareas, and is exposed to assistive technology by the browser
    // (invalid fields get an accessible validation message on
    // reportValidity()). Nothing is revealed until the form is valid.
    if (typeof form.checkValidity === 'function' && !form.checkValidity()) {
      if (typeof form.reportValidity === 'function') {
        form.reportValidity();
      }
      return;
    }

    analysis.hidden = false;

    var submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) {
      submitButton.disabled = true;
    }

    // Move focus to the newly revealed analysis so keyboard and
    // screen-reader users land on it immediately rather than having to
    // discover it further down the page.
    var heading = document.getElementById('analysis-heading');
    if (heading) {
      heading.focus();
    }
  });
})();
