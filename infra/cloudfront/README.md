# CloudFront setup for the web app

The app is served from S3 through CloudFront: `dev.workfloow.app` (distribution `E23KI27ECO43CR`) and `app.workfloow.app` (`E296HFIQMJKLWI`). This folder holds the two pieces of CloudFront configuration the app relies on. They are applied by hand in the AWS console.

| File | What it is |
|---|---|
| `spa-routing.js` | CloudFront Function. It serves `index.html` for the app's routes and passes every other path to S3. |
| `security-headers.json` | Values for the response headers policy. |

## Why

Single-page app routes such as `/login` are not files in S3. With only an error page that serves `index.html` with a 200, every unknown path and every missing file (`/assets/old-chunk.js`, `/robots.txt`) also returns 200 with the app's HTML. The function tells real routes apart from everything else, so the error page can return a real 404.

## Apply

Do dev first and check it, then repeat for prod. Keep this order: the function must be live before the error pages change, or every app route returns 404.

1. **CloudFront > Functions > Create function**
   - Name: `workfloow-dev-spa-routing` (or `workfloow-prod-spa-routing`)
   - Runtime: `cloudfront-js-2.0`
   - Paste `spa-routing.js` and save.
   - On the **Test** tab (viewer request), check that `/company/jobs/1/details` becomes `/index.html` and `/no-such-page` is unchanged.
   - **Publish**.
2. **Distribution > Behaviors > Default (\*) > Edit > Function associations**
   - Viewer request: CloudFront Functions, `workfloow-<env>-spa-routing`.
   - Save, and wait for the distribution to finish deploying.
3. **Distribution > Error pages**: edit both the 403 and 404 entries.
   - Response page path: `/index.html`
   - HTTP response code: **404** (it is 200 today)
   - Error caching minimum TTL: 10
4. **Policies > Response headers > Create response headers policy**
   - Name: `workfloow-<env>-security-headers`.
   - Enter the values from `security-headers.json`. In the `Content-Security-Policy-Report-Only` value, replace `__API_ORIGIN__` with `api.dev2.workfloow.app` (dev) or `api.workfloow.app` (prod).
   - Attach the policy to **every** behavior of the distribution.

## Check

```sh
D=https://dev.workfloow.app
for p in / /login /company/jobs/1/details /no-such-page /assets/missing.js; do
  echo "$p $(curl -s -o /dev/null -w '%{http_code}' "$D$p")"
done                                   # expect 200 200 200 404 404
curl -sI "$D/login" | grep -iE 'strict-transport|x-content-type|x-frame|referrer-policy|content-security|permissions-policy'
```

Then use the signed-in app on dev (maps, uploads, Google sign-in, Paddle checkout, notifications) with the browser console open. Each `[Report Only]` CSP message names a source the policy is missing. Once dev runs with none, the report-only value can become the enforced `Content-Security-Policy`.

## When routes change

`spa-routing.test.ts` fails if `ROUTES` in `spa-routing.js` no longer matches the routes in `src/App.tsx`. After updating the file, paste it into both CloudFront functions and publish again. Until then the new route still works, but returns a 404 status.
