(() => {
  'use strict';
  const nav = document.querySelector('.nav-main');
  if (!nav) return;

  // Keep the plain Projects link available when JavaScript is off.
  const tab = nav.querySelector('a[href="/projects.html"]').parentElement;
  tab.className = 'nav-projects';
  const sitemap = `
    <a class="project-topic" href="/projects.html#cylindrical-singularities">Cylindrical singularities <span aria-hidden="true">→</span></a>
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
          <li class="subproject-branch"><a href="/projects/analyticity-lean.html">Lean proof map</a>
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
          Accumulating singularities
        </a>
        <ul>
          <li><a href="/projects/cylindrical.html#connector">The connector</a></li>
          <li><a href="/projects/cylindrical.html#end">Control near the spine</a></li>
          <li><a href="/projects/cylindrical.html#gluing">Gluing at smaller scales</a></li>
        </ul>
      </div>
    </div>
    <a class="project-topic" href="/projects.html#anisotropic-minimal-surfaces">Anisotropic minimal surfaces <span aria-hidden="true">→</span></a>
    <div class="project-tree">
      <div>
        <a class="project-root" href="/projects/anisotropic-removability.html">
          <img src="/assets/projects/removability-count.svg" alt="" width="120" height="56">
          Removable singularities
        </a>
        <ul>
          <li><a href="/projects/anisotropic-removability.html#weights">Sheet separation as a weight</a></li>
          <li><a href="/projects/anisotropic-removability.html#stable">Removal under stability</a></li>
          <li><a href="/projects/anisotropic-removability.html#finite-genus">Removal under finite genus</a></li>
          <li><a href="/projects/anisotropic-removability.html#simon-smith">Simon–Smith limits</a></li>
          <li><a href="/projects/anisotropic-removability.html#widths">Realization of all widths</a></li>
          <li class="subproject-branch"><a href="/projects/anisotropic-removability-lean.html">Lean proof map</a>
            <ul>
              <li><a href="/projects/anisotropic-removability-lean.html#stability">Stability · Theorem 1.1</a></li>
              <li><a href="/projects/anisotropic-removability-lean.html#finite-genus">Finite genus · Theorem 1.2</a></li>
            </ul>
          </li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/anisotropic-weyl.html">
          <img src="/assets/projects/weyl-planes.svg" alt="" width="120" height="56">
          The anisotropic Weyl law
        </a>
        <ul>
          <li><a href="/projects/anisotropic-weyl.html#weyl-law">The Weyl law</a></li>
          <li><a href="/projects/anisotropic-weyl.html#realization">Smooth realization</a></li>
          <li><a href="/projects/anisotropic-weyl.html#equidistribution">Grassmannian equidistribution</a></li>
          <li><a href="/cube-to-slab.html">Cube-to-slab model</a></li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/anisotropic-genus.html">
          <img src="/assets/projects/genus-loops.svg" alt="" width="120" height="56">
          Min–max with genus bound
        </a>
        <ul>
          <li><a href="/projects/anisotropic-genus.html#replacements">Replacements in annuli</a></li>
          <li><a href="/projects/anisotropic-genus.html#removability">Removing the last singularity</a></li>
          <li><a href="/projects/anisotropic-genus.html#lifting">Lifting closed curves</a></li>
          <li><a href="/projects/anisotropic-genus.html#theorem-2-6">Optimal genus bound</a></li>
        </ul>
      </div>
    </div>
    <a class="project-topic" href="/projects.html#diffuse-approximations">Diffuse approximations <span aria-hidden="true">→</span></a>
    <div class="project-tree">
      <div>
        <a class="project-root" href="/projects/geodesic-limits.html">
          <img src="/assets/projects/geodesic-pairing.svg" alt="" width="120" height="56">
          Geodesic limits
        </a>
        <ul>
          <li><a href="/projects/geodesic-limits.html#discrepancy">Discrepancy estimate</a></li>
          <li><a href="/projects/geodesic-limits.html#turning">Turning near vortex cores</a></li>
          <li><a href="/projects/geodesic-limits.html#pairing">Opposite directions at a vertex</a></li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/excess-decay.html">
          <img src="/assets/projects/excess-slices.svg" alt="" width="120" height="56">
          Decay of excess
        </a>
        <ul>
          <li><a href="/projects/excess-decay.html#tilt-decay">Tilt-excess decay</a></li>
          <li><a href="/projects/excess-decay.html#blow-down">Uniqueness of the blow-down</a></li>
          <li><a href="/projects/excess-decay.html#rigidity">Two-dimensional rigidity</a></li>
        </ul>
      </div>
      <div>
        <a class="project-root" href="/projects/vortex-stability.html">
          <img src="/assets/projects/vortex-zeros.svg" alt="" width="120" height="56">
          Vortex stability
        </a>
        <ul>
          <li><a href="/projects/vortex-stability.html#weights">Weights near vortex zeros</a></li>
          <li class="subproject-branch"><a href="/projects/vortex-stability/weighted-inequalities.html">Weighted inequalities</a>
            <ul>
              <li><a href="/projects/vortex-stability/weighted-inequalities.html#poincare">Weighted Poincaré inequality</a></li>
              <li><a href="/projects/vortex-stability/weighted-inequalities.html#comparison">Hodge comparison</a></li>
            </ul>
          </li>
          <li><a href="/projects/vortex-stability.html#selection">The selection principle</a></li>
          <li><a href="/projects/vortex-stability.html#stability">Quadratic stability</a></li>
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
  const indexTitle = document.querySelector('.project-site h1');
  if (indexTitle) {
    indexTitle.insertAdjacentHTML('afterend', `<details class="inline-sitemap">
      <summary>Project sitemap</summary>${sitemap}</details>`);

    // Both topic links and existing paper bookmarks should open their group.
    function revealGroup() {
      const target = document.getElementById(location.hash.slice(1));
      const group = target?.closest('.project-group');
      if (group && !group.open) {
        group.open = true;
        target.scrollIntoView();
      }
    }
    revealGroup();
    window.addEventListener('hashchange', revealGroup);
    document.addEventListener('click', event => {
      const link = event.target.closest('a.project-topic');
      if (link && link.hash === location.hash) revealGroup();
    });
  }

  // On smaller screens, keep the paper titles in view and let readers unfold their links.
  for (const root of document.querySelectorAll('.project-tree .project-root')) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'branch-toggle';
    toggle.setAttribute('aria-label', 'Links for ' + root.textContent.trim());
    toggle.setAttribute('aria-expanded', 'false');
    toggle.addEventListener('click', () => {
      toggle.setAttribute('aria-expanded', toggle.getAttribute('aria-expanded') !== 'true');
    });
    root.after(toggle);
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

  markLocation();
  window.addEventListener('hashchange', markLocation);
  projects.addEventListener('toggle', () => {
    if (!projects.open) return;
    markLocation();
    const panel = projects.querySelector('.project-panel');
    const current = panel.querySelector('[aria-current]');
    current?.closest('.project-tree > div')?.querySelector('.branch-toggle').setAttribute('aria-expanded', 'true');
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
    if (link.pathname.endsWith('-lean.html')) window.scrollTo(0, 0);
  });
})();
