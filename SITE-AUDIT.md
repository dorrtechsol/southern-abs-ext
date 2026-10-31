# Southern Abstracts website review

Reviewed October 31, 2026 from the supplied Simply Static ZIP. Original extracted files are in [reference-export](./reference-export/). No redesign or live-site changes have been made.

## Inventory

The export contains 2,578 files, approximately 53.7 MB. Most are WordPress theme, plugin, and library assets rather than business content. The repository had no existing application or commits at the time of review.

Primary pages: Home, About Us, Services, Order Form, Location, Contact Us. There are eleven individual service pages, a Jefferson Certificate Corporation partner page, three author archives, and six slide pages. Author and slide pages should be assessed for search traffic before excluding or redirecting them.

The existing site uses WordPress theme1391, jQuery, Nivo Slider, and Contact Form 7. The theme sets a 1,034px minimum body width. The exported forms post to page URLs and use the WordPress Contact Form 7 REST API; a static host alone cannot process them. WordPress search also needs replacement or removal.

## Design direction

Preserve the cedar logo, Southern Abstracts name, Jefferson Parish focus, local imagery, existing navigation, business information, and useful service URLs. Use the logo's evergreen, cream, and burgundy as restrained brand accents. The exported logo is only 84 by 100 pixels, so a larger original would help.

Modernize with responsive layouts, clearer type, more whitespace, consistent buttons, visible phone and order links, and readable service sections. Use one strong local hero photograph instead of relying on a rotating slideshow. Keep the tone established and professional.

## Forms to preserve

### Contact

Name, email, subject, message. The exported validation requires subject even though its label does not say required; name and email are required, message optional.

### Order

- Client: name, attention, address, email, phone, additional email to copy, client file number, date needed. Name, attention, address, email, and client file number are currently required.
- Property: municipal address (required), lots, square, subdivision, condominium, unit, alternate description, present owners, proposed buyers/to-acquire names.
- Research: 30-year residential abstract, 55-year commercial abstract, 10-year/2-link abstract, present-owner acquisition-forward search, existing research update and SAI file number, current title/deed copies, probate research and names, other research description.
- Conveyance/mortgage certificates: request checkbox; two name-search scope options; three rows of names, from/through dates, COB, and folio. Instructions state names are researched exactly as supplied unless variations are requested.
- Other certificates: four-year parish tax research, current-year tax information, combined tax sale/paving/sewerage/water lien certificates, tax sale only, UCC certificate and names. The UCC label requests a tax ID if available, but no dedicated tax ID field was found.
- Comments/special instructions. No file-upload control was found in either business form.

Use clearly labeled fieldsets and mobile-friendly fields. Show dependent certificate/update/probate details when selected, and allow additional name rows. Confirm whether certificate scope options should be mutually exclusive; the current implementation allows both. Preserve values on submission failure and show success only after backend acceptance.

The export does not contain Contact Form 7 mail templates, recipient configuration, delivery logs, or evidence of existing auto-response behavior. Those settings need to be recovered separately or specified anew.

## Submission and acknowledgment options

Checked [Web3Forms pricing](https://web3forms.com/pricing) on October 31, 2026: free includes 250 monthly submissions and unlimited forms. Autoresponders/auto reply, multiple recipients, and CC are paid features. No free auto-reply allowance is advertised. Pricing rendered differently before and after client-side updates, so confirm the current charge directly before purchasing.

1. Web3Forms Free fits low-volume delivery to one recipient if emailed customer acknowledgments and automatic CC are unnecessary. An on-page success message is distinct from an emailed acknowledgment.
2. Web3Forms Pro provides managed auto-replies and recipient features, with less custom maintenance.
3. A custom serverless or hosted endpoint can validate both forms, send the office notification and a customer receipt, and handle the optional copy recipient. It still needs a transactional email service or authorized SMTP account; free usage depends on that provider and volume.

For a custom endpoint, keep email credentials server-side, verify the sending domain, validate fields and lengths, use fixed sender and office-recipient configuration, prevent email-header injection, verify spam protection server-side, limit request rates, and suppress duplicate sends on retries. Limit optional copy recipients so the form cannot become an open email relay. Avoid placing full sensitive order details in acknowledgment emails by default. An acknowledgment should confirm receipt, not promise an accepted order or turnaround.

Choose the deployment platform and estimate monthly submissions before selecting the backend. Plan roughly two outgoing messages per normal submission, plus any approved copy recipients. Use a reliable queue or persistent submission record if missed orders are unacceptable.

## Content checks before launch

- About says founded in 1983 but also refers to the president's experience over the past 31 years. Verify current wording and personnel.
- Verify the 24–48 hour turnaround and 200,000 in-house file claims.
- Services describes residential abstracts as typically 35 years; the order form offers 30 years. Confirm the intended products.
- Verify all published fees before carrying them forward.
- Confirm address: 217 Huey P Long Avenue, Gretna, LA 70053; phone: 504-361-0206.
- Preserve original UTF-8 encoding when migrating copy; avoid introducing character corruption during extraction.
- Preserve useful page URLs and metadata; provide redirects for routes that change.

## Suggested next implementation

Build a responsive homepage and shared navigation/footer first, then the service and company pages and both forms. Keep the export as a reference rather than shipping its unused WordPress assets. Connect and test form processing after hosting, recipient addresses, expected volume, and acknowledgment copy are established. Verify mobile layouts, keyboard access, validation, spam rejection, duplicate handling, failed delivery behavior, office notification, and customer acknowledgment before launch.
