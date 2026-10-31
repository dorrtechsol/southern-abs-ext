# Southern Abstracts website

A local redesign built for eventual GitHub Pages hosting. The current live site and domain are untouched.

## Preview

Requires Node.js 22 or newer. No dependencies to install.

```sh
npm run dev
```

Open http://127.0.0.1:4173. Restart the server after editing page templates or assets so the generated files are rebuilt.

```sh
npm run build
npm run check
```

The generated website is in [site](./site/). Page templates are in [scripts/build.mjs](./scripts/build.mjs), service descriptions in [content/services](./content/services/), and styling, images, and browser behavior in [assets](./assets/). The original reference export is local-only and excluded from Git because it contains unused WordPress plugin files and credentials. Builds do not need that export. Unverified historical prices are omitted; confirm these before launch.

## Forms

Both forms start in preview mode. Validation, conditional sections, name rows, and review screens work; no email is sent. Values remain in the current page only, with no browser storage.

The [configuration](./assets/config.js) contains the public Web3Forms access key and preview switch. Keep preview enabled until recipients, spam protection, and delivery have been tested. Additional-email information is included as a field, not an automatic CC on the free plan. M365 acknowledgments are not connected yet; they will run separately through the mailbox, never through credentials in browser code. The order and contact notification subjects have distinct fixed prefixes for that automation.

Both forms include a hidden honeypot and Web3Forms Free-compatible hCaptcha at the final review step. Preview mode does not load CAPTCHA or send emails. Before enabling delivery, make **hCaptcha mandatory in the Web3Forms dashboard** for the access key, then set `hcaptchaEnforcedAtProvider: true` and `preview: false` in configuration. The local flag records your setup; actual enforcement must happen at Web3Forms because browser checks can be bypassed. See [Web3Forms hCaptcha instructions](https://docs.web3forms.com/getting-started/customizations/spam-protection/hcaptcha). No separate hCaptcha account is needed for its shared free-plan key.

Sending stays blocked until the enforcement flag is set and a CAPTCHA token is present. Test real acceptance, rejection, expiry, and email delivery with your configured account before launch. Tokens are reset after delivery attempts. Do not add Microsoft 365 passwords or tokens to this repository.

## GitHub Pages staging

The site uses relative URLs, so it supports a GitHub Pages project path as well as a root domain. Build and upload only the generated [site](./site/) directory to Pages. Do not publish the entire repository or reference export.

The [Pages workflow](./.github/workflows/pages.yml) builds and checks the site, then deploys only the generated directory when you push to `main`. On GitHub, open **Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**. Then push to `main`, or manually run the workflow from the Actions tab. The successful deployment shows the preview URL, typically `https://USERNAME.github.io/REPOSITORY/`. Include the source, content, and assets in your push; the ignored reference export must not be published.

The generated pages include `noindex,nofollow` and a blocking robots file for staging; these discourage indexing, but the preview is not private. There is no custom-domain configuration. Domain changes and live launch require explicit approval. GitHub Pages availability for private repositories depends on your GitHub plan.

## Content review

See [SITE-AUDIT.md](./SITE-AUDIT.md) for original-site findings. Confirm research periods, pricing, current staff details, and business claims before launch. The order form preserves the existing 30-year residential selection; the source service description says typically 35 years and still needs reconciliation.
