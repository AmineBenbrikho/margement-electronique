// L'id du cours est dans l'adresse : /course.html?id=12
const courseId = encodeURIComponent(new URLSearchParams(window.location.search).get('id') ?? '');

const errorMessage = document.querySelector('#course-error');
const qrImage = document.querySelector('#qr-image');

function showError(error) {
  if (error.status === 401 || error.status === 403) {
    window.location.href = '/'; // pas connecté, ou pas formateur
    return;
  }
  errorMessage.textContent = error.message;
  errorMessage.hidden = false;
}

// Affiche le QR code, puis en redemande un nouveau quand il va changer.
async function refreshQrCode() {
  let nextRefresh = 5; // en cas de problème réseau, on réessaie après 5 secondes
  try {
    const { image, expiresIn } = await api(`/api/courses/${courseId}/qr`);
    qrImage.src = image;
    errorMessage.hidden = true;
    nextRefresh = expiresIn;
  } catch (error) {
    showError(error);
  }
  setTimeout(refreshQrCode, nextRefresh * 1000);
}

function createStudentItem(student) {
  const item = document.createElement('li');

  const name = document.createElement('span');
  name.textContent = `${student.lastName} ${student.firstName}`;

  const status = document.createElement('span');
  if (student.signedAt) {
    const time = new Date(student.signedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
    status.textContent = `Présent · ${time}`;
    status.className = 'is-present';
  } else {
    status.textContent = 'Absent';
    status.className = 'is-absent';
  }

  item.append(name, status);
  return item;
}

async function refreshAttendances() {
  try {
    const students = await api(`/api/courses/${courseId}/attendances`);
    const presentCount = students.filter((student) => student.signedAt).length;

    document.querySelector('#attendance-count').textContent =
      students.length === 0
        ? 'Aucun étudiant inscrit dans cette classe.'
        : `${presentCount} présent${presentCount > 1 ? 's' : ''} sur ${students.length}`;
    document.querySelector('#attendance-list').replaceChildren(...students.map(createStudentItem));
  } catch (error) {
    showError(error);
  }
}

// Temps réel : le serveur prévient à chaque signature, et on recharge alors la liste.
function listenToSignatures() {
  const events = new EventSource(`/api/courses/${courseId}/events`);
  events.onmessage = refreshAttendances;
  // À l'ouverture et après chaque coupure : on recharge, pour ne rater aucune signature.
  events.onopen = refreshAttendances;
  // Le navigateur se reconnecte tout seul. S'il abandonne, on relance nous-mêmes.
  events.onerror = () => {
    if (events.readyState === EventSource.CLOSED) {
      setTimeout(listenToSignatures, 5000);
    }
  };
}

async function showCourse() {
  try {
    const course = await api(`/api/courses/${courseId}`);
    document.querySelector('#course-room').textContent = course.room;
    document.querySelector('#course-title').textContent = course.title;
    document.querySelector('#course-details').textContent =
      `${course.groupName} · ${formatSchedule(course.startsAt, course.endsAt)}`;
    document.querySelector('#course').hidden = false;
    refreshQrCode();
    refreshAttendances();
    listenToSignatures();
  } catch (error) {
    showError(error);
  }
}

showCourse();
