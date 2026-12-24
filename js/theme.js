/*!
 * cb-peoplesafe2027 v1.0.0 (https://github.com/ChillibyteUK/cb-peoplesafe2027)
 * Copyright 2026 Chillibyte - DS
 * Licensed under GPL-3.0
 */
(function () {
	'use strict';

	/**
	 * Mobile nav toggle. Wires any button with aria-controls pointing at a
	 * .navbar-collapse to show/hide it and keep aria-expanded in sync — this is
	 * the entire replacement for Bootstrap's Collapse component for this use case.
	 */
	function initNavToggle() {
	  document.querySelectorAll('.navbar-toggler[aria-controls]').forEach(toggler => {
	    const target = document.getElementById(toggler.getAttribute('aria-controls'));
	    if (!target) return;
	    toggler.addEventListener('click', () => {
	      const isOpen = target.classList.toggle('is-open');
	      toggler.setAttribute('aria-expanded', String(isOpen));
	    });

	    // Close after choosing a link — expected mobile nav behaviour.
	    target.querySelectorAll('a').forEach(link => {
	      link.addEventListener('click', () => {
	        target.classList.remove('is-open');
	        toggler.setAttribute('aria-expanded', 'false');
	      });
	    });
	  });
	}

	/**
	 * Click-to-open nav dropdowns. Each dropdown-toggle button shows/hides its
	 * linked .dropdown-menu and keeps aria-expanded in sync. Clicking elsewhere,
	 * or pressing Escape, closes whatever is open — this is the entire
	 * replacement for hover-based submenus.
	 */
	function initNavDropdowns() {
	  const toggles = document.querySelectorAll('.dropdown-toggle[aria-controls]');
	  function close(toggle) {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    menu.classList.remove('is-open');
	    toggle.setAttribute('aria-expanded', 'false');
	  }
	  function closeAllExcept(except) {
	    toggles.forEach(toggle => {
	      if (toggle !== except) close(toggle);
	    });
	  }
	  toggles.forEach(toggle => {
	    const menu = document.getElementById(toggle.getAttribute('aria-controls'));
	    if (!menu) return;
	    toggle.addEventListener('click', event => {
	      event.stopPropagation();
	      const isOpen = menu.classList.toggle('is-open');
	      toggle.setAttribute('aria-expanded', String(isOpen));
	      closeAllExcept(toggle);
	    });
	  });
	  document.addEventListener('click', event => {
	    if (event.target.closest('.dropdown-menu')) return;
	    closeAllExcept();
	  });
	  document.addEventListener('keydown', event => {
	    if (event.key !== 'Escape') return;
	    const openToggle = Array.from(toggles).find(toggle => toggle.getAttribute('aria-expanded') === 'true');
	    closeAllExcept();
	    if (openToggle) openToggle.focus();
	  });
	}

	/**
	 * Header navigation (markup: inc/nav-render.php, styles: src/css/site-nav.css).
	 *
	 * Phones and small screens: the burger opens a full-screen list of plain links.
	 * Larger screens: a button that has a panel opens it, and a panel with a list on
	 * its left shows the content for the list item chosen. Escape or a click
	 * elsewhere closes the open panel. On small screens the button is replaced by a
	 * link to the section's page (see cb_peoplesafe2027_nav_toggle()).
	 */
	function initSiteNav() {
	  const header = document.querySelector('.site-header');
	  const nav = document.querySelector('.site-nav');
	  if (!header || !nav) return;

	  // Keep in sync with the max-width in src/css/site-nav.css.
	  const desktop = window.matchMedia('(min-width: 1200px)');
	  const burger = document.getElementById('site-nav-burger');
	  const items = document.getElementById('site-nav-items');
	  const toggles = Array.from(nav.querySelectorAll('.site-nav__toggle[data-panel]'));
	  const menus = document.getElementById('site-nav-menus');
	  function closePanels() {
	    toggles.forEach(toggle => {
	      toggle.setAttribute('aria-expanded', 'false');
	      document.getElementById(toggle.dataset.panel)?.classList.remove('active');
	    });
	  }
	  function showSubpanel(panel, button) {
	    panel.querySelectorAll('.left button').forEach(other => {
	      const on = other === button;
	      other.setAttribute('aria-expanded', String(on));
	      other.parentElement.classList.toggle('active', on);
	      document.getElementById(other.getAttribute('aria-controls'))?.classList.toggle('active', on);
	    });
	  }

	  // Line a panel up under its link, without running off the right of the page.
	  function place(panel, toggle) {
	    const base = menus.getBoundingClientRect();
	    const left = toggle.getBoundingClientRect().left - base.left;
	    const room = base.width - panel.offsetWidth;
	    panel.style.setProperty('--panel-left', Math.max(0, Math.min(left, room)) + 'px');
	  }
	  toggles.forEach(toggle => {
	    const panel = document.getElementById(toggle.dataset.panel);
	    if (!panel) return;
	    function open() {
	      if (!desktop.matches) return;
	      const wasOpen = toggle.getAttribute('aria-expanded') === 'true';
	      closePanels();
	      if (wasOpen) return;
	      toggle.setAttribute('aria-expanded', 'true');
	      panel.classList.add('active');
	      place(panel, toggle);
	      const first = panel.querySelector('.left button');
	      if (first) showSubpanel(panel, first);
	    }

	    // A button: Enter and Space click it, so one handler does for the mouse and the keyboard.
	    toggle.addEventListener('click', open);
	    panel.querySelectorAll('.left button').forEach(button => {
	      button.addEventListener('click', () => showSubpanel(panel, button));
	      button.addEventListener('mouseenter', () => showSubpanel(panel, button));
	    });
	  });
	  if (burger && items) {
	    burger.addEventListener('click', () => {
	      const open = burger.getAttribute('aria-expanded') !== 'true';
	      burger.setAttribute('aria-expanded', String(open));
	      items.classList.toggle('active', open);
	    });
	  }
	  desktop.addEventListener('change', () => {
	    closePanels();
	    items?.classList.remove('active');
	    burger?.setAttribute('aria-expanded', 'false');
	  });
	  document.addEventListener('click', event => {
	    if (!event.target.closest('.site-nav__toggle, .site-nav__panel')) closePanels();
	  });
	  document.addEventListener('keydown', event => {
	    if (event.key !== 'Escape') return;
	    const open = toggles.find(toggle => toggle.getAttribute('aria-expanded') === 'true');
	    closePanels();
	    open?.focus();
	  });

	  // White bar once the page has moved.
	  function onScroll() {
	    header.classList.toggle('scrolled', window.scrollY > 100);
	  }
	  onScroll();
	  window.addEventListener('scroll', onScroll, {
	    passive: true
	  });
	}

	/**
	 * Form iframes (Pardot). The address sits in data-form-src so nothing loads
	 * until it is wanted: a form on the page loads as it nears the screen, and the
	 * Book a Demo dialog loads its form when it first opens. The page's campaign
	 * parameters (utm_*, gclid, msclkid, fbclid) are passed on to the form so a
	 * lead keeps its source. The newsletter signup box passes the email address the same way (?email=).
	 */
	const FORWARDED = /^(utm_|gclid|msclkid|fbclid|gad_|email$)/;
	function loadFormFrame(frame) {
	  const src = frame.getAttribute('data-form-src');
	  if (!src || frame.getAttribute('src')) {
	    return;
	  }
	  const url = new URL(src, window.location.href);
	  new URLSearchParams(window.location.search).forEach((value, key) => {
	    if (FORWARDED.test(key) && !url.searchParams.has(key)) {
	      url.searchParams.set(key, value);
	    }
	  });
	  frame.setAttribute('src', url.toString());
	}
	function initFormFrames() {
	  const frames = Array.from(document.querySelectorAll('iframe[data-form-src]:not(.is-in-dialog)'));
	  if (!('IntersectionObserver' in window)) {
	    frames.forEach(loadFormFrame);
	    return;
	  }
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        loadFormFrame(entry.target);
	        observer.unobserve(entry.target);
	      }
	    });
	  }, {
	    rootMargin: '400px'
	  });
	  frames.forEach(frame => observer.observe(frame));
	}

	/**
	 * Native <dialog> wiring — replaces Bootstrap's Modal component entirely.
	 * showModal()/close() do the heavy lifting (focus trap, Escape-to-close,
	 * ::backdrop); this just connects trigger/close buttons to a target dialog.
	 *
	 * Markup:
	 *   <button data-dialog-target="my-dialog">Open</button>
	 *   <dialog id="my-dialog">
	 *     <button data-dialog-close>Close</button>
	 *     ...
	 *   </dialog>
	 */
	function initDialogs() {
	  document.querySelectorAll('[data-dialog-target]').forEach(trigger => {
	    const dialog = document.getElementById(trigger.getAttribute('data-dialog-target'));
	    if (!(dialog instanceof HTMLDialogElement)) return;
	    trigger.addEventListener('click', () => {
	      dialog.showModal();
	      dialog.querySelectorAll('iframe[data-form-src]').forEach(loadFormFrame);

	      // Lenis would keep scrolling the page behind the dialog.
	      if (window.cbLenis) {
	        window.cbLenis.stop();
	      }
	    });
	    dialog.addEventListener('close', () => {
	      if (window.cbLenis) {
	        window.cbLenis.start();
	      }
	    });
	    dialog.querySelectorAll('[data-dialog-close]').forEach(closeBtn => {
	      closeBtn.addEventListener('click', () => dialog.close());
	    });

	    // Click on the backdrop (the dialog element itself, outside its content) closes it.
	    dialog.addEventListener('click', event => {
	      if (event.target === dialog) dialog.close();
	    });
	  });
	}

	/**
	 * Video behind a play button. The block prints a button holding a poster
	 * image; the real player is only created when it is clicked, so a page with a
	 * video loads no third-party iframe until the visitor asks for it.
	 *
	 * Markup: <button class="video-facade" data-play="modal|inline" data-embed="https://…" data-title="…">
	 * Any other button can open the pop-out with data-video-modal (and data-embed,
	 * data-title): it has no poster to play in place of, so it opens the pop-out
	 * at every width.
	 *
	 * data-play="modal" (the default) opens the video in a pop-out player on
	 * screens from md up; below md, and with data-play="inline", the video plays
	 * in place of the poster. The pop-out is one shared <dialog> built on first
	 * use; its player is removed on close, which stops the video.
	 */
	const DESKTOP = window.matchMedia('(min-width: 768px)');
	let modal = null;
	function buildModal() {
	  const dialog = document.createElement('dialog');
	  dialog.className = 'video-modal';
	  const close = document.createElement('button');
	  close.type = 'button';
	  close.className = 'video-modal__close';
	  close.setAttribute('aria-label', 'Close video');
	  close.innerHTML = '<span aria-hidden="true">&times;</span>';
	  close.addEventListener('click', () => dialog.close());
	  const inner = document.createElement('div');
	  inner.className = 'video-modal__inner';
	  dialog.append(close, inner);

	  // A click on the backdrop lands on the dialog itself; the player fills the dialog, so a click on it never does.
	  dialog.addEventListener('click', event => {
	    if (event.target === dialog) {
	      dialog.close();
	    }
	  });
	  dialog.addEventListener('close', () => {
	    inner.innerHTML = '';

	    // Lenis was stopped while the pop-out was open.
	    if (window.cbLenis) {
	      window.cbLenis.start();
	    }
	    if (dialog.opener && document.contains(dialog.opener)) {
	      dialog.opener.focus();
	    }
	  });
	  document.body.appendChild(dialog);
	  return dialog;
	}
	function createFrame(facade) {
	  const frame = document.createElement('iframe');
	  frame.className = 'video-facade__frame';
	  frame.src = facade.getAttribute('data-embed');
	  frame.title = facade.getAttribute('data-title') || 'Video';
	  frame.allow = 'autoplay; fullscreen; picture-in-picture';
	  frame.allowFullscreen = true;
	  return frame;
	}
	const warmed = new Set();

	/**
	 * Open the connection to the video provider as soon as a visitor points at
	 * (or tabs to) a poster, so the player is ready sooner when they click.
	 */
	function warmUp(facade) {
	  let origin = '';
	  try {
	    origin = new URL(facade.getAttribute('data-embed')).origin;
	  } catch (e) {
	    return;
	  }
	  if (warmed.has(origin)) {
	    return;
	  }
	  warmed.add(origin);
	  const link = document.createElement('link');
	  link.rel = 'preconnect';
	  link.href = origin;
	  document.head.appendChild(link);
	}
	function initVideoFacades() {
	  ['pointerover', 'focusin'].forEach(type => {
	    document.addEventListener(type, event => {
	      const facade = event.target.closest && event.target.closest('.video-facade, [data-video-modal]');
	      if (facade) {
	        warmUp(facade);
	      }
	    });
	  });
	  document.addEventListener('click', event => {
	    const facade = event.target.closest('.video-facade, [data-video-modal]');
	    if (!facade) {
	      return;
	    }

	    // A plain button (data-video-modal) has no poster to play in place of, so it opens the pop-out at every width.
	    const trigger = facade.hasAttribute('data-video-modal');
	    if (trigger && 'function' !== typeof HTMLDialogElement) {
	      window.open(facade.getAttribute('data-embed'), '_blank', 'noopener');
	      return;
	    }
	    if (trigger || 'inline' !== facade.getAttribute('data-play') && DESKTOP.matches && 'function' === typeof HTMLDialogElement) {
	      modal = modal || buildModal();
	      modal.querySelector('.video-modal__inner').replaceChildren(createFrame(facade));
	      modal.setAttribute('aria-label', facade.getAttribute('data-title') || 'Video');
	      modal.opener = facade;
	      modal.showModal();

	      // Lenis would keep scrolling the page behind the pop-out.
	      if (window.cbLenis) {
	        window.cbLenis.stop();
	      }
	      return;
	    }
	    const frame = createFrame(facade);
	    facade.replaceWith(frame);
	    frame.focus();
	  });
	}

	/**
	 * Entrance animations. Anything with data-animate="fade-up|fade-left|fade-right"
	 * (see src/css/animate.css) fades in once, the first time it scrolls into view.
	 * Without IntersectionObserver, or with reduced motion, it is just shown.
	 */
	function initScrollAnimate() {
	  const items = document.querySelectorAll('[data-animate]');
	  if (!items.length) {
	    return;
	  }
	  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (reduce || !('IntersectionObserver' in window)) {
	    items.forEach(item => item.classList.add('is-visible'));
	    return;
	  }

	  // Anything already on screen at load is shown at once: a fade-in on the first view reads as a glitch, not an entrance.
	  items.forEach(item => {
	    const box = item.getBoundingClientRect();
	    if (box.top < window.innerHeight * 0.9 && box.bottom > 0) {
	      item.classList.add('is-instant', 'is-visible');
	    }
	  });
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        entry.target.classList.add('is-visible');
	        observer.unobserve(entry.target);
	      }
	    });
	  }, {
	    threshold: 0.15,
	    rootMargin: '0px 0px -5% 0px'
	  });
	  items.forEach(item => {
	    if (!item.classList.contains('is-visible')) {
	      observer.observe(item);
	    }
	  });
	}

	/**
	 * Smooth scrolling with Lenis (js/vendor/lenis.min.js, loaded before this).
	 * The instance is window.cbLenis, so other code can stop() and start() it.
	 *
	 * Left off for visitors who ask for reduced motion, and on touch devices Lenis
	 * does not take over (syncTouch is off), so phones and tablets scroll natively.
	 *
	 * What it changes, and what to do about it:
	 *  - An element with its own scrollbar (a long menu, a dialog) needs
	 *    data-lenis-prevent, or the page scrolls instead of the element.
	 *  - Anything that locks the page (a dialog, a consent banner, a mobile menu)
	 *    should call window.cbLenis.stop() and start() again. dialog.js does.
	 *  - In-page links (#section, the skip link) are handled here so the page
	 *    glides and keyboard focus still moves to the target.
	 */
	function initSmoothScroll() {
	  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  if (typeof window.Lenis !== 'function' || reduce) {
	    return;
	  }

	  // autoRaf: Lenis only moves the page when something calls its raf(); this
	  // lets it run its own animation loop. (Without it the wheel is intercepted
	  // but nothing scrolls.)
	  const lenis = new window.Lenis({
	    autoRaf: true,
	    anchors: false
	  });
	  window.cbLenis = lenis;
	  document.addEventListener('click', event => {
	    const link = event.target.closest('a[href^="#"]');
	    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) {
	      return;
	    }
	    const id = decodeURIComponent(link.getAttribute('href').slice(1));
	    const target = id ? document.getElementById(id) : document.body;
	    if (!target) {
	      return;
	    }
	    event.preventDefault();
	    // Lenis honours the target's scroll-margin-top (set on [id] in base.css), so it lands below the fixed nav.
	    lenis.scrollTo(target, {
	      onComplete: () => {
	        if (id) {
	          if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) {
	            target.setAttribute('tabindex', '-1');
	          }
	          target.focus({
	            preventScroll: true
	          });
	          window.history.pushState(null, '', `#${id}`);
	        }
	      }
	    });
	  });
	}

	/**
	 * Side tabs: the tabs are native <details> elements sharing a name (one open at
	 * a time); this shows the image that goes with the open one, and keeps one tab
	 * open (clicking the open tab does not close it).
	 *
	 * Markup: [data-side-tabs] > .side-tabs__images > .side-tabs__image (one per tab)
	 *                          > .side-tabs__tabs   > details.side-tabs__tab (one per tab)
	 */
	function initSideTabs() {
	  document.querySelectorAll('[data-side-tabs]').forEach(root => {
	    const images = Array.from(root.querySelectorAll('.side-tabs__image'));
	    const tabs = Array.from(root.querySelectorAll('.side-tabs__tab'));
	    function show() {
	      const open = tabs.findIndex(tab => tab.open);
	      images.forEach((image, index) => {
	        image.classList.toggle('is-active', index === open);
	      });
	    }
	    tabs.forEach(tab => {
	      tab.addEventListener('toggle', show);
	      tab.querySelector('summary').addEventListener('click', event => {
	        if (tab.open) {
	          event.preventDefault();
	        }
	      });
	    });
	    show();
	  });
	}

	/**
	 * Top tabs: the pills are buttons, each controlling one panel. Showing a tab
	 * hides the others; clicking the open tab leaves it open.
	 *
	 * Markup: [data-top-tabs] > button.top-tabs__pill[aria-controls] + .top-tabs__panel (per tab)
	 */
	function initTopTabs() {
	  document.querySelectorAll('[data-top-tabs]').forEach(root => {
	    const pills = Array.from(root.querySelectorAll('.top-tabs__pill'));
	    function show(selected) {
	      pills.forEach(pill => {
	        const open = pill === selected;
	        const panel = document.getElementById(pill.getAttribute('aria-controls'));
	        pill.classList.toggle('is-active', open);
	        pill.setAttribute('aria-expanded', open ? 'true' : 'false');
	        if (panel) {
	          panel.classList.toggle('is-active', open);
	          panel.hidden = !open;
	        }
	      });
	    }
	    pills.forEach(pill => {
	      pill.addEventListener('click', () => show(pill));
	    });
	  });
	}

	/**
	 * Stats counter: each .stats-counter__number is printed at its final value; as
	 * its block scrolls into view it counts up from 0 to that value and stops on
	 * it. Nothing happens for visitors who prefer reduced motion, so they see the
	 * final numbers. Markup: <span class="stats-counter__number" data-count="246" data-decimals="0">
	 */
	const DURATION = 2000;
	function ease(t) {
	  return 1 - Math.pow(1 - t, 3);
	}
	function run(el) {
	  const target = parseFloat(el.getAttribute('data-count'));
	  const decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
	  const start = performance.now();
	  function frame(now) {
	    const t = Math.min((now - start) / DURATION, 1);
	    el.textContent = (target * ease(t)).toFixed(decimals);
	    if (t < 1) {
	      requestAnimationFrame(frame);
	    } else {
	      el.textContent = target.toFixed(decimals);
	    }
	  }
	  requestAnimationFrame(frame);
	}
	function initStatsCounters() {
	  const numbers = document.querySelectorAll('.stats-counter__number');
	  if (!numbers.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
	    return;
	  }
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        run(entry.target);
	        observer.unobserve(entry.target);
	      }
	    });
	  }, {
	    threshold: 0.6
	  });
	  numbers.forEach(el => {
	    const decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
	    el.textContent = 0 .toFixed(decimals);
	    observer.observe(el);
	  });
	}

	/**
	 * Sector cards: the All / Private sector / Public sector buttons show only the
	 * cards whose data-groups include the chosen group. The buttons are hidden
	 * until this script runs (without it every card simply shows).
	 */
	function initSectorFilters() {
	  document.querySelectorAll('.sector-cards').forEach(root => {
	    const bar = root.querySelector('.sector-cards__filters');
	    const buttons = Array.from(root.querySelectorAll('.sector-cards__filter'));
	    const cards = Array.from(root.querySelectorAll('.sector-cards__card'));
	    if (!bar || !buttons.length) {
	      return;
	    }
	    bar.hidden = false;
	    buttons.forEach(button => {
	      button.addEventListener('click', () => {
	        const filter = button.getAttribute('data-filter');
	        buttons.forEach(other => {
	          const on = other === button;
	          other.classList.toggle('is-active', on);
	          other.setAttribute('aria-pressed', on ? 'true' : 'false');
	        });
	        cards.forEach(card => {
	          const groups = (card.getAttribute('data-groups') || '').split(' ');
	          card.hidden = 'all' !== filter && !groups.includes(filter);
	        });
	      });
	    });
	  });
	}

	/**
	 * Product cards: the type buttons show only the cards whose data-types include
	 * the chosen type. The buttons are hidden until this script runs (without it
	 * every card simply shows). ?q=type-slug opens with that type chosen.
	 */
	function initProductFilters() {
	  document.querySelectorAll('.product-cards').forEach(root => {
	    const bar = root.querySelector('.product-cards__filters');
	    const buttons = Array.from(root.querySelectorAll('.product-cards__filter'));
	    const cards = Array.from(root.querySelectorAll('.product-cards__card'));
	    if (!bar || !buttons.length) {
	      return;
	    }
	    function choose(filter) {
	      buttons.forEach(button => {
	        const on = button.getAttribute('data-filter') === filter;
	        button.classList.toggle('is-active', on);
	        button.setAttribute('aria-pressed', on ? 'true' : 'false');
	      });
	      cards.forEach(card => {
	        card.hidden = 'all' !== filter && !(card.getAttribute('data-types') || '').split(' ').includes(filter);
	      });
	    }
	    bar.hidden = false;
	    buttons.forEach(button => button.addEventListener('click', () => choose(button.getAttribute('data-filter'))));
	    const wanted = new URLSearchParams(window.location.search).get('q');
	    if (wanted && buttons.some(button => button.getAttribute('data-filter') === wanted)) {
	      choose(wanted);
	    }
	  });
	}

	/**
	 * A single post's Quick links sidebar: marks the link for whichever h2 section is in view. An IntersectionObserver
	 * (not a scroll listener) watches a band just below the header; the first heading is marked until one crosses it.
	 */
	function initPostToc() {
	  const links = document.querySelectorAll('.post-toc__link');
	  if (!links.length || !('IntersectionObserver' in window)) {
	    return;
	  }
	  const linksById = new Map();
	  const targets = [];
	  links.forEach(link => {
	    // An id can hold a literal %e2%80%9c (WordPress encodes curly quotes in a slug), so try it as written first.
	    const raw = link.getAttribute('href').slice(1);
	    const id = document.getElementById(raw) ? raw : decodeURIComponent(raw);
	    const target = document.getElementById(id);
	    if (!target) {
	      return;
	    }
	    linksById.set(id, link);
	    targets.push(target);
	  });
	  if (!targets.length) {
	    return;
	  }
	  const setActive = id => {
	    linksById.forEach((link, linkId) => {
	      link.classList.toggle('is-active', linkId === id);
	      link.toggleAttribute('aria-current', linkId === id);
	    });
	  };
	  const observer = new IntersectionObserver(entries => {
	    entries.forEach(entry => {
	      if (entry.isIntersecting) {
	        setActive(entry.target.id);
	      }
	    });
	  }, {
	    rootMargin: '-15% 0px -70% 0px'
	  });
	  targets.forEach(target => observer.observe(target));
	  setActive(targets[0].id);
	}

	/**
	 * The share dialog's two extras: Copy link (with a short "Link copied" confirmation) and, where the browser has one
	 * (most phones), a More options button that opens the device's own share sheet. The network links are plain links.
	 */
	function initShare() {
	  const dialog = document.getElementById('share-dialog');
	  if (!dialog) {
	    return;
	  }
	  const url = dialog.getAttribute('data-share-url') || window.location.href;
	  const title = dialog.getAttribute('data-share-title') || document.title;
	  const copy = dialog.querySelector('[data-share-copy]');
	  const label = dialog.querySelector('[data-share-copy-label]');
	  if (copy && label) {
	    const original = label.textContent;
	    copy.addEventListener('click', async () => {
	      let copied = false;
	      if (navigator.clipboard) {
	        try {
	          await navigator.clipboard.writeText(url);
	          copied = true;
	        } catch (error) {
	          copied = false;
	        }
	      }
	      if (!copied) {
	        const field = document.createElement('textarea');
	        field.value = url;
	        field.setAttribute('readonly', '');
	        field.style.position = 'absolute';
	        field.style.left = '-9999px';
	        document.body.appendChild(field);
	        field.select();
	        try {
	          copied = document.execCommand('copy');
	        } catch (error) {
	          copied = false;
	        }
	        document.body.removeChild(field);
	      }
	      if (copied) {
	        label.textContent = copy.getAttribute('data-copied') || 'Link copied';
	        window.setTimeout(() => {
	          label.textContent = original;
	        }, 2000);
	      }
	    });
	  }
	  const native = dialog.querySelector('[data-share-native]');
	  if (native && navigator.share) {
	    native.hidden = false;
	    native.querySelector('button').addEventListener('click', async () => {
	      try {
	        await navigator.share({
	          title,
	          url
	        });
	        dialog.close();
	      } catch (error) {
	        // The sheet was dismissed: not an error.
	      }
	    });
	  }
	}

	/**
	 * The Blogs and News listings (archive.php): the search box, the category pills and Load more all ask cb/v1/posts for
	 * cards (inc/posts-index.php draws them, so the page and the batches match). The pills are ordinary links without
	 * JavaScript; here they filter in place and keep the address in step. The numbered pages are only for visitors without
	 * JavaScript, so they are hidden once this runs.
	 */
	function initPostsIndex() {
	  document.querySelectorAll('[data-posts-index]').forEach(root => {
	    const grid = root.querySelector('[data-posts-grid]');
	    const more = root.querySelector('[data-posts-more]');
	    const search = root.querySelector('[data-posts-search]');
	    const status = root.querySelector('[data-posts-status]');
	    const empty = root.querySelector('[data-posts-empty]');
	    const pagination = root.querySelector('[data-posts-pagination]');
	    const filters = Array.from(root.querySelectorAll('[data-posts-filter]'));
	    const endpoint = root.getAttribute('data-endpoint');
	    // The Knowledge Hub: the grid is only for search results, and the rest of the page steps aside while searching.
	    const searchOnly = root.hasAttribute('data-posts-search-only');
	    const hideSelector = root.getAttribute('data-posts-hide');
	    if (!grid || !more || !endpoint) {
	      return;
	    }
	    const state = {
	      query: '',
	      category: root.getAttribute('data-category') || '',
	      loaded: parseInt(root.getAttribute('data-loaded') || '0', 10),
	      total: parseInt(root.getAttribute('data-total') || '0', 10)
	    };
	    let request = null;
	    let timer = null;
	    if (pagination) {
	      pagination.hidden = true;
	    }
	    const syncMore = () => {
	      more.hidden = state.loaded >= state.total;
	      more.disabled = false;
	    };
	    const setStatus = () => {
	      if (empty) {
	        empty.hidden = !(state.query && 0 === state.total);
	      }
	      if (status) {
	        status.textContent = state.query ? 0 === state.total ? 'No articles found.' : `${state.total} ${1 === state.total ? 'article' : 'articles'} found` : '';
	      }
	    };
	    const showResults = searching => {
	      if (!searchOnly) {
	        return;
	      }
	      grid.hidden = !searching;
	      if (hideSelector) {
	        document.querySelectorAll(hideSelector).forEach(element => {
	          element.hidden = searching;
	        });
	      }
	    };
	    const load = replace => {
	      request?.abort();
	      if (searchOnly && !state.query) {
	        // Search cleared: back to the page.
	        grid.innerHTML = '';
	        state.loaded = 0;
	        state.total = 0;
	        showResults(false);
	        setStatus();
	        syncMore();
	        return;
	      }
	      request = new AbortController();
	      const params = new URLSearchParams({
	        stream: root.getAttribute('data-stream') || 'blogs',
	        region: root.getAttribute('data-region') || '',
	        category: state.category,
	        q: state.query,
	        offset: replace ? 0 : state.loaded,
	        lead: !state.query && replace ? 1 : 0
	      });
	      grid.setAttribute('aria-busy', 'true');
	      more.disabled = true;
	      fetch(`${endpoint}?${params.toString()}`, {
	        signal: request.signal
	      }).then(response => response.ok ? response.json() : Promise.reject(new Error(response.status))).then(data => {
	        if (replace) {
	          grid.innerHTML = data.html;
	          state.loaded = data.count;
	        } else {
	          grid.insertAdjacentHTML('beforeend', data.html);
	          state.loaded += data.count;
	        }
	        state.total = data.total;
	        showResults(true);
	        grid.removeAttribute('aria-busy');
	        setStatus();
	        syncMore();
	      }).catch(error => {
	        if ('AbortError' !== error.name) {
	          grid.removeAttribute('aria-busy');
	          more.disabled = false;
	        }
	      });
	    };
	    more.addEventListener('click', () => load(false));
	    if (search) {
	      search.addEventListener('input', () => {
	        clearTimeout(timer);
	        timer = setTimeout(() => {
	          const value = search.value.trim();
	          state.query = value.length >= 2 ? value : '';
	          load(true);
	        }, 250);
	      });
	    }
	    filters.forEach(link => {
	      link.addEventListener('click', event => {
	        event.preventDefault();
	        state.category = link.getAttribute('data-category') || '';
	        filters.forEach(other => {
	          const on = other === link;
	          other.classList.toggle('is-active', on);
	          other.toggleAttribute('aria-current', on);
	        });
	        window.history.replaceState(null, '', link.getAttribute('href'));
	        load(true);
	      });
	    });
	  });
	}

	/**
	 * Home hero slideshow: the photos fade from one to the next. A pause button
	 * (WCAG 2.2.2) stops and restarts it. It also holds while keyboard focus is in
	 * the hero (not for the pointer: hovering does not pause it), while the tab is
	 * hidden and while the hero is off screen. With reduced motion nothing moves:
	 * the first photo stays and the button stays hidden. Each slide's event cards pop up by CSS when the slide
	 * gets .is-active.
	 * A slide's video starts from the beginning each time the slide comes round, and
	 * data-interval on the root (ms) sets how long each slide shows.
	 *
	 * Markup: [data-home-hero] > .home-hero__slides > .home-hero__slide (per photo)
	 *         and button[data-home-hero-pause] with data-label-pause / data-label-play.
	 */
	const DEFAULT_INTERVAL = 7000;

	/**
	 * Fades each Vimeo background video in once it is actually playing, so the
	 * slide's photo (its poster) covers the player's start-up. Listens for the
	 * player's own postMessage "play" event; a timeout reveals it regardless.
	 */
	function revealVideos() {
	  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	  document.querySelectorAll('.home-hero__video').forEach(frame => {
	    const slide = frame.closest('.home-hero__slide');

	    // Reduced motion: the photo stays and the video never loads. A slide with no photo keeps its video, as there is nothing else to show.
	    if (reduced && slide.querySelector('.home-hero__image')) {
	      frame.remove();
	      return;
	    }
	    if (slide.classList.contains('is-active')) {
	      frame.src = frame.dataset.src;
	    }
	    const reveal = () => frame.classList.add('is-playing');
	    window.addEventListener('message', event => {
	      if (event.source !== frame.contentWindow || typeof event.data !== 'string') {
	        return;
	      }
	      try {
	        const data = JSON.parse(event.data);
	        if (data.event === 'play' || data.event === 'playProgress') {
	          reveal();
	        }
	      } catch (e) {
	        // Not a player message.
	      }
	    });
	    const listen = () => {
	      ['play', 'playProgress'].forEach(name => {
	        frame.contentWindow.postMessage(JSON.stringify({
	          method: 'addEventListener',
	          value: name
	        }), 'https://player.vimeo.com');
	      });
	    };

	    // A deferred video gets its src later, so this runs on each load rather than once up front.
	    frame.addEventListener('load', () => {
	      listen();
	      window.setTimeout(reveal, 8000);
	    });
	  });
	}
	function initHomeHero() {
	  revealVideos();
	  document.querySelectorAll('[data-home-hero]').forEach(root => {
	    const slides = Array.from(root.querySelectorAll('.home-hero__slide'));
	    const button = root.querySelector('[data-home-hero-pause]');
	    if (slides.length < 2 || !button) {
	      return;
	    }
	    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
	      return;
	    }
	    const label = button.querySelector('.visually-hidden');
	    const interval = Number(root.dataset.interval) || DEFAULT_INTERVAL;
	    let index = 0;
	    let timer = null;
	    let paused = false;
	    let held = false;
	    let inView = true;
	    function show(next) {
	      slides[index].classList.remove('is-active');
	      slides[index].setAttribute('aria-hidden', 'true');
	      index = next;
	      slides[index].classList.add('is-active');
	      slides[index].removeAttribute('aria-hidden');

	      // Back to the start before it plays. A video that has not loaded yet starts there anyway.
	      const frame = slides[index].querySelector('.home-hero__video');
	      if (frame) {
	        command(frame, 'setCurrentTime', 0);
	      }
	      sync();
	    }
	    const command = (frame, method, value) => {
	      if (frame.src) {
	        frame.contentWindow.postMessage(JSON.stringify({
	          method,
	          value
	        }), 'https://player.vimeo.com');
	      }
	    };

	    // Only the showing slide's video plays, and only while the slideshow runs; the next one is loaded ahead of its turn.
	    function sync() {
	      const running = !paused && inView && !document.hidden;
	      slides.forEach((slide, i) => {
	        const frame = slide.querySelector('.home-hero__video');
	        if (!frame) {
	          return;
	        }
	        if (!frame.src && (i === index || i === (index + 1) % slides.length)) {
	          frame.src = frame.dataset.src;
	          frame.addEventListener('load', sync);
	        }
	        command(frame, i === index && running ? 'play' : 'pause');
	      });
	    }
	    function update() {
	      sync();
	      window.clearInterval(timer);
	      timer = null;
	      if (!paused && !held && inView && !document.hidden) {
	        timer = window.setInterval(() => show((index + 1) % slides.length), interval);
	      }
	    }
	    sync();
	    button.hidden = false;
	    button.addEventListener('click', () => {
	      paused = !paused;
	      button.setAttribute('aria-pressed', paused ? 'true' : 'false');
	      if (label) {
	        label.textContent = paused ? button.dataset.labelPlay : button.dataset.labelPause;
	      }
	      update();
	    });

	    // Only keyboard focus holds it: a mouse click on the pause button leaves focus there, which must not keep it paused.
	    root.addEventListener('focusin', event => {
	      held = event.target.matches(':focus-visible');
	      update();
	    });
	    root.addEventListener('focusout', () => {
	      held = false;
	      update();
	    });
	    document.addEventListener('visibilitychange', update);
	    if ('IntersectionObserver' in window) {
	      new IntersectionObserver(entries => {
	        inView = entries[0].isIntersecting;
	        update();
	      }).observe(root);
	    }
	    update();
	  });
	}

	/**
	 * How steps: the staggered reveal.
	 *
	 * From lg the numbered timeline draws across and each step's dot and card
	 * appear as the line reaches them. The line and the cards are timed in CSS
	 * (src/blocks/how-steps.css, --how-step per step); this only says when to
	 * start: once the steps scroll into view. Below lg there is no timeline, so
	 * each card appears as it scrolls into view. Without IntersectionObserver, or
	 * with reduced motion, nothing is hidden at all.
	 */
	function initHowSteps() {
	  const blocks = document.querySelectorAll('[data-how-steps]');
	  if (!blocks.length) {
	    return;
	  }
	  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
	    return;
	  }
	  const wide = window.matchMedia('(min-width: 992px)');
	  blocks.forEach(block => {
	    const list = block.querySelector('.how-steps__steps');
	    const steps = block.querySelectorAll('.how-steps__step');
	    if (!list || !steps.length) {
	      return;
	    }

	    // Hidden only now that this script is running, so nothing is lost without it.
	    block.classList.add('is-armed');
	    const observer = new IntersectionObserver(entries => {
	      entries.forEach(entry => {
	        if (!entry.isIntersecting) {
	          return;
	        }
	        observer.unobserve(entry.target);
	        if (entry.target === list) {
	          block.classList.add('is-in');
	          steps.forEach(step => step.classList.add('is-in'));
	        } else {
	          entry.target.classList.add('is-in');
	        }
	      });
	    }, {
	      threshold: wide.matches ? 0.3 : 0.2,
	      rootMargin: '0px 0px -5% 0px'
	    });
	    if (wide.matches) {
	      observer.observe(list);
	    } else {
	      steps.forEach(step => observer.observe(step));
	    }
	  });
	}

	document.addEventListener('DOMContentLoaded', () => {
	  initSmoothScroll();
	  initNavToggle();
	  initNavDropdowns();
	  initSiteNav();
	  initDialogs();
	  initVideoFacades();
	  initScrollAnimate();
	  initSideTabs();
	  initTopTabs();
	  initStatsCounters();
	  initSectorFilters();
	  initProductFilters();
	  initFormFrames();
	  initPostToc();
	  initShare();
	  initPostsIndex();
	  initHomeHero();
	  initHowSteps();
	});

})();
//# sourceMappingURL=theme.js.map
