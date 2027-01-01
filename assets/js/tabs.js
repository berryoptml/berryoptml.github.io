(() => {
  const setupPagination = (panel) => {
    const list = panel.querySelector('[data-paginate-desktop], [data-paginate-mobile]');
    if (!list) return;

    const allItems = [...list.children];
    const desktopSize = Number(list.dataset.paginateDesktop) || 0;
    const mobileSize = Number(list.dataset.paginateMobile) || desktopSize;
    if (!allItems.length || (!desktopSize && !mobileSize)) return;

    const mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 720px)') : { matches: false };
    const getPageSize = () => (mobileQuery.matches ? mobileSize : desktopSize);
    let pageSize = getPageSize();
    let page = 0;

    const pager = document.createElement('div');
    pager.className = 'news-pagination';
    pager.setAttribute('role', 'navigation');
    pager.setAttribute('aria-label', 'Pages');

    const makeArrow = (direction, label) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'news-page-btn';
      button.setAttribute('aria-label', label);
      button.title = label;
      button.innerHTML = direction === 'prev'
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
      return button;
    };

    const prev = makeArrow('prev', 'Previous page');
    const status = document.createElement('span');
    status.className = 'news-page-status';
    status.setAttribute('aria-live', 'polite');
    const next = makeArrow('next', 'Next page');
    pager.append(prev, status, next);

    const render = (nextPage) => {
      if (pageSize <= 0 || allItems.length <= pageSize) {
        list.replaceChildren(...allItems);
        pager.remove();
        return;
      }
      const totalPages = Math.ceil(allItems.length / pageSize);
      page = Math.min(Math.max(0, nextPage), totalPages - 1);
      const start = page * pageSize;
      list.replaceChildren(...allItems.slice(start, start + pageSize));
      status.textContent = `${page + 1} / ${totalPages}`;
      prev.disabled = page === 0;
      next.disabled = page === totalPages - 1;
      if (!pager.isConnected) panel.append(pager);
    };

    prev.addEventListener('click', () => render(page - 1));
    next.addEventListener('click', () => render(page + 1));

    if (mobileQuery.addEventListener) {
      mobileQuery.addEventListener('change', () => {
        const firstItem = page * pageSize;
        pageSize = getPageSize();
        render(pageSize > 0 ? Math.floor(firstItem / pageSize) : 0);
      });
    }

    render(0);
  };

  const tablists = document.querySelectorAll('[data-tabs]');
  if (!tablists.length) return;

  for (const list of tablists) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panels = tabs.map((tab) => document.getElementById(tab.getAttribute('aria-controls')));
    if (!tabs.length || panels.some((panel) => !panel)) continue;

    panels.forEach(setupPagination);

    const select = (nextIndex, focus = false) => {
      tabs.forEach((tab, index) => {
        const active = index === nextIndex;
        tab.setAttribute('aria-selected', String(active));
        tab.tabIndex = active ? 0 : -1;
        panels[index].hidden = !active;
      });
      if (focus) tabs[nextIndex].focus();
    };

    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => select(index));
      tab.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          select((index + 1) % tabs.length, true);
        } else if (event.key === 'ArrowLeft') {
          event.preventDefault();
          select((index - 1 + tabs.length) % tabs.length, true);
        } else if (event.key === 'Home') {
          event.preventDefault();
          select(0, true);
        } else if (event.key === 'End') {
          event.preventDefault();
          select(tabs.length - 1, true);
        }
      });
    });
  }
})();
