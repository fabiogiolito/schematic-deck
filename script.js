gsap.registerPlugin(ScrollTrigger);
gsap.registerPlugin(Flip);

if (window.Lenis) {
  const lenis = new Lenis({ duration: 1.15, smoothWheel: true, lerp: 0.085 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}

const container = document.querySelector('.animation');
const spread = document.querySelector('.animation--spread');
const cardsCarousel = Array.from(document.querySelectorAll('.animation--carousel .card'));
const cardsSpread = Array.from(document.querySelectorAll('.animation--spread .card'));

// Animate container angle to -90deg on first scroll
const proxy = { angle: 0 };
gsap.to(proxy, {
  angle: -90,
  ease: "none",
  scrollTrigger: {
    trigger: ".slide:first-child",
    start: "top top",
    end: "bottom top",
    scrub: true,
  },
  onUpdate() {
    container.style.setProperty('--angle', proxy.angle + 'deg');
  },
});

// Animate carousel cards drop
const slide2Leave = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(2)",
    start: "top top",
    end: "center top",
    scrub: true,
  },
});
cardsCarousel.forEach((card, i) => {
  const p = { ty: 0, opacity: 1 };
  slide2Leave.to(p, {
    ty: 1000,
    opacity: 0,
    ease: "none",
    onUpdate() {
      card.style.setProperty('--translateY', p.ty + 'px');
      card.style.opacity = p.opacity;
    },
  }, i * 0.1);
});

// Animate grid cards in as slide 3 enters
const grid = document.querySelector('.animation--grid');
const cardsGrid = Array.from(document.querySelectorAll('.animation--grid .card'));
const slide3Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(3)",
    start: "top center",
    end: "center center",
    scrub: true,
  },
});
cardsGrid.forEach((card, i) => {
  slide3Enter.fromTo(card,
    { y: '150dvh' },
    { y: 0,
      onComplete() { gsap.to(card.querySelector('.circle'), { strokeDashoffset: 0, duration: 1 }); },
      onReverseComplete() { gsap.to(card.querySelector('.circle'), { strokeDashoffset: 100, duration: 1 }); }
    },
    i * 0.02
  );
});

// Animate grid appear as slide 4 enters
const slide4Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(4)",
    start: "top center",
    end: "center center",
    scrub: true,
  },
});
cardsGrid.forEach((card, i) => {
  slide4Enter.to(card,
    { scale: 1, opacity: 1,
      onComplete() { 
        card.style.setProperty('--contentOpacity', 0); 
      },
      onReverseComplete() { card.style.setProperty('--contentOpacity', 1); }
     },
    i * 0.02
  );
});

// Collapse stacks as slide 5 enters
let gridState;
const reportImages = Array.from(grid.querySelectorAll('.background'));
const slide5Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(5)",
    start: "top center",
    end: "center center",
    scrub: true,
    onEnter() {
      // cardsGrid.forEach(c => c.style.transform = `rotate(${(Math.random() * 14 - 7).toFixed(1)}deg)`);
      gridState = Flip.getState(cardsGrid);
      grid.classList.add('grid-stacked');
      Flip.from(gridState, {duration: 1, ease: "power1.inOut", stagger: 0.025 });
    },
    onLeave() {      
      reportImages.forEach((img, i) => {
        window.setTimeout(() => { img.style.opacity = 1 }, i * 200);
      });
    },
    onLeaveBack() {
      // cardsGrid.forEach(c => c.style.transform = 'rotate(0deg)');
      gridState = Flip.getState(cardsGrid);
      grid.classList.remove('grid-stacked');
      Flip.from(gridState, {duration: 1, ease: "power1.inOut" });
      reportImages.forEach((img, i) => { img.style.opacity = 0 });
    },
    
  },
});

// Slide 6
const slide6Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(6)",
    start: "center bottom",
    end: "center center",
    scrub: true,
    onEnter() {
      cardsGrid.forEach((c, i) => c.style.opacity = i == 21 ? 1 : 0 );
    },
    onLeaveBack() {
      cardsGrid.forEach(c => c.style.opacity = 1 );
    },
    onUpdate(self) {
      cardsGrid.forEach((c, i) => c.style.opacity = i == 21 ? 1 : 0 );
      cardsGrid[21].style.scale = 1 + (0.5 * self.progress);
      cardsGrid[21].style.translate = (-100 * self.progress) + "%";
    },
  },
});
const highlights = cardsGrid[21].querySelectorAll('.highlight');
slide6Enter.to(highlights[0], { translate: "250% -100%", opacity: 1 });
slide6Enter.to(highlights[1], { translate: "250% 100%", opacity: 1 }, 0.1);

// Slide 6 leaves
const slide6Leaves = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(6)",
    start: "top top",
    end: "200%",
    scrub: true,
    onUpdate(self) {
      grid.style.transform = `translateY(-${150 * self.progress}%)`;
    },
  },
});

// Slide 7 and 8
const overwatchGrid = document.querySelector('.animation--overwatch');
const overwatchCards = Array.from(overwatchGrid.querySelectorAll('.card-overwatch'));
const slide7to8 = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(7)",
    endTrigger: ".slide:nth-child(8)",
    start: "top center",
    end: "bottom top",
    scrub: true,
    onUpdate(self) {
      overwatchGrid.style.transform = `translateY(${100 - (260 * self.progress)}%)`;
    }
  },
});
overwatchCards.forEach((card, i) => {
  slide7to8.to(card,
    { translate: "0 20dvh" },
    i * 0.05
  );
});

// Slide 9 - xray
const xrayAnimation = document.querySelector('.animation--xray');
const slide9Enter = gsap.timeline({
  scrollTrigger: {
      trigger: ".slide:nth-child(9)",
    start: "top center",
    end: "center top",
    scrub: true,
    onUpdate(self) {
      if (self.progress >= 0.9) {
        xrayAnimation.style.opacity = 0;
      } else if (self.progress > 0.1) {
        xrayAnimation.style.opacity = 1;
        xrayAnimation.classList.add('play');
      } else {
        xrayAnimation.style.opacity = 0;
        xrayAnimation.classList.remove('play')
      }
    },
  },
});

// Slide 10 - People
const people = Array.from(document.querySelectorAll('.animation--people :is(.person, .bubble)'));
gsap.set(people, { scale: 0 });
const slide10Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(10)",
    start: "top center",
    end: "center center",
    scrub: true,
    onEnter() {
      xrayAlerts.forEach(a => a.style.opacity = 0);
    }
  },
});
people.forEach((person, i) => {
  slide10Enter.to(person,
    { 
      scale: person.classList.contains('person') ? 0.5 + Math.random() : 1, 
      opacity: 1 
    },
    i * 0.05
  );
});

// slide 11
const logo = document.querySelector('.logo');
const slide11Enter = gsap.timeline({
  scrollTrigger: {
    trigger: ".slide:nth-child(11)",
    start: "top center",
    end: "bottom bottom",
    scrub: true,
    onEnter() {
      people.forEach((person, i) => {
        window.setTimeout(() => {
          gsap.to(person, { transform: "translateY(-200vh)", duration: 1, ease: "power1.inOut" })
        }, i * 50);
      })
    },
    onLeaveBack() {
      people.forEach((person, i) => {
        window.setTimeout(() => {
          gsap.to(person, { transform: "translateY(0px)", duration: 1, ease: "power1.inOut" })
        }, 750 - (i * 50));
      })
    },
    onUpdate(self) {
      logo.style.setProperty('--translateY', `${100 - (100 * self.progress)}dvh`);
      logo.style.setProperty('--scale', self.progress);
    }
  },
});
