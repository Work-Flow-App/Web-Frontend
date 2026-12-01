// CloudFront Function (viewer request, runtime cloudfront-js-2.0).
//
// Serves index.html for the app's routes. Any other path goes to S3 unchanged,
// so a missing file or an unknown page gets the distribution's error page
// (index.html) with a real 404 status. See README.md for the setup.
//
// ROUTES must list every path in src/App.tsx; spa-routing.test.ts fails when
// they drift apart. A route missing here still renders (the error page is the
// app), but with a 404 status.

var ROUTES = [
  '/',
  '/signup',
  '/signup/worker',
  '/signup/company-member',
  '/login',
  '/signin',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
  '/resend-verification',
  '/public/company/:publicId',
  '/public/company/:publicId/:companySlug',
  '/company',
  '/company/profile',
  '/company/workers',
  '/company/workers/:workerId',
  '/company/compliance',
  '/company/leave-requests',
  '/company/invitations',
  '/company/clients',
  '/company/equipments',
  '/company/customers',
  '/company/settings',
  '/company/jobs',
  '/company/jobs/:jobId/details',
  '/company/jobs/templates',
  '/company/jobs/templates/:templateId/fields',
  '/company/workflows',
  '/company/workflows/:workflowId/builder',
  '/company/assets',
  '/company/assets/groups',
  '/company/assets/:assetId/history',
  '/company/maps',
  '/company/assets/maps',
  '/company/forms',
  '/company/forms/templates/:templateId/builder',
  '/company/forms/submissions/:submissionId',
  '/company/line-items',
  '/notifications',
  '/subscribe',
  '/subscription/success',
  '/subscription/cancel',
  '/worker',
  '/worker/profile',
  '/worker/job-workflows',
  '/worker/job-workflows/:jobWorkflowId',
  '/worker/steps',
  '/worker/steps/:stepId',
  '/worker/assets',
  '/worker/forms',
  '/worker/forms/:formId',
];

var ROUTE_PATTERNS = ROUTES.map(function (route) {
  return new RegExp('^' + route.replace(/:[A-Za-z]+/g, '[^/]+') + '$');
});

function isAppRoute(path) {
  for (var i = 0; i < ROUTE_PATTERNS.length; i++) {
    if (ROUTE_PATTERNS[i].test(path)) return true;
  }
  return false;
}

function handler(event) {
  var request = event.request;
  // React Router treats /login/ as /login.
  var path = request.uri.length > 1 ? request.uri.replace(/\/+$/, '') : request.uri;
  if (isAppRoute(path)) {
    request.uri = '/index.html';
  }
  return request;
}
