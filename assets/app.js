const config = window.SAI_CONFIG || { preview: true, web3formsAccessKey: '' };
const preview = config.preview !== false || !config.web3formsAccessKey;
document.querySelector('[data-preview-banner]').hidden = !preview;

if ('IntersectionObserver' in window) {
  const mobileReveal = window.matchMedia('(max-width: 700px)').matches;
  const revealObserver = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      const target = entry.target;
      if (mobileReveal) {
        if (!entry.isIntersecting) {
          // Only prepare content below the fold; leave anything already visible alone.
          if (entry.rootBounds && entry.boundingClientRect.top >= entry.rootBounds.bottom) {
            target.classList.add('reveal-pending');
          }
          continue;
        }

        observer.unobserve(target);
        if (target.classList.contains('reveal-pending')) {
          target.classList.replace('reveal-pending', 'enter-view');
        }
        continue;
      }

      if (!entry.isIntersecting || entry.intersectionRatio < 0.12) continue;
      observer.unobserve(target);
      target.classList.add('enter-view');
    }
  }, { threshold: mobileReveal ? 0 : 0.12 });

  document.querySelectorAll('.section-heading, .featured-services .service-card, .local-grid > *, .cta-inner').forEach(element => {
    revealObserver.observe(element);
  });

  const hero = document.querySelector('.hero');
  const photoToggle = hero?.querySelector('.photo-toggle');
  let photoInView = false;
  let photoPaused = false;

  function syncPhotoMotion() {
    hero.dataset.photoMotion = photoInView && !photoPaused ? 'playing' : 'paused';
  }

  if (photoToggle) {
    const photoObserver = new IntersectionObserver(entries => {
      photoInView = entries[entries.length - 1].isIntersecting;
      syncPhotoMotion();
    });
    photoObserver.observe(hero);
    photoToggle.hidden = false;
    photoToggle.addEventListener('click', () => {
      photoPaused = !photoPaused;
      photoToggle.textContent = photoPaused ? 'Play photo motion' : 'Pause photo motion';
      syncPhotoMotion();
    });
  }
}

const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  navigation.classList.toggle('open', open);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
    menu.focus();
  }
});

document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    document.querySelectorAll('[data-category]').forEach(item => {
      item.hidden = button.dataset.filter !== 'all' && item.dataset.category !== button.dataset.filter;
    });
  });
});

function syncConditional(toggle) {
  const panel = document.getElementById(toggle.dataset.reveal);
  panel.hidden = !toggle.checked;
  toggle.setAttribute('aria-expanded', String(toggle.checked));
  panel.querySelectorAll('input,textarea,button').forEach(input => { input.disabled = !toggle.checked; });
}
document.querySelectorAll('[data-reveal]').forEach(toggle => {
  syncConditional(toggle);
  toggle.addEventListener('change', () => syncConditional(toggle));
});

let nameIndex = 0;
function addNameRow() {
  nameIndex++;
  const n = nameIndex;
  const row = document.createElement('fieldset');
  row.className = 'name-row';
  row.innerHTML = `<legend>Name / record ${n}</legend><div class="form-grid"><label class="field full"><span>Name(s)</span><input type="text" name="certificate_name_${n}" maxlength="500"></label><label class="field"><span>From</span><input type="date" name="certificate_from_${n}"></label><label class="field"><span>Through</span><input type="date" name="certificate_through_${n}"></label><label class="field"><span>COB</span><input type="text" name="certificate_cob_${n}" maxlength="50"></label><label class="field"><span>Folio</span><input type="text" name="certificate_folio_${n}" maxlength="50"></label></div>${n > 1 ? '<button class="text-button remove-name" type="button">Remove this record</button>' : ''}`;
  row.querySelector('.remove-name')?.addEventListener('click', () => {
    row.remove();
    document.querySelector('[data-add-name]').focus();
  });
  document.getElementById('name-rows').append(row);
  const toggle = document.querySelector('[data-reveal="conveyance-details"]');
  if (toggle) syncConditional(toggle);
  return row;
}
if (document.getElementById('name-rows')) {
  addNameRow();
  document.querySelector('[data-add-name]').addEventListener('click', () => addNameRow().querySelector('input').focus());
}

function labelFor(form, name) {
  const input = form.elements.namedItem(name);
  if (input instanceof HTMLElement) {
    return input.closest('label')?.querySelector('span')?.textContent.trim().replace(/\s*\*$/, '') || name.replaceAll('_', ' ');
  }
  if (name === 'certificate_scope') return 'Certificate name-search scope';
  return name.replaceAll('_', ' ');
}
// Shared site key documented for Web3Forms Free. Web3Forms verifies the tokens.
const hcaptchaSiteKey = '50b2fe65-b00b-4b9e-ad62-3ba471098be2';
let captchaLoader;
function loadCaptcha() {
  if (window.hcaptcha) return Promise.resolve(window.hcaptcha);
  if (!captchaLoader) {
    captchaLoader = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => reject(new Error('CAPTCHA load timed out')), 15000);
      script.src = 'https://js.hcaptcha.com/1/api.js?render=explicit&recaptchacompat=off';
      script.async = true;
      script.onload = () => {
        clearTimeout(timeout);
        if (window.hcaptcha) resolve(window.hcaptcha);
        else reject(new Error('CAPTCHA unavailable'));
      };
      script.onerror = () => { clearTimeout(timeout); reject(new Error('CAPTCHA unavailable')); };
      document.head.append(script);
    }).catch(error => { captchaLoader = null; throw error; });
  }
  return captchaLoader;
}
document.querySelectorAll('[data-form]').forEach(form => {
  const review = form.querySelector('.submission-review');
  const status = form.querySelector('.form-status');
  const confirm = form.querySelector('[data-confirm]');
  const actions = form.querySelector('.form-actions');
  form.querySelector('[data-form-preview]').hidden = !preview;
  confirm.innerHTML = `${preview ? 'Finish Preview' : 'Confirm & Send'} <span aria-hidden="true">↗</span>`;
  let pending = null;
  let sending = false;
  let widgetId = null;
  let captchaToken = '';
  const captchaPanel = document.createElement('div');
  captchaPanel.className = 'captcha-panel';
  const captchaHelp = document.createElement('p');
  captchaHelp.className = 'fieldset-note';
  captchaHelp.textContent = preview ? 'Spam protection: honeypot enabled. A security check will be required when email delivery is activated.' : 'Complete the security check before sending.';
  const captchaMount = document.createElement('div');
  captchaPanel.append(captchaHelp, captchaMount);
  review.insertBefore(captchaPanel, review.querySelector('.form-actions'));

  async function prepareCaptcha() {
    if (preview || config.hcaptchaEnforcedAtProvider !== true || widgetId !== null) return;
    try {
      const api = await loadCaptcha();
      widgetId = api.render(captchaMount, {
        sitekey: hcaptchaSiteKey, size: 'compact',
        callback: token => { captchaToken = token; },
        'expired-callback': () => { captchaToken = ''; },
        'error-callback': () => {
          captchaToken = '';
          showStatus('The security check is unavailable. Please try again or call (504) 361-0206.', true);
        }
      });
    } catch {
      showStatus('The security check could not load. Please check your connection or call (504) 361-0206. Your entries have been kept.', true);
    }
  }

  function showStatus(text, error = false) {
    status.textContent = text;
    status.classList.toggle('error', error);
    status.focus();
  }
  function validateOrder() {
    if (form.dataset.form !== 'order') return true;
    if (!form.querySelector('#research input[type=checkbox]:checked, #certificates input[type=checkbox]:checked')) {
      showStatus('Please select at least one research service or certificate.', true);
      return false;
    }
    const cert = form.querySelector('[name=conveyance_certificates]');
    if (cert.checked && !form.querySelector('[name=certificate_scope]:checked')) {
      showStatus('Please select a name-search scope for the conveyance & mortgage certificates.', true);
      return false;
    }
    for (const row of cert.checked ? form.querySelectorAll('.name-row') : []) {
      const from = row.querySelector('[name^=certificate_from]').value;
      const through = row.querySelector('[name^=certificate_through]').value;
      if (from && through && through < from) {
        showStatus('A certificate “through” date must be on or after its “from” date.', true);
        return false;
      }
    }
    return true;
  }
  form.addEventListener('input', event => {
    if (event.target.closest('.captcha-panel')) return;
    if (sending) return;
    pending = null;
    review.hidden = true;
    actions.hidden = false;
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (sending || !form.reportValidity() || !validateOrder()) return;
    const data = new FormData(form);
    if (data.get('botcheck')) {
      pending = null;
      review.hidden = true;
      actions.hidden = false;
      showStatus('This submission could not be accepted. Please call (504) 361-0206 if you need assistance.', true);
      return;
    }
    pending = [...data.entries()].filter(([key, value]) => !['botcheck', 'h-captcha-response', 'g-recaptcha-response'].includes(key) && String(value).trim());
    const list = review.querySelector('dl');
    list.replaceChildren();
    for (const [name, value] of pending) {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = labelFor(form, name);
      detail.textContent = value;
      row.append(term, detail); list.append(row);
    }
    status.textContent = '';
    review.hidden = false;
    actions.hidden = true;
    review.focus();
    review.scrollIntoView({ block: 'start' });
    prepareCaptcha();
  });
  form.querySelector('[data-edit]').addEventListener('click', () => {
    review.hidden = true;
    actions.hidden = false;
    pending = null;
    form.querySelector('input:not([type=checkbox]):not([type=radio])').focus();
  });
  confirm.addEventListener('click', async () => {
    if (!pending || sending) return;
    if (form.elements.botcheck.value) {
      showStatus('This submission could not be accepted. Please call (504) 361-0206 if you need assistance.', true);
      return;
    }
    if (preview) {
      review.hidden = true; actions.hidden = false;
      showStatus('Preview complete. Your form passed validation. No order was placed and no email was sent. Your entries are still here so you can keep testing.');
      pending = null;
      return;
    }
    if (config.hcaptchaEnforcedAtProvider !== true) {
      showStatus('Online submissions are not ready yet. Please call (504) 361-0206 to place your request.', true);
      return;
    }
    if (!captchaToken || widgetId === null || !window.hcaptcha?.getResponse(widgetId)) {
      showStatus('Please complete the security check before sending.', true);
      prepareCaptcha();
      return;
    }
    sending = true;
    confirm.disabled = true;
    const edit = form.querySelector('[data-edit]'); edit.disabled = true;
    const payload = Object.fromEntries(pending);
    payload.access_key = config.web3formsAccessKey;
    payload.subject = form.dataset.form === 'order' ? '[SAI Website Order] New research request' : '[SAI Website Contact] New inquiry';
    payload.from_name = 'Southern Abstracts Website';
    payload.botcheck = '';
    payload['h-captcha-response'] = captchaToken;
    try {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload), signal: AbortSignal.timeout(30000)
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error('Submission rejected');
      form.reset();
      form.querySelectorAll('[data-reveal]').forEach(syncConditional);
      review.hidden = true; actions.hidden = false; pending = null;
      showStatus('Thank you. Your request has been received. Requested services and dates are subject to confirmation by our team.');
    } catch {
      showStatus('We could not confirm delivery. Your entries have been kept. Please call (504) 361-0206 before retrying if you are unsure whether your request arrived.', true);
    } finally {
      captchaToken = '';
      if (widgetId !== null) window.hcaptcha?.reset(widgetId);
      sending = false; confirm.disabled = false; edit.disabled = false;
    }
  });
});
