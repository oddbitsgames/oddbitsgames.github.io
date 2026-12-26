// All icons inherit their colour, including on hover and keyboard focus.
const icons = {
  arrow: 'M20 20 5 5M5 18V5h13',
  play: 'M6 3.5 20 12 6 20.5Z',
  down: 'M12 3v17M5 13l7 7 7-7',
  chat: 'M20.5 11.5a8.6 8.6 0 0 1-12.3 7.8L3 21l1.5-5.3A8.6 8.6 0 1 1 20.5 11.5ZM8.5 11.5h.2M12 11.5h.2M15.5 11.5h.2',
  star: 'M12 2c1 7 3 9 10 10-7 1-9 3-10 10-1-7-3-9-10-10 7-1 9-3 10-10Z',
  heart: 'M12 21 3.8 13A5.9 5.9 0 0 1 12 4.7 5.9 5.9 0 0 1 20.2 13Z',
  brush: 'M7 16 19 3a1.8 1.8 0 0 1 2.4 2.5L11 19 4 21l1.7-5.4Z M15.5 7l3 3M6 16l5 3',
  code: 'm7 7-5 5 5 5m10-10 5 5-5 5M14.4 3l-4.8 18',
  pad: 'M8 5h8c3 0 4 2 5 6l1 5c.6 4-2.5 5-5 2l-2-2H9l-2 2c-2.5 3-5.6 2-5-2l1-5c1-4 2-6 5-6ZM6 10.5h4M8 8.5v4M15 11.5h.3M17 9.5h.3',
  mute: 'M3 9h4l5-4v14l-5-4H3Zm14 1 5 5m0-5-5 5',
  sound: 'M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14'
};
function paintIcon(element, name) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns,'svg');
  const path = document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 0 24 24');
  svg.setAttribute('aria-hidden','true');
  path.setAttribute('d',icons[name] || icons.star);
  svg.append(path);
  element.replaceChildren(svg);
}
document.querySelectorAll('[data-icon]').forEach(element => paintIcon(element,element.dataset.icon));
