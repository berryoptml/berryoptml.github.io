// Edit assets/data/news.json; both pages use the same entries, newest first.
(async () => {
  const containers = document.querySelectorAll('[data-news-limit]');
  if (!containers.length) return;
  try {
    const response = await fetch('assets/data/news.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('News unavailable');
    const entries = await response.json();
    if (!Array.isArray(entries) || entries.some(entry => !['date', 'lead', 'title', 'event', 'link', 'suffix'].every(key => typeof entry[key] === 'string'))) throw new Error('Invalid news entries');
    for (const container of containers) {
      const limit = container.dataset.newsLimit === 'all' ? entries.length : Number(container.dataset.newsLimit);
      const inline = container.dataset.newsFormat === 'inline';
      const desktopPageSize = Number(container.dataset.newsPageSize) || 0;
      const mobilePageSize = Number(container.dataset.newsPageSizeMobile) || desktopPageSize;
      const items = entries.slice(0, limit);

      const renderList = (slice) => {
        const list = document.createElement('ul');
        list.className = 'news-list';
        for (const entry of slice) {
          const row = document.createElement('li');
          const date = document.createElement('span');
          date.className = 'news-date';
          const compactDate = entry.date.match(/^([A-Za-z]+).*\b(\d{4})$/);
          date.textContent = inline && compactDate
            ? `${compactDate[1].slice(0, 3)} ${compactDate[2]}`
            : entry.date;
          const url = entry.link ? new URL(entry.link, location.href) : null;
          if (url && !['http:', 'https:'].includes(url.protocol)) throw new Error('Unsupported news link');
          const description = document.createElement('span');
          const title = document.createElement('strong');
          title.textContent = entry.title;
          description.append(entry.lead);
          if (url && entry.linkTarget === 'title') {
            const link = document.createElement('a');
            link.href = url.href;
            if (url.origin !== location.origin) {
              link.target = '_blank';
              link.rel = 'noopener noreferrer';
            }
            link.append(title);
            description.append(link);
          } else {
            description.append(title);
          }
          if (entry.event) {
            description.append(' at the ');
            if (url && entry.linkTarget !== 'title') {
              const link = document.createElement('a');
              link.href = url.href;
              if (url.origin !== location.origin) {
                link.target = '_blank';
                link.rel = 'noopener noreferrer';
              }
              link.textContent = entry.event;
              description.append(link);
            } else {
              description.append(entry.event);
            }
          }
          description.append(entry.suffix);
          row.append(date, description);
          list.append(row);
        }
        return list;
      };

      if (desktopPageSize > 0 || mobilePageSize > 0) {
        const mobileQuery = window.matchMedia ? window.matchMedia('(max-width: 720px)') : { matches: false };
        const getPageSize = () => (mobileQuery.matches ? mobilePageSize : desktopPageSize);
        let pageSize = getPageSize();
        let page = 0;

        const pager = document.createElement('div');
        pager.className = 'news-pagination';
        pager.setAttribute('role', 'navigation');
        pager.setAttribute('aria-label', 'News pages');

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

        const renderPage = (nextPage) => {
          if (pageSize <= 0 || items.length <= pageSize) {
            container.replaceChildren(renderList(items));
            return;
          }
          const totalPages = Math.ceil(items.length / pageSize);
          page = Math.min(Math.max(0, nextPage), totalPages - 1);
          const start = page * pageSize;
          const list = renderList(items.slice(start, start + pageSize));
          status.textContent = `${page + 1} / ${totalPages}`;
          prev.disabled = page === 0;
          next.disabled = page === totalPages - 1;
          container.replaceChildren(list, pager);
        };

        prev.addEventListener('click', () => renderPage(page - 1));
        next.addEventListener('click', () => renderPage(page + 1));

        if (mobileQuery.addEventListener) {
          mobileQuery.addEventListener('change', () => {
            const firstItem = page * pageSize;
            pageSize = getPageSize();
            renderPage(pageSize > 0 ? Math.floor(firstItem / pageSize) : 0);
          });
        }

        pager.append(prev, status, next);
        renderPage(0);
      } else {
        container.replaceChildren(renderList(items));
      }
    }
  } catch (error) {
    // Keep the readable HTML fallback if loading fails or JavaScript is disabled.
    console.warn('Showing saved news entries:', error.message);
  }
})();
