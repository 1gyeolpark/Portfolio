// 프로젝트 슬라이드, 버튼과 스와이프는 순환, 큰 화면에서는 스크롤에 맞춰 이동
(function () {
  const slider = document.getElementById('project-slider');
  if (!slider) return;

  const section = document.getElementById('my-projects');
  const list = slider.querySelector('.project-list');
  const originals = Array.from(list.querySelectorAll('.project-card'));
  const count = originals.length;
  const prev = slider.querySelector('.slider-prev');
  const next = slider.querySelector('.slider-next');
  const scrollMode = window.matchMedia('(min-width: 861px) and (min-height: 560px)');

  function makeClone(card) {
    const clone = card.cloneNode(true);
    clone.classList.add('visible');
    clone.querySelectorAll('.stagger').forEach(function (el) {
      el.classList.add('visible');
    });
    clone.setAttribute('aria-hidden', 'true');
    return clone;
  }

  list.insertBefore(makeClone(originals[count - 1]), originals[0]);
  list.appendChild(makeClone(originals[0]));

  const cards = Array.from(list.querySelectorAll('.project-card'));
  let pos = 1;
  let moving = false;
  let timer = null;

  function render(animate) {
    list.classList.remove('scrub');
    list.classList.toggle('no-anim', !animate);
    list.style.transform = 'translate3d(' + (-pos * 100) + '%, 0, 0)';
    cards.forEach(function (card, n) {
      card.inert = n !== pos;
      card.classList.toggle('is-active', n === pos);
    });
    if (!animate) {
      void list.offsetWidth;
      list.classList.remove('no-anim');
    }
  }

  function settle() {
    clearTimeout(timer);
    if (!moving) return;
    if (pos === 0) pos = count;
    if (pos === count + 1) pos = 1;
    render(false);
    moving = false;
  }

  function go(step) {
    if (moving) return;
    moving = true;
    pos += step;
    render(true);
    timer = setTimeout(settle, 900);
  }

  // 스크롤 위치를 슬라이드 위치로 변환
  // 슬라이드 이동 구간
  function travel() {
    return (count - 1) * 1.4 * window.innerHeight;
  }

  // 첫 슬라이드 고정 구간
  function lead() {
    return 0.4 * window.innerHeight;
  }

  function scrollPlace() {
    const total = travel();
    if (total <= 0 || count < 2) return 0;
    const progress = Math.min(1, Math.max(0, (-section.getBoundingClientRect().top - lead()) / total));
    const raw = progress * (count - 1);
    const i = Math.min(count - 1, Math.floor(raw));
    if (i === count - 1) return i;
    const f = Math.min(1, Math.max(0, (raw - i - 0.15) / 0.7));
    return i + f * f * (3 - 2 * f);
  }

  function showPlace(x) {
    list.classList.remove('no-anim');
    list.classList.add('scrub');
    list.style.transform = 'translate3d(' + (-(x + 1) * 100) + '%, 0, 0)';
    const near = Math.round(x);
    cards.forEach(function (card, n) {
      card.inert = n - 1 !== near;
      card.classList.toggle('is-active', Math.abs(n - 1 - x) < 1);
    });
    pos = near + 1;
  }

  function onScroll() {
    if (!scrollMode.matches) return;
    showPlace(scrollPlace());
  }

  let glideTimer = null;

  // 버튼 이동
  function scrollToSlide(i) {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const y = i === 0 ? lead() * 0.5 : lead() + travel() * (i / (count - 1)) + (i === count - 1 ? 0.1 * window.innerHeight : 0);
    list.classList.add('glide');
    clearTimeout(glideTimer);
    glideTimer = setTimeout(function () { list.classList.remove('glide'); }, 1000);
    window.scrollTo({ top: top + y, behavior: 'instant' });
  }

  function step(dir) {
    if (scrollMode.matches && count > 1) {
      const current = Math.round(scrollPlace());
      scrollToSlide((current + dir + count) % count);
    } else {
      go(dir);
    }
  }

  section.style.setProperty('--slides', count);
  // 스크롤 이벤트 스로틀링
  let scrollTicking = false;

  window.addEventListener('scroll', function () {
    if (!scrollTicking) {
      setTimeout(function () {
        scrollTicking = false;
        onScroll();
      }, 16);
      scrollTicking = true;
    }
  }, { passive: true });

  scrollMode.addEventListener('change', function () {
    pos = 1;
    if (scrollMode.matches) onScroll(); else render(false);
  });

  list.addEventListener('transitionend', function (e) {
    if (e.target === list && e.propertyName === 'transform' && !list.classList.contains('scrub')) settle();
  });

  prev.addEventListener('click', function () { step(-1); });
  next.addEventListener('click', function () { step(1); });

  let startX = null;
  slider.addEventListener('touchstart', function (e) {
    startX = e.touches[0].clientX;
  }, { passive: true });
  slider.addEventListener('touchend', function (e) {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    startX = null;
  });

  render(false);
  onScroll();
})();
