// CloudFront Function (viewer request, runtime cloudfront-js-2.0).
//
// Serves index.html for the app's routes. Any other path goes to S3 unchanged,
// so a missing file or an unknown page gets the distribution's error page
// (index.html) with a real 404 status. See README.md for the setup.
//
// ROUTES must list every path in src/App.tsx; spa-routing.test.ts fails when
// they drift apart. A route missing here still renders (the error page is the
// app), but with a 404 status.
//
// No regular expressions: CloudFront caps regex work per request, and testing
// an unknown path against every route as a regex exceeds it ("Regex execute
// instruction limit exceeded"). Routes are compared segment by segment instead.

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
  '/company/jobs/:jobId/edit',
  '/company/jobs/new',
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
  '/company/invoices',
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

// A ":param" segment matches any non-empty segment; others must be equal.
function routeMatches(route, segments) {
  var parts = route.split('/');
  if (parts.length !== segments.length) return false;
  for (var i = 1; i < parts.length; i++) {
    if (parts[i].charAt(0) === ':') {
      if (segments[i] === '') return false;
    } else if (parts[i] !== segments[i]) {
      return false;
    }
  }
  return true;
}

function isAppRoute(path) {
  var segments = path.split('/');
  for (var i = 0; i < ROUTES.length; i++) {
    if (routeMatches(ROUTES[i], segments)) return true;
  }
  return false;
}

function handler(event) {
  var request = event.request;
  // React Router treats /login/ as /login.
  var path = request.uri;
  while (path.length > 1 && path.charAt(path.length - 1) === '/') {
    path = path.slice(0, -1);
  }
  if (isAppRoute(path)) {
    request.uri = '/index.html';
  }
  return request;
}
