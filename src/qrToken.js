const crypto = require('node:crypto');

const SLOT_DURATION = 30 * 1000; // le QR code change toutes les 30 secondes

// Calcule le jeton d'un cours pour une tranche de 30 secondes.
// Sans la clé secrète QR_SECRET, impossible de le deviner.
function computeToken(courseId, slot) {
  return crypto
    .createHmac('sha256', process.env.QR_SECRET)
    .update(`${courseId}:${slot}`)
    .digest('hex')
    .slice(0, 16); // plus court : le QR code a moins de points et se scanne de plus loin
}

// Le numéro de la tranche en cours : il augmente de 1 toutes les 30 secondes.
function getSlot(now) {
  return Math.floor(now / SLOT_DURATION);
}

function createToken(courseId, now = Date.now()) {
  return computeToken(courseId, getSlot(now));
}

// Accepte la tranche actuelle et la précédente : on peut scanner juste avant le changement.
function isValidToken(courseId, token, now = Date.now()) {
  const slot = getSlot(now);
  return [slot, slot - 1].some((acceptedSlot) => {
    const expected = Buffer.from(computeToken(courseId, acceptedSlot));
    const received = Buffer.from(token);
    return expected.length === received.length && crypto.timingSafeEqual(expected, received);
  });
}

// Nombre de secondes avant le prochain QR code.
function secondsBeforeNextToken(now = Date.now()) {
  return Math.ceil((SLOT_DURATION - (now % SLOT_DURATION)) / 1000);
}

module.exports = { createToken, isValidToken, secondsBeforeNextToken };
