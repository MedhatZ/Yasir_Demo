const processedEventIds = new Set();

function has(eventId) {
  return processedEventIds.has(String(eventId));
}

function add(eventId) {
  processedEventIds.add(String(eventId));
}

module.exports = {
  has,
  add,
};

