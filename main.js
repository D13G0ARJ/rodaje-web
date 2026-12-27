const { whatsapp, currency, plans, message } = window.SITE;
const number = whatsapp.replace(/\D/g, '');
const chat = (text) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
const make = (tag, props = {}, ...children) => {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
};
const link = (element, text) => Object.assign(element, { href: chat(text), target: '_blank', rel: 'noopener' });

document.querySelectorAll('.soon').forEach((element) => { element.hidden = Boolean(number); });
// Without a number there is nobody to write to, so the page offers no chat.
document.querySelectorAll('[data-whatsapp]').forEach((element) => (number ? link(element, message) : element.remove()));

document.getElementById('plans').append(...plans.map((plan) => {
  const price = plan.price
    ? make('p', { className: 'price' }, make('strong', { textContent: plan.price }), ` ${currency}`)
    : make('p', { className: 'price ask', textContent: 'A tu medida' });
  const ask = link(make('a', { className: plan.featured ? 'button' : 'button plain', textContent: plan.price ? 'Pedir por WhatsApp' : 'Consultar por WhatsApp' }), plan.message);
  ask.setAttribute('aria-label', `${ask.textContent}: ${plan.name}`);
  return make('li', { className: plan.featured ? 'featured' : '' },
    make('div', {}, make('h3', { textContent: plan.name }), make('p', { textContent: plan.detail })),
    make('ul', {}, ...plan.includes.map((text) => make('li', { textContent: text }))),
    make('div', { className: 'order' }, price, ...(number ? [ask] : [])));
}));

// The script follows the video, and each line takes the video to its moment.
const video = document.getElementById('video');
const list = document.getElementById('lines');
const lines = [...list.querySelectorAll('button')];
let current = null;

function follow() {
  const line = lines.findLast((l) => video.currentTime >= Number(l.dataset.at) - 0.05);
  if (line === current) return;
  current?.removeAttribute('aria-current');
  current = line;
  current?.setAttribute('aria-current', 'true');
  // Scrolls only the list: moving the page while someone watches would be a nuisance.
  if (current) list.scrollTo({ top: current.offsetTop - list.clientHeight / 2 + current.offsetHeight / 2, behavior: 'smooth' });
}
video.addEventListener('timeupdate', follow);
video.addEventListener('seeked', follow);
lines.forEach((line) => line.addEventListener('click', () => { video.currentTime = Number(line.dataset.at); video.play(); }));
