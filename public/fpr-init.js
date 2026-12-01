// FirstPromoter referral tracking: queue the setup calls for fpr.js, which loads
// right after this file (async) and replays the queue. Kept out of index.html so
// the page needs no inline script.
(function (w) {
  w.fpr =
    w.fpr ||
    function () {
      w.fpr.q = w.fpr.q || [];
      w.fpr.q[arguments[0] == 'set' ? 'unshift' : 'push'](arguments);
    };
})(window);
fpr('init', { cid: 'rfdfx159' });
fpr('click');
