const form = document.querySelector('#register-form');
const groupSelect = document.querySelector('#group-id');
const errorMessage = document.querySelector('#register-error');
const submitButton = form.querySelector('button');

function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;
}

// Remplit la liste déroulante avec les classes de la base.
async function loadGroups() {
  try {
    const groups = await api('/api/groups');
    for (const group of groups) {
      groupSelect.add(new Option(group.name, group.id));
    }
  } catch (error) {
    showError(error.message);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); // empêche le navigateur de recharger la page
  errorMessage.hidden = true;
  submitButton.disabled = true; // évite les doubles clics

  try {
    await api('/api/register', {
      method: 'POST',
      body: {
        firstName: form.firstName.value,
        lastName: form.lastName.value,
        email: form.email.value,
        password: form.password.value,
        groupId: Number(form.groupId.value),
      },
    });
    window.location.href = '/sign.html';
  } catch (error) {
    showError(error.message);
    submitButton.disabled = false;
  }
});

loadGroups();
