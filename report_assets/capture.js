// Capture screenshots of HealthHeaven pages (public + patient + admin)
const puppeteer = require('puppeteer-core');
const path = require('path');
const OUT = path.join(__dirname);

const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://localhost:5173';

async function shoot(page, name, url, opts = {}) {
  try {
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
    await new Promise(r => setTimeout(r, opts.wait || 1800));
    if (opts.scroll) await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight * (arguments[0] || 0.35)));
    await page.screenshot({ path: path.join(OUT, name), fullPage: !!opts.full });
    console.log('saved', name);
  } catch (e) { console.log('FAIL', name, e.message); }
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--window-size=1440,900', '--force-device-scale-factor=1'],
    defaultViewport: { width: 1440, height: 900 }
  });
  const page = await browser.newPage();

  await shoot(page, 'shot_home.png', `${BASE}/`, { full: false });
  await shoot(page, 'shot_about.png', `${BASE}/about`);
  await shoot(page, 'shot_services.png', `${BASE}/services`);
  await shoot(page, 'shot_doctors.png', `${BASE}/doctors`);
  await shoot(page, 'shot_bloodbank.png', `${BASE}/blood-bank`);
  await shoot(page, 'shot_ambulance.png', `${BASE}/ambulance`);
  await shoot(page, 'shot_contact.png', `${BASE}/contact`);
  await shoot(page, 'shot_login.png', `${BASE}/login`);
  await shoot(page, 'shot_register.png', `${BASE}/register`);

  // Doctor detail - get first doctor id
  let docId = null;
  try {
    docId = await page.evaluate(async () => {
      const r = await fetch('/api/v1/doctors');
      const j = await r.json();
      const d = j.data?.doctors?.[0] || j.data?.[0] || j.doctors?.[0] || j[0];
      return d?._id;
    });
  } catch (e) { console.log('docid fail', e.message); }
  if (docId) await shoot(page, 'shot_doctordetail.png', `${BASE}/doctors/${docId}`);

  // Patient login
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
  try {
    await page.evaluate(() => {
      // Try the 'Fill Patient' demo button if present
      const btns = [...document.querySelectorAll('button')];
      const b = btns.find(b => /patient/i.test(b.innerText));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 500));
    await page.evaluate(() => {
      const forms = document.querySelectorAll('form');
      const submit = forms[0] ? forms[0].querySelector('button[type=submit], button') : null;
      if (submit) submit.click();
    });
    await new Promise(r => setTimeout(r, 2500));
    await page.screenshot({ path: path.join(OUT, 'shot_patient_home.png') });
    console.log('saved shot_patient_home.png url=', page.url());
    await shoot(page, 'shot_patient_appointments.png', `${BASE}/patient/appointments`);
    await shoot(page, 'shot_patient_ambulance.png', `${BASE}/patient/ambulance`);
    await shoot(page, 'shot_patient_profile.png', `${BASE}/patient/profile`);
  } catch (e) { console.log('patient login fail', e.message); }

  // Admin login (new page to clear cookies? cookies shared; logout first)
  try {
    await page.evaluate(async () => { await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' }); });
  } catch {}
  await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
  try {
    await page.evaluate(() => {
      const btns = [...document.querySelectorAll('button')];
      const b = btns.find(b => /^\s*fill admin\s*$/i.test(b.innerText) || /admin/i.test(b.innerText));
      if (b) b.click();
    });
    await new Promise(r => setTimeout(r, 500));
    await page.evaluate(() => {
      const forms = document.querySelectorAll('form');
      const submit = forms[0] ? forms[0].querySelector('button[type=submit], button') : null;
      if (submit) submit.click();
    });
    await new Promise(r => setTimeout(r, 2500));
    await page.screenshot({ path: path.join(OUT, 'shot_admin_overview.png') });
    console.log('saved shot_admin_overview.png url=', page.url());
    await shoot(page, 'shot_admin_appointments.png', `${BASE}/admin/appointments`);
    await shoot(page, 'shot_admin_doctors.png', `${BASE}/admin/doctors`);
    await shoot(page, 'shot_admin_patients.png', `${BASE}/admin/patients`);
    await shoot(page, 'shot_admin_bloodbank.png', `${BASE}/admin/blood-bank`);
    await shoot(page, 'shot_admin_ambulance.png', `${BASE}/admin/ambulance`);
    await shoot(page, 'shot_admin_services.png', `${BASE}/admin/services`);
    await shoot(page, 'shot_admin_contact.png', `${BASE}/admin/contact`);
  } catch (e) { console.log('admin login fail', e.message); }

  await browser.close();
  console.log('DONE');
})();
