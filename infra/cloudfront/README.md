# CloudFront setup for the web app

The app is served from S3 through CloudFront: `dev.workfloow.app` (distribution `E23KI27ECO43CR`) and `app.workfloow.app` (`E296HFIQMJKLWI`). This folder holds the two pieces of CloudFront configuration the app relies on. They are applied by hand in the AWS console.

| File | What it is |
|---|---|
| `spa-routing.js` | CloudFront Function. It serves `index.html` for the app's routes and passes every other path to S3. |
| `publish-function.sh` | Publishes `spa-routing.js` to a CloudFront function when it has changed. The deploy workflows run it. |
| `security-headers.json` | The full set of response headers we want, including a CSP and Permissions-Policy. Both distributions are on CloudFront's Free plan, which only allows AWS's managed headers policies, so these values are not applied yet (see step 4). |

## Why

Single-page app routes such as `/login` are not files in S3. With only an error page that serves `index.html` with a 200, every unknown path and every missing file (`/assets/old-chunk.js`, `/robots.txt`) also returns 200 with the app's HTML. The function tells real routes apart from everything else, so the error page can return a real 404.

## Apply

Do dev first and check it, then repeat for prod. Keep this order: the function must be live before the error pages change, or every app route returns 404.

1. **CloudFront > Functions > Create function**
   - Name: `workfloow-dev-spa-routing` (or `workfloow-prod-spa-routing`)
   - Runtime: `cloudfront-js-2.0`
   - Paste `spa-routing.js` and save.
   - On the **Test** tab (viewer request), check that `/company/jobs/1/details` becomes `/index.html` and `/no-such-page` is unchanged. Both must report **Success**: an unknown path checks every route, so it is the one that would hit CloudFront's per-request limits.
   - **Publish**.
2. **Distribution > Behaviors > Default (\*) > Edit**
   - Function associations, Viewer request: CloudFront Functions, `workfloow-<env>-spa-routing`.
   - Response headers policy: **SecurityHeadersPolicy** (managed; not "CORS-and-SecurityHeadersPolicy", which also allows any origin).
   - Save, and wait until the distribution's Last modified shows a date instead of "Deploying".
3. **Distribution > Error pages**: edit both the 403 and 404 entries.
   - Response page path: `/index.html`
   - HTTP response code: **404** (it is 200 today)
   - Error caching minimum TTL: 10
4. **Headers not covered yet.** The managed SecurityHeadersPolicy adds Strict-Transport-Security (`max-age=31536000`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin` and `X-XSS-Protection`. It has no CSP or Permissions-Policy. A custom policy with the values in `security-headers.json` needs the Business plan; on the Free plan they would have to be added by a viewer-response CloudFront Function instead.

   The CSP is applied anyway: the build writes it into `index.html` as a `<meta>` tag (`infra/csp/csp.ts`, a Vite plugin). It is enforced, not report-only, and allows inline scripts only by hash. Add a new third-party origin there, or the browser blocks it.

## Check

```sh
D=https://dev.workfloow.app
for p in / /login /company/jobs/1/details /no-such-page /assets/missing.js; do
  echo "$p $(curl -s -o /dev/null -w '%{http_code}' "$D$p")"
done                                   # expect 200 200 200 404 404
curl -s -o /dev/null -D - "$D/login" | grep -iE 'strict-transport|x-content-type|x-frame|referrer-policy'
```

Right after a save, some edge locations can briefly serve the previous configuration (for example, no headers). Check again once the deployment has finished.

## When routes change

`spa-routing.test.ts` fails if `ROUTES` in `spa-routing.js` no longer matches the routes in `src/App.tsx`, and the deploy workflows stop at the unit tests until it does. Once it matches, the next deploy publishes it.

`deploy-dev.yml` and `deploy-prod.yml` run `publish-function.sh` with `workfloow-dev-spa-routing` or `workfloow-prod-spa-routing`, before the S3 upload. It does nothing when the live function already has the same code. When the code has changed, it tests the new code in CloudFront (an app route must become `/index.html`, an unknown path must pass through) and only then publishes. If any step fails, the deploy stops before the site changes.

The deploy roles (`github-actions-dev-role`, `github-actions-prod-role`) have an inline policy, `publish-spa-routing-function`, that allows `cloudfront:GetFunction`, `DescribeFunction`, `UpdateFunction`, `TestFunction` and `PublishFunction` on their own function only.

To publish by hand, with AWS credentials: `bash infra/cloudfront/publish-function.sh workfloow-dev-spa-routing`. Add `FORCE=1` to publish even when nothing changed.
