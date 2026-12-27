const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pick = (selector) => document.querySelector(selector);
gsap.registerPlugin(ScrollTrigger);

ScrollTrigger.create({ trigger: '.sample', start: 'top 76px', endTrigger: 'body', end: 'bottom top', toggleClass: { targets: '.top', className: 'solid' } });

// The 3D reel arrives after the page: the headline never waits for it.
const reel = document.createElement('script');
reel.src = 'assets/ribbon.js';
reel.onload = async () => {
  try {
    const ribbon = await window.createRibbon(pick('#reel'), { still: calm });
    pick('#reel').classList.add('ready');
    if (!calm) ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: .6, animation: gsap.to({ value: 0 }, { value: 1, ease: 'none', onUpdate() { ribbon.set(this.targets()[0].value); } }) });
  } catch { /* Without WebGL the cover stays plain, with its headline and buttons. */ }
};
document.body.append(reel);

if (!calm) {
  gsap.from('h1 span', { yPercent: 60, opacity: 0, duration: .9, ease: 'power3.out', stagger: .09 });
  gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: true } })
    .to('.hero .wrap', { y: () => -innerHeight * .35, autoAlpha: 0, duration: .32, ease: 'power1.in' }).to({}, { duration: .68 });
  gsap.from('.sample', { rotateX: 16, scale: .88, transformOrigin: '50% 0', ease: 'none', scrollTrigger: { trigger: '.sample', start: 'top bottom', end: 'top 22%', scrub: true } });
  tellStory();
  gsap.timeline({ scrollTrigger: { trigger: '.steps ol', start: 'top 75%', end: 'top 30%', scrub: true } })
    .fromTo('.steps li:not(:last-child)', { '--p': 0 }, { '--p': 1, ease: 'none', stagger: .5 });
  gsap.fromTo('.clapper .arm', { rotation: -26 }, { rotation: 0, duration: .45, ease: 'power4.in', scrollTrigger: { trigger: '.clapper', start: 'center 72%', toggleActions: 'play none none reverse' } });
}

function tellStory() {
  const stage = pick('#stage'), shot = pick('.shot'), page = pick('.page');
  const caption = pick('.caption');
  const words = caption.textContent.split(' ').map((word) => Object.assign(document.createElement('span'), { textContent: `${word} ` }));
  caption.replaceChildren(...words);
  const beats = [...document.querySelectorAll('#beats li')];

  // Where the picture of this step sits in the manual page, as fractions of the page.
  const slot = { left: .1361, top: .1105, width: .7866 };
  const pageWidth = () => page.offsetHeight * 744 / 1053;
  const resting = () => (stage.clientHeight - shot.offsetHeight) * (innerWidth > 1000 ? .5 : .15);

  const line = gsap.timeline({
    defaults: { ease: 'power2.inOut' },
    scrollTrigger: {
      trigger: '.story', start: 'top top', end: 'bottom bottom', scrub: .4, invalidateOnRefresh: true,
      onUpdate({ progress }) {
        beats.forEach((beat, index) => {
          const part = gsap.utils.clamp(0, 1, progress * 4 - index);
          beat.style.setProperty('--p', part);
          beat.classList.toggle('on', part > 0 && part < 1 || (index === 0 && progress === 0) || (index === 3 && progress === 1));
        });
      },
    },
  });
  beats[0].classList.add('on'); beats.forEach((beat) => beat.style.setProperty('--p', 0));

  // Four beats of one second each.
  line.set(shot, { y: resting }, 0)
    .fromTo('.cursor', { left: '52%', top: '78%' }, { left: '93.3%', top: '14.5%', duration: .55 }, .05)
    .fromTo('.cursor i', { scale: 0 }, { scale: 1.7, duration: .12, ease: 'power2.out' }, .62)
    .to('.cursor i', { scale: 1, duration: .12 }, .76)
    .fromTo('.form', { autoAlpha: 0 }, { autoAlpha: 1, duration: .1 }, .72)
    .to('.cursor', { left: '60.7%', top: '31.7%', duration: .3 }, 1)
    .fromTo('.mark', { autoAlpha: 0, scale: 1.25 }, { autoAlpha: 1, scale: 1, duration: .2, ease: 'power3.out' }, 1.28)
    .fromTo('.typed', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: .3, ease: 'steps(8)' }, 1.55)
    .fromTo(caption, { autoAlpha: 0 }, { autoAlpha: 1, duration: .08 }, 2.02)
    .fromTo(words, { color: '#8fa0a6' }, { color: '#ffffff', duration: .04, stagger: .075, ease: 'none' }, 2.08)
    .to(caption, { autoAlpha: 0, duration: .1 }, 3.02)
    .fromTo(page, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .4, ease: 'power2.out' }, 3.05)
    .to(shot, {
      x: () => (stage.clientWidth - pageWidth()) / 2 + pageWidth() * slot.left,
      y: () => page.offsetHeight * slot.top,
      scale: () => pageWidth() * slot.width / shot.offsetWidth,
      boxShadow: '0 0 0 0 #17212600', duration: .55,
    }, 3.1)
    .to({}, { duration: .35 }, 3.65);
}
