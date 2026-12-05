/**
 * Changes the label of the checkout order button while "Get Offer" is selected.
 * Copyright (c) 2026 die.internauten.ch GmbH
 * License: MIT
 */
(function () {
  'use strict';

  var originalTexts = new WeakMap();

  // Only the text node is replaced, so icons inside the button are kept.
  function findLabel(button) {
    return Array.prototype.find.call(button.childNodes, function (node) {
      return node.nodeType === Node.TEXT_NODE && node.nodeValue.trim() !== '';
    });
  }

  function updateButton() {
    var button = document.querySelector('#payment-confirmation button[type="submit"]');
    var label = button && findLabel(button);
    if (!label || !window.internautenb2bofferOrderButton) {
      return;
    }

    if (!originalTexts.has(label)) {
      originalTexts.set(label, label.nodeValue);
    }

    var isOffer = document.querySelector(
      'input[name="payment-option"][data-module-name="internautenb2boffer"]:checked'
    ) !== null;
    var text = isOffer ? window.internautenb2bofferOrderButton : originalTexts.get(label);

    // Writing only on change keeps the observer from triggering itself.
    if (label.nodeValue !== text) {
      label.nodeValue = text;
    }
  }

  document.addEventListener('change', updateButton);
  // The checkout re-renders parts of the page via AJAX.
  new MutationObserver(updateButton).observe(document.body, { childList: true, subtree: true });
  updateButton();
})();
