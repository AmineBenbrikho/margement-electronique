const welcomeEl = document.querySelector('#welcome');
const courseInfoEl = document.querySelector('#course-info');
const courseTitleEl = document.querySelector('#course-title');
const courseMetaEl = document.querySelector('#course-meta');
const signStatusEl = document.querySelector('#sign-status');
const signatureAreaEl = document.querySelector('#signature-area');
const canvas = document.querySelector('#signature-canvas');
const signErrorEl = document.querySelector('#sign-error');
const clearButton = document.querySelector('#clear-btn');
const validateButton = document.querySelector('#validate-btn');
const logoutButton = document.querySelector('#logout-btn');

const ctx = canvas.getContext('2d');
let isDrawing = false;
let hasDrawn = false;

// Affiche un message principal (info, succès ou alerte).
function showStatus(message, variant = '') {
  signStatusEl.textContent = message;
  signStatusEl.className = variant ? `sign-message ${variant}` : 'sign-message';
  signStatusEl.hidden = false;
}

// Convertit les coordonnées du pointeur vers les pixels internes du canvas.
function getCanvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

// Prépare le style du trait de signature.
function setupCanvasStyle() {
  const textColor = getComputedStyle(document.documentElement).getPropertyValue('--text').trim();
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = textColor || '#0a121f';
}

canvas.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  setupCanvasStyle();
  isDrawing = true;
  canvas.setPointerCapture(event.pointerId);
  const point = getCanvasPoint(event);
  ctx.beginPath();
  ctx.moveTo(point.x, point.y);
});

canvas.addEventListener('pointermove', (event) => {
  if (!isDrawing) return;
  event.preventDefault();
  hasDrawn = true;
  const point = getCanvasPoint(event);
  ctx.lineTo(point.x, point.y);
  ctx.stroke();
});

function stopDrawing() {
  isDrawing = false;
}

canvas.addEventListener('pointerup', stopDrawing);
canvas.addEventListener('pointercancel', stopDrawing);

clearButton.addEventListener('click', () => {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  hasDrawn = false;
  signErrorEl.hidden = true;
});

validateButton.addEventListener('click', async () => {
  signErrorEl.hidden = true;

  if (!hasDrawn) {
    signErrorEl.textContent = 'Signez dans la zone prévue avant de valider.';
    signErrorEl.hidden = false;
    return;
  }

  const signature = canvas.toDataURL('image/png');
  validateButton.disabled = true;
  clearButton.disabled = true;

  try {
    await api('/api/sign', {
      method: 'POST',
      body: { signature },
    });

    // Après validation : la zone de signature et les boutons disparaissent.
    signatureAreaEl.hidden = true;
    showStatus('Présence enregistrée', 'is-success');
  } catch (error) {
    if (error.status === 401) {
      window.location.href = '/';
      return;
    }
    if (error.status === 409) {
      signatureAreaEl.hidden = true;
      showStatus('Vous avez déjà signé votre présence.', 'is-error');
      return;
    }
    signErrorEl.textContent = error.message;
    signErrorEl.hidden = false;
  } finally {
    validateButton.disabled = false;
    clearButton.disabled = false;
  }
});

// Vérifie l'état de l'URL et de la session puis charge les infos du cours.
async function init() {
  const params = new URLSearchParams(window.location.search);
  const urlError = params.get('error');

  // QR expiré : affiché même si l'étudiant n'est pas connecté, sans renvoyer vers la connexion.
  if (urlError === 'expired') {
    showStatus('Ce QR code a expiré. Scannez-le à nouveau.', 'is-error');
    try {
      const user = await api('/api/me');
      if (user.role === 'student') {
        welcomeEl.textContent = `Bonjour ${user.firstName}`;
      }
    } catch {
      logoutButton.hidden = true;
    }
    return;
  }

  try {
    const user = await api('/api/me');
    if (user.role !== 'student') {
      window.location.href = user.role === 'trainer' ? '/courses.html' : '/';
      return;
    }
    welcomeEl.textContent = `Bonjour ${user.firstName}`;
  } catch {
    window.location.href = '/';
    return;
  }

  if (urlError === 'already-signed') {
    showStatus('Vous avez déjà signé votre présence.', 'is-error');
    return;
  }

  try {
    const course = await api('/api/sign');
    courseTitleEl.textContent = course.title;
    courseMetaEl.textContent = `${course.room} · ${formatSchedule(course.startsAt, course.endsAt)}`;
    courseInfoEl.hidden = false;

    if (course.alreadySigned) {
      showStatus('Vous avez déjà signé votre présence.', 'is-error');
      return;
    }

    signatureAreaEl.hidden = false;
  } catch (error) {
    if (error.status === 401 || error.status === 403) {
      window.location.href = '/';
      return;
    }
    if (error.status === 404) {
      showStatus(error.message || 'Scannez le QR code affiché par votre formateur.');
      return;
    }
    showStatus(error.message, 'is-error');
  }
}

init();
