(() => {
 const data = JSON.parse(document.getElementById('brief-data').textContent);
 const t = data.copy, form = document.getElementById('brief'), result = document.getElementById('result');
 const goal = document.getElementById('goal'), message = document.getElementById('message');
 const status = document.getElementById('status'), error = document.getElementById('goal-error');
 document.getElementById('build').disabled = false;
 let built = false;
 function validate() {
   const valid = goal.value.trim().length >= 10 && goal.value.length <= 1000;
   goal.setAttribute('aria-invalid', String(!valid)); error.hidden = valid;
   error.textContent = valid ? '' : t.invalid; return valid;
 }
 function build() {
   const lines = [t.hello, '', t.topic + ': ' + data.title, t.task + ': ' + goal.value.trim()];
   for (const [id,label] of data.fields) {
     const value = document.getElementById(id).value.trim();
     if (value) lines.push(label + ': ' + value);
   }
   lines.push('', t.testsMessage + ':', ...data.tests.map((v,i) => (i+1) + '. ' + v));
   lines.push('', t.scopeMessage + ': ' + data.boundary, '', location.origin + location.pathname);
   message.value = lines.join('\n'); status.textContent = '';
 }
 form.addEventListener('submit', event => {
   event.preventDefault();
   if (!validate()) { goal.focus(); return; }
   built = true; build(); result.hidden = false; result.focus();
   result.scrollIntoView({block:'start'});
 });
 form.addEventListener('input', () => {
   if (built) { validate(); build(); }
   else if (goal.getAttribute('aria-invalid') === 'true') validate();
 });
 document.getElementById('copy').addEventListener('click', async () => {
   if (!validate()) { goal.focus(); return; }
   try { await navigator.clipboard.writeText(message.value); status.textContent = t.copied; }
   catch (_) { message.focus(); message.select(); status.textContent = t.fallback; }
 });
 document.getElementById('download').addEventListener('click', () => {
   if (!validate()) { goal.focus(); return; }
   const blob = new Blob([message.value], {type:'text/plain;charset=utf-8'});
   const address = URL.createObjectURL(blob), a = document.createElement('a');
   a.href = address; a.download = 'oko-' + data.slug + '-' + data.lang + '.txt';
   a.click(); setTimeout(() => URL.revokeObjectURL(address), 1000); status.textContent = t.downloaded;
 });
 // Carry inputs only when the visitor deliberately switches this brief's language.
 const storageKey = 'oko-brief-language-' + data.slug;
 try {
   const previous = sessionStorage.getItem(storageKey);
   if (previous) {
     sessionStorage.removeItem(storageKey);
     const saved = JSON.parse(previous);
     for (const [id,value] of Object.entries(saved)) {
       const field = document.getElementById(id);
       if (field && field.form === form && typeof value === 'string') field.value = value.slice(0, field.maxLength);
     }
   }
 } catch (_) {}
 document.getElementById('language').addEventListener('click', () => {
   try {
     const values = Object.fromEntries([...form.querySelectorAll('textarea,input')].map(e => [e.id,e.value]));
     sessionStorage.setItem(storageKey,JSON.stringify(values));
   } catch (_) {}
 });
})();
