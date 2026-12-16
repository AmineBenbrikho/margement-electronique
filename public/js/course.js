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

async function showCourse() {
  try {
    const course = await api(`/api/courses/${courseId}`);
    document.querySelector('#course-room').textContent = course.room;
    document.querySelector('#course-title').textContent = course.title;
    document.querySelector('#course-details').textContent =
      `${course.groupName} · ${formatSchedule(course.startsAt, course.endsAt)}`;
    document.querySelector('#course').hidden = false;
    refreshQrCode();
  } catch (error) {
    showError(error);
  }
}

showCourse();
