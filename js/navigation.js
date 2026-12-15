(() => {
  'use strict';
  const nav = document.querySelector('.nav-main');
  if (!nav) return;

  // Keep the plain Projects link available when JavaScript is off.
  const tab = nav.querySelector('a[href="/projects.html"]').parentElement;
  tab.className = 'nav-projects';
  const sitemap = `
    <div class="project-tree">
      <div>
        <a class="project-root" href="/projects/r9.html">
          <img src="/assets/projects/singular-set.svg" alt="" width="120" height="56">
          Hypersurfaces in ℝ⁹
        </a>
        <ul>
          <li><a href="/projects/structure.html">The singular set</a></li>
          <li><a href="/projects/szekelyhidi.html">Székelyhidi’s conjecture</a></li>
          <li><a href="/projects/cones.html">Minimizing cones in ℝ⁸</a></li>
          <li><a href="/projects/foliation.html">The Simons cylinder</a></li>
          <li><a href="/projects/exceptional.html">Exceptional points</a></li>
          <li><a href="/projects/r9.html#files">Files and data</a></li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/analyticity.html">
          <img src="/assets/projects/stratum.svg" alt="" width="120" height="56">
          Analyticity of singular strata
        </a>
        <ul>
          <li><a href="/projects/analyticity.html#slices">Slice coordinates</a></li>
          <li><a href="/projects/analyticity.html#estimates">Tangential derivatives</a></li>
          <li><a href="/projects/analyticity.html#traces">Tangent cylinders</a></li>
          <li class="lean-branch"><a href="/projects/analyticity-lean.html">Lean proof map</a>
            <ul>
              <li><a href="/projects/analyticity-lean.html#analyticity">Analyticity · Theorem A</a></li>
              <li><a href="/projects/analyticity-lean.html#schauder">Schauder estimates</a></li>
            </ul>
          </li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/cylindrical.html">
          <img src="/assets/projects/accumulation.svg" alt="" width="120" height="56">
          Cylindrical singularities
        </a>
        <ul>
          <li><a href="/projects/cylindrical.html#connector">The connector</a></li>
          <li><a href="/projects/cylindrical.html#end">Control near the spine</a></li>
          <li><a href="/projects/cylindrical.html#gluing">Gluing at smaller scales</a></li>
        </ul>
      </div>
    </div>`;
  tab.innerHTML = `
    <details class="project-menu">
      <summary>Projects<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.4"/></svg></summary>
      <div class="project-panel">
        <div class="project-map-title">Project sitemap <a href="/projects.html">All projects →</a></div>
        ${sitemap}
      </div>
    </details>`;
  const projects = tab.querySelector('details');
  const resources = nav.querySelector('.resource-menu');
  const group = resources.closest('.nav-resources');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const intro = document.querySelector('.project-site .lede');
  if (intro) {
    intro.insertAdjacentHTML('afterend', `<details class="inline-sitemap">
      <summary>Project sitemap</summary>${sitemap}</details>`);
  }

  // On individual Lean steps, identify the map that contains the selection.
  function markLocation() {
    const path = location.pathname;
    const projectPage = path === '/projects.html' || path.startsWith('/projects/');
    tab.classList.toggle('in-projects', projectPage);
    const activeMap = document.querySelector('.toolbar nav a[aria-current]');
    const hash = activeMap ? activeMap.hash : location.hash;
    const here = [...nav.querySelectorAll('a')].filter(a => a.pathname === path);
    const current = here.find(a => a.hash === hash) || here.find(a => !a.hash);
    for (const link of here) {
      if (link === current) link.setAttribute('aria-current', link.hash ? 'location' : 'page');
      else link.removeAttribute('aria-current');
    }
  }

  function revealSection() {
    const section = document.getElementById(location.hash.slice(1));
    if (section?.matches('.steps details')) {
      section.open = true;
      section.scrollIntoView({block: 'start'});
    }
    markLocation();
  }
  revealSection();
  window.addEventListener('hashchange', revealSection);
  projects.addEventListener('toggle', () => {
    if (!projects.open) return;
    markLocation();
    const panel = projects.querySelector('.project-panel');
    const current = panel.querySelector('[aria-current]');
    panel.scrollTop = 0;
    if (current && current.getBoundingClientRect().bottom > panel.getBoundingClientRect().bottom) {
      panel.scrollTop = current.getBoundingClientRect().top -
        panel.getBoundingClientRect().top - panel.clientHeight / 2;
    }
  });

  // Preserve the Resources hover shortcut and keep both disclosures independent.
  group.querySelector('a').addEventListener('pointerenter', () => {
    if (hover.matches && !projects.open) resources.open = true;
  });
  group.addEventListener('pointerleave', () => {
    if (hover.matches && !group.contains(document.activeElement)) resources.open = false;
  });
  for (const menu of [resources, projects]) {
    const container = menu.parentElement;
    menu.addEventListener('toggle', () => {
      if (menu.open) (menu === resources ? projects : resources).open = false;
    });
    container.addEventListener('focusout', event => {
      if (event.relatedTarget && !container.contains(event.relatedTarget)) menu.open = false;
    });
    document.addEventListener('click', event => {
      if (!container.contains(event.target) || event.target.closest('a')) menu.open = false;
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  }
  projects.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link || link.pathname !== location.pathname || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (link.hash && link.hash === location.hash) revealSection();
    if (link.pathname.endsWith('/analyticity-lean.html')) window.scrollTo(0, 0);
  });
})();
