/* Calcrely - generated from calculators.js by .github/seo/jsbuild/build.py. Do not edit: edit calculators.js and rebuild. */
function contactForm(){
  const form = $('contactForm');
  if(!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('cfName').value.trim();
    const email = $('cfEmail').value.trim();
    const msg = $('cfMessage').value.trim();
    const err = $('cfError'), ok = $('cfSuccess');
    if(!name || !email || !msg){
      if(err){ err.style.display = 'block'; err.textContent = tr('cfErrRequired'); }
      if(ok) ok.style.display = 'none';
      return;
    }
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
      if(err){ err.style.display = 'block'; err.textContent = tr('cfErrEmail'); }
      if(ok) ok.style.display = 'none';
      return;
    }
    if(err) err.style.display = 'none';
    const subject = encodeURIComponent('Message from ' + name + ' — Calcrely');
    const body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + msg);
    window.location.href = 'mailto:contact@calcrely.com?subject=' + subject + '&body=' + body;
    if(ok){ ok.style.display = 'block'; ok.textContent = tr('cfSuccess'); }
    form.reset();
  });
}
contactForm();
