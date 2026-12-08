function go(value) {
  const destination = new URL(value, window.location.origin);
  if (destination.protocol === 'https:' || destination.protocol === 'http:') {
    window.location.assign(destination.href);
  }
}

function blank(value) {
  go(value);
}

document.addEventListener('DOMContentLoaded', () => {
  const homeSearch = document.getElementById('searchbar');
  if (homeSearch?.form) {
    const message = document.createElement('p');
    message.textContent = 'Open a destination from the Apps or Games catalog.';
    homeSearch.form.replaceWith(message);
  }
});
