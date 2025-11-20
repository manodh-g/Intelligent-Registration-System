/* app.js - interactive logic for upgraded registration form (purple theme) */

/* ---------- sample country/state/city dataset (demo) ---------- */
const COUNTRY_DATA = {
  "India": {
    "Gujarat": ["Vadodara", "Ahmedabad", "Surat"],
    "Maharashtra": ["Mumbai", "Pune", "Nagpur"],
    "Karnataka": ["Bengaluru", "Mysore", "Mangalore"]
  },
  "United Kingdom": {
    "England": ["London", "Manchester"],
    "Scotland": ["Edinburgh", "Glasgow"]
  },
  "United States": {
    "California": ["San Francisco", "Los Angeles"],
    "Texas": ["Austin", "Dallas"]
  }
};

/* disposable domains small list */
const DISPOSABLE = ["tempmail.com","mailinator.com","10minutemail.com","dispostable.com","maildrop.cc","guerrillamail.com"];

/* DOM refs */
const dom = (id) => document.getElementById(id);
const form = dom('regForm');
const submitBtn = dom('submitBtn');

const F = {
  title: dom('title'),
  firstName: dom('firstName'),
  lastName: dom('lastName'),
  age: dom('age'),
  email: dom('email'),
  phone: dom('phone'),
  country: dom('country'),
  state: dom('state'),
  city: dom('city'),
  password: dom('password'),
  confirmPassword: dom('confirmPassword'),
  terms: dom('terms'),
  emailSuggestion: dom('emailSuggestion'),
  pwdBar: dom('pwdBar')
};

/* utility helpers */
function elError(field){
  const next = field.parentElement.querySelector('.error');
  return next;
}
function setErr(field, text){
  const e = elError(field);
  if(e) e.textContent = text || '';
  field.classList.toggle('invalid', !!text);
  field.parentElement.classList.toggle('valid', !text && field.value);
  if(text){
    // shake effect
    field.animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:220});
  }
}
function isDisposable(email){
  const domain = (email.split('@')[1] || '').toLowerCase();
  return DISPOSABLE.includes(domain);
}

/* populate countries */
function loadCountries(){
  const c = F.country;
  c.innerHTML = '<option value="">Select country</option>';
  Object.keys(COUNTRY_DATA).forEach(name => {
    const opt = document.createElement('option'); opt.value = name; opt.textContent = name; c.appendChild(opt);
  });
}

/* cascading */
function populateStates(country){
  const s = F.state; s.innerHTML = '<option value="">Select state</option>'; F.city.innerHTML = '<option value="">Select city</option>'; F.city.disabled = true;
  if(!country || !COUNTRY_DATA[country]){ s.disabled = true; return; }
  Object.keys(COUNTRY_DATA[country]).forEach(st => {
    const o = document.createElement('option'); o.value = st; o.textContent = st; s.appendChild(o);
  });
  s.disabled = false;
}
function populateCities(country, state){
  const c = F.city; c.innerHTML = '<option value="">Select city</option>';
  if(!country || !state || !COUNTRY_DATA[country] || !COUNTRY_DATA[country][state]){ c.disabled = true; return; }
  COUNTRY_DATA[country][state].forEach(ct => { const o = document.createElement('option'); o.value = ct; o.textContent = ct; c.appendChild(o); });
  c.disabled = false;
}

/* phone auto-format simple */
function formatPhone(v){
  // keep digits and plus
  let s = v.replace(/[^\d+]/g,'');
  if(s.startsWith('+') && s.length>3){
    return s.replace(/(\+\d{2})(\d{4})(\d{0,})/, '$1 $2 $3').trim();
  }
  return s;
}

/* password strength scoring */
function pwdScore(p){
  let score = 0;
  if(p.length >= 8) score++;
  if(/[A-Z]/.test(p) && /[a-z]/.test(p)) score++;
  if(/\d/.test(p)) score++;
  if(/[^A-Za-z0-9]/.test(p)) score++;
  return Math.min(score,4);
}
function updatePwdUI(){
  const p = F.password.value||'';
  const bar = F.pwdBar;
  const s = pwdScore(p);
  const pct = (s/4)*100;
  bar.style.width = pct + '%';
  if(s<=1) bar.style.background = '#ff7a7a';
  else if(s===2) bar.style.background = '#f1c40f';
  else if(s===3) bar.style.background = 'linear-gradient(90deg,#7b61ff,#b76bff)';
  else bar.style.background = 'linear-gradient(90deg,#2ee6a7,#1fd39a)';
  // update rule highlights
  document.getElementById('rule-length').style.opacity = p.length>=8 ? '0.9':'0.45';
  document.getElementById('rule-upper').style.opacity = /[A-Z]/.test(p) ? '0.9':'0.45';
  document.getElementById('rule-number').style.opacity = /\d/.test(p) ? '0.9':'0.45';
  document.getElementById('rule-symbol').style.opacity = /[^A-Za-z0-9]/.test(p) ? '0.9':'0.45';
}

/* validations */
function validateField(field){
  const id = field.id;
  const v = (field.value || '').trim();
  if(id === 'firstName'){
    if(!v) setErr(field,'First name required'); else setErr(field,'');
  } else if(id === 'lastName'){
    if(!v) setErr(field,'Last name required'); else setErr(field,'');
  } else if(id === 'email'){
    if(!v) setErr(field,'Email required');
    else if(!/^\S+@\S+\.\S+$/.test(v)) setErr(field,'Enter a valid email');
    else if(isDisposable(v)) setErr(field,'Disposable email not allowed');
    else setErr(field,'');
    // suggestion
    if(v && v.includes('@') === false){
      dom('emailSuggestion').textContent = 'Tip: add @domain, e.g., gmail.com';
    } else dom('emailSuggestion').textContent = '';
  } else if(id === 'phone'){
    if(!v) setErr(field,'Phone required');
    else if(!/^\+?\d[\d\s-]{6,}$/.test(v)) setErr(field,'Enter valid phone (include country code)');
    else setErr(field,'');
  } else if(id === 'password'){
    if(!v) setErr(field,'Password required');
    else if(pwdScore(v) < 2) setErr(field,'Choose a stronger password');
    else setErr(field,'');
    updatePwdUI();
  } else if(id === 'confirmPassword'){
    const p = F.password.value||'';
    if(!v) setErr(field,'Confirm password required');
    else if(v !== p) setErr(field,'Passwords do not match');
    else setErr(field,'');
  }
}

/* full form validator - returns boolean */
function validateAll(){
  validateField(F.firstName);
  validateField(F.lastName);
  validateField(F.email);
  validateField(F.phone);
  validateField(F.password);
  validateField(F.confirmPassword);

  // gender not included in upgraded file; terms check:
  const errorsExist = Array.from(document.querySelectorAll('.error')).some(e => e.textContent.trim().length > 0);
  const requiredFilled = F.firstName.value.trim() && F.lastName.value.trim() && F.email.value.trim() && F.phone.value.trim() && F.password.value && F.confirmPassword.value && F.terms.checked;
  const ok = !errorsExist && requiredFilled;
  submitBtn.disabled = !ok;
  submitBtn.classList.toggle('enabled', ok);
  return ok;
}

/* auto-suggest email domains (basic) */
function emailSuggest(value){
  if(!value) return;
  if(value.includes('@')){
    const parts = value.split('@');
    if(parts[1].length > 0 && !parts[1].includes('.')){
      // show common domain suggestions
      const choices = ['gmail.com','hotmail.com','yahoo.com','outlook.com'].filter(d => d.startsWith(parts[1])).slice(0,3);
      if(choices.length) dom('emailSuggestion').textContent = 'Try: ' + choices.join('  ');
      else dom('emailSuggestion').textContent = '';
    } else dom('emailSuggestion').textContent = '';
  }
}

/* form submit */
function submitForm(ev){
  ev.preventDefault();
  if(!validateAll()) {
    // focus first error
    const firstErr = document.querySelector('.error:not(:empty)');
    if(firstErr) firstErr.previousElementSibling.focus();
    return;
  }
  // prepare payload (do not store password)
  const payload = {
    title: F.title ? F.title.value : null,
    firstName: F.firstName.value.trim(),
    lastName: F.lastName.value.trim(),
    age: F.age.value || null,
    email: F.email.value.trim(),
    phone: F.phone.value.trim(),
    country: F.country.value || null,
    state: F.state.value || null,
    city: F.city.value || null,
    submittedAt: new Date().toISOString()
  };
  const subs = JSON.parse(localStorage.getItem('reg_submissions') || '[]');
  subs.push(payload);
  localStorage.setItem('reg_submissions', JSON.stringify(subs));

  // show modal success
  openModal();
  // reset form but keep country data present
  form.reset();
  F.state.disabled = true; F.city.disabled = true;
  updatePwdUI();
  submitBtn.disabled = true; submitBtn.classList.remove('enabled');
}

/* modal handlers */
function openModal(){ const m = document.getElementById('successModal'); m.classList.add('show'); }
function closeModal(){ const m = document.getElementById('successModal'); m.classList.remove('show'); }

/* attach events */
function attach(){
  loadCountries();

  // events: cascade
  F.country.addEventListener('change', (e) => {
    populateStates(e.target.value);
    validateAll();
  });
  F.state.addEventListener('change', (e) => { populateCities(F.country.value, e.target.value); validateAll(); });
  F.city.addEventListener('change', validateAll);

  // inputs
  ['firstName','lastName','email','phone','password','confirmPassword','age'].forEach(id => {
    const node = dom(id);
    if(!node) return;
    node.addEventListener('input', (ev) => {
      if(id === 'phone') ev.target.value = formatPhone(ev.target.value);
      validateField(ev.target);
      if(id === 'email') emailSuggest(ev.target.value);
      validateAll();
    });
    node.addEventListener('blur', (ev)=>{ validateField(ev.target); validateAll(); });
  });

  // terms
  F.terms.addEventListener('change', validateAll);

  // form submit
  form.addEventListener('submit', submitForm);

  // modal close via button
  window.closeModal = closeModal;

  // close modal on background click
  document.getElementById('successModal').addEventListener('click', (e) => {
    if(e.target === e.currentTarget) closeModal();
  });
}

/* run init */
attach();
updatePwdUI();
