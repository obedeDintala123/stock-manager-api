import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { play, toSvg } from 'jiggicons';
import cube from 'jiggicons/icons/cube';
import building from 'jiggicons/icons/building';
import cart from 'jiggicons/icons/cart';
import './style.css';

gsap.registerPlugin(ScrollTrigger);

const jiggIcons = { cube, building, cart };
for (const element of document.querySelectorAll('[data-jigg]')) {
  const icon = jiggIcons[element.dataset.jigg];
  if (!icon) continue;
  element.innerHTML = toSvg(icon, { size: 19, variant: 'glass' })
    .replaceAll('#5b5b5e', '#71804e')
    .replaceAll('#161617', '#28331c')
    .replaceAll('#e3e3e5', '#d9f5a3')
    .replaceAll('#bbbbc0', '#a8c878');
  const animate = () => play(element, icon);
  element.closest('.feature-row')?.addEventListener('pointerenter', animate);
  element.closest('.feature-row')?.addEventListener('focusin', animate);
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const toast = document.querySelector('.copy-toast');
let toastTimer;

for (const button of document.querySelectorAll('[data-copy]')) {
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.copy ?? '');
      const label = button.querySelector('.copy-label');
      const previous = label?.textContent ?? 'Copiar';
      if (label) label.textContent = 'Copiado';
      button.classList.add('is-copied');
      toast.textContent = 'Comando copiado para a área de transferência.';
      toast.classList.add('is-visible');
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => {
        toast.classList.remove('is-visible');
        button.classList.remove('is-copied');
        if (label) label.textContent = previous;
      }, 1800);
    } catch {
      toast.textContent = 'Não foi possível copiar. Seleciona o comando e copia manualmente.';
      toast.classList.add('is-visible');
      window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
    }
  });
}

if (!reducedMotion) {
  document.documentElement.classList.add('js-ready');

  const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
  intro.from('.site-header', { y: -12, opacity: 0, duration: 0.65 })
    .from('.hero-eyebrow', { y: 12, opacity: 0, duration: 0.45 }, '-=0.28')
    .from('#hero-title', { y: 30, opacity: 0, duration: 0.8 }, '-=0.2')
    .from('.hero-description, .hero-actions, .hero-meta', { y: 15, opacity: 0, duration: 0.55, stagger: 0.1 }, '-=0.48')
    .from('.hero-visual', { x: 22, opacity: 0, duration: 0.85 }, '-=0.68')
    .from('.flow-node', { y: 12, opacity: 0, duration: 0.45, stagger: 0.1 }, '-=0.45');

  gsap.utils.toArray('.section-heading, .feature-row, .route-group, .setup-copy, .terminal, .test-inner, .final-cta').forEach((element) => {
    gsap.from(element, {
      y: 20,
      opacity: 0,
      duration: 0.65,
      ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 86%', once: true },
    });
  });

  const lenis = new Lenis({ duration: 1.25, smoothWheel: true, syncTouch: false, anchors: true });
  lenis.on('scroll', ScrollTrigger.update);
  const onTick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', refresh, { once: true });
  document.fonts?.ready.then(refresh);

  const flowMotion = gsap.timeline({ paused: true, repeat: -1 });
  flowMotion.fromTo('.flow-dash', { backgroundPositionX: '0px' }, { backgroundPositionX: '-13px', duration: 0.65, ease: 'none' })
    .fromTo('.flow-arrow', { x: -2, opacity: 0.65 }, { x: 5, opacity: 1, duration: 0.65, ease: 'none' }, 0)
    .fromTo('.node-quantity b', { color: '#929b8b' }, { color: '#c4f26a', duration: 0.35, stagger: 0.12, yoyo: true, repeat: 1 }, 0);
  ScrollTrigger.create({
    trigger: '.hero-visual',
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => flowMotion.play(),
    onEnterBack: () => flowMotion.play(),
    onLeave: () => flowMotion.pause(),
    onLeaveBack: () => flowMotion.pause(),
  });
  window.addEventListener('pagehide', () => {
    gsap.ticker.remove(onTick);
    lenis.destroy();
  }, { once: true });
}
