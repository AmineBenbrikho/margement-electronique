const trainerNameEl = document.querySelector('#trainer-name');
const form = document.querySelector('#course-form');
const roomSelect = document.querySelector('#room-id');
const groupSelect = document.querySelector('#group-id');
const formErrorEl = document.querySelector('#form-error');
const formSuccessEl = document.querySelector('#form-success');
const submitButton = form.querySelector('button[type="submit"]');
const coursesErrorEl = document.querySelector('#courses-error');
const emptyCoursesEl = document.querySelector('#empty-courses');
const coursesListEl = document.querySelector('#courses-list');

let courses = [];

// Redirige vers la connexion si la session a expiré ou si le rôle n'est pas autorisé.
function handleAuthError(error) {
  if (error.status === 401 || error.status === 403) {
    window.location.href = '/';
    return true;
  }
  return false;
}

// Remplit une liste déroulante (<select>) sans toucher à l'option par défaut.
function fillSelect(select, items) {
  for (const item of items) {
    const option = document.createElement('option');
    option.value = String(item.id);
    option.textContent = item.name;
    select.appendChild(option);
  }
}

// Formate une plage horaire ISO en date et heures locales lisibles.
function formatSchedule(startsAt, endsAt) {
  const start = new Date(startsAt);
  const end = new Date(endsAt);
  const dateText = start.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
  const startTimeText = start.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const endTimeText = end.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${dateText} · ${startTimeText} – ${endTimeText}`;
}

// Affiche la liste des cours du formateur avec textContent (jamais innerHTML).
function renderCourses() {
  coursesListEl.replaceChildren();
  emptyCoursesEl.hidden = courses.length > 0;

  for (const course of courses) {
    const item = document.createElement('li');
    item.className = 'course-item';

    const info = document.createElement('div');
    info.className = 'course-info';

    const title = document.createElement('strong');
    title.className = 'course-title';
    title.textContent = course.title;

    const location = document.createElement('p');
    location.className = 'course-meta';
    location.textContent = `${course.room} · ${course.groupName}`;

    const schedule = document.createElement('p');
    schedule.className = 'course-meta';
    schedule.textContent = formatSchedule(course.startsAt, course.endsAt);

    info.append(title, location, schedule);

    const link = document.createElement('a');
    link.className = 'course-link';
    link.href = `/course.html?id=${encodeURIComponent(course.id)}`;
    link.textContent = 'Ouvrir';

    item.append(info, link);
    coursesListEl.appendChild(item);
  }
}

// Charge le profil connecté, les salles, les classes et les cours existants.
async function init() {
  try {
    const user = await api('/api/me');
    if (user.role !== 'trainer') {
      window.location.href = '/';
      return;
    }
    trainerNameEl.textContent = `${user.firstName} ${user.lastName}`;

    const [rooms, groups, loadedCourses] = await Promise.all([
      api('/api/rooms'),
      api('/api/groups'),
      api('/api/courses'),
    ]);

    fillSelect(roomSelect, rooms);
    fillSelect(groupSelect, groups);
    courses = loadedCourses;
    renderCourses();
  } catch (error) {
    if (handleAuthError(error)) return;
    coursesErrorEl.textContent = error.message;
    coursesErrorEl.hidden = false;
  }
}

// Création d'un cours sans recharger la page.
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  formErrorEl.hidden = true;
  formSuccessEl.hidden = true;

  const dateValue = form.date.value;
  const startTimeValue = form.startTime.value;
  const endTimeValue = form.endTime.value;

  const startDate = new Date(`${dateValue}T${startTimeValue}`);
  const endDate = new Date(`${dateValue}T${endTimeValue}`);

  if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
    formErrorEl.textContent = 'Saisissez une date et des heures valides.';
    formErrorEl.hidden = false;
    return;
  }

  if (endDate <= startDate) {
    formErrorEl.textContent = "L'heure de fin doit être après l'heure de début.";
    formErrorEl.hidden = false;
    return;
  }

  submitButton.disabled = true; // évite les doubles clics

  try {
    const created = await api('/api/courses', {
      method: 'POST',
      body: {
        title: form.title.value,
        roomId: Number(form.roomId.value),
        groupId: Number(form.groupId.value),
        startsAt: startDate.toISOString(),
        endsAt: endDate.toISOString(),
      },
    });

    courses.push(created);
    courses.sort((a, b) => new Date(b.startsAt) - new Date(a.startsAt) || b.id - a.id);
    renderCourses();

    form.reset();
    formSuccessEl.textContent = 'Cours créé.';
    formSuccessEl.hidden = false;
  } catch (error) {
    if (handleAuthError(error)) return;
    formErrorEl.textContent = error.message;
    formErrorEl.hidden = false;
  } finally {
    submitButton.disabled = false;
  }
});

init();
