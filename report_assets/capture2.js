const puppeteer = require('puppeteer-core');
const path = require('path');
const OUT = path.join(__dirname);
const CHROME = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const BASE = 'http://localhost:5173';

async function shoot(page, name, url) {
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(OUT, name) });
  console.log('saved', name, page.url());
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME, headless: 'new',
    args: ['--window-size=1440,900'], defaultViewport: { width: 1440, height: 900 }
  });
  const page = await browser.newPage();

  async function login(email, password) {
    await page.goto(`${BASE}/login`, { waitUntil: 'networkidle0' });
    await new Promise(r => setTimeout(r, 800));
    await page.click('input[type="email"], input[placeholder*="example"]');
    await page.evaluate(() => { document.querySelector('input[type="email"], input[placeholder*="example"]').value = ''; });
    await page.type('input[type="email"], input[placeholder*="example"]', email, { delay: 20 });
    await page.type('input[type="password"]', password, { delay: 20 });
    await Promise.all([
      page.waitForNavigation({ timeout: 15000 }).catch(() => {}),
      page.click('button[type="submit"]')
    ]);
    await new Promise(r => setTimeout(r, 1500));
    console.log('after login url=', page.url());
  }

  await login('patient@healthheaven.com', 'Patient@HealthHeaven2025!');
  await shoot(page, 'shot_patient_home.png', `${BASE}/patient/dashboard`);
  await shoot(page, 'shot_patient_appointments.png', `${BASE}/patient/appointments`);
  await shoot(page, 'shot_patient_ambulance.png', `${BASE}/patient/ambulance`);
  await shoot(page, 'shot_patient_profile.png', `${BASE}/patient/profile`);

  await page.evaluate(async () => { await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'include' }); });
  await new Promise(r => setTimeout(r, 800));

  await login('admin@healthheaven.com', 'Admin@HealthHeaven2025!');
  await shoot(page, 'shot_admin_overview.png', `${BASE}/admin`);
  await shoot(page, 'shot_admin_appointments.png', `${BASE}/admin/appointments`);
  await shoot(page, 'shot_admin_doctors.png', `${BASE}/admin/doctors`);
  await shoot(page, 'shot_admin_patients.png', `${BASE}/admin/patients`);
  await shoot(page, 'shot_admin_bloodbank.png', `${BASE}/admin/blood-bank`);
  await shoot(page, 'shot_admin_ambulance.png', `${BASE}/admin/ambulance`);
  await shoot(page, 'shot_admin_services.png', `${BASE}/admin/services`);
  await shoot(page, 'shot_admin_contact.png', `${BASE}/admin/contact`);

  await browser.close();
  console.log('DONE');
})();
