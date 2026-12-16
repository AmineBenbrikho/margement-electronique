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

const ctx = canvas.getContext('2d');
let isDrawing = false;
let hasDrawn = false;

// Affiche un message principal (info, succès ou alerte) et cache la zone de signature si demandé.
function showStatus(message, variant = '') {
  signStatusEl.textContent = message;
  signStatusEl.className = variant ? `sign-message ${variant}` : 'sign-message';
  signStatusEl.hidden = false;
}

// Formate l'horaire du cours en heure locale lisible.
function formatTimeRange(startsAt, endsAt) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const startText = start.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  const endText = end.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  return `${startText} – ${endText}`;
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

// Vérifie la connexion puis charge l'état du scan.
async function init() {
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

  const params = new URLSearchParams(window.location.search);
  const urlError = params.get('error');
  if (urlError === 'already-signed') {
    showStatus('Vous avez déjà signé votre présence.', 'is-error');
    return;
  }
  if (urlError === 'expired') {
    showStatus('Ce QR code a expiré. Scannez-le à nouveau.', 'is-error');
    return;
  }

  try {
    const course = await api('/api/sign');
    courseTitleEl.textContent = course.title;
    courseMetaEl.textContent = `${course.room} · ${formatTimeRange(course.startsAt, course.endsAt)}`;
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
