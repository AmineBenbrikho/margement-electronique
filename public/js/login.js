const form = document.querySelector('#login-form');
const errorMessage = document.querySelector('#login-error');
const submitButton = form.querySelector('button');

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // empêche le navigateur de recharger la page
  errorMessage.hidden = true;
  submitButton.disabled = true; // évite les doubles clics

  try {
    const user = await api('/api/login', {
      method: 'POST',
      body: { email: form.email.value, password: form.password.value },
    });
    window.location.href = user.role === 'trainer' ? '/courses.html' : '/sign.html';
  } catch (error) {
    errorMessage.textContent = error.message;
    errorMessage.hidden = false;
    submitButton.disabled = false;
  }
});
