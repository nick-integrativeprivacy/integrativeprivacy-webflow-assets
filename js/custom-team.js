(() => {
  function onReady(callback) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', callback, { once: true });
    } else {
      callback();
    }
  }

  function initTeamInteractions(root = document) {
    const container = root.querySelector('.team-grid-container');
    if (!container || container.dataset.teamInteractionsBound === 'true') return;

    const cards = Array.from(container.querySelectorAll('.team-card'));
    const detailsPanel = container.querySelector('.team-details-panel');
    const closeButtons = Array.from(container.querySelectorAll('.team-details-close'));
    const detailViews = Array.from(container.querySelectorAll('.team-member-details'));

    if (cards.length === 0 || !detailsPanel || detailViews.length === 0) return;

    cards.forEach((card, index) => {
      const existingId = card.getAttribute('data-member') || detailViews[index]?.getAttribute('data-member');
      const memberId = existingId || `team-member-${index}`;

      card.setAttribute('data-member', memberId);
      card.setAttribute('role', card.getAttribute('role') || 'button');
      card.setAttribute('tabindex', card.getAttribute('tabindex') || '0');
      card.setAttribute('aria-expanded', card.getAttribute('aria-expanded') || 'false');

      if (detailViews[index] && !detailViews[index].getAttribute('data-member')) {
        detailViews[index].setAttribute('data-member', memberId);
      }
    });

    container.dataset.teamInteractionsBound = 'true';

    let activeMember = null;
    let isTransitioning = false;

    function getDetailView(memberId) {
      return detailViews.find(view => view.getAttribute('data-member') === memberId);
    }

    function setCardState(activeCard) {
      cards.forEach(card => {
        const isActive = card === activeCard;
        card.classList.toggle('active', isActive);
        card.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      });
    }

    function closeDetails() {
      if (isTransitioning) return;
      isTransitioning = true;

      setCardState(null);
      detailsPanel.classList.remove('open');

      if (activeMember) {
        const activeView = getDetailView(activeMember);
        if (activeView) activeView.classList.remove('visible');
      }

      setTimeout(() => {
        detailViews.forEach(view => {
          view.classList.remove('show');
        });
        activeMember = null;
        isTransitioning = false;
      }, 500);
    }

    function showDetails(memberId, clickedCard) {
      if (isTransitioning) return;

      if (activeMember === memberId) {
        closeDetails();
        return;
      }

      isTransitioning = true;
      setCardState(clickedCard);

      const nextView = getDetailView(memberId);
      if (!nextView) {
        isTransitioning = false;
        return;
      }

      if (!activeMember) {
        nextView.classList.add('show');
        void nextView.offsetWidth;
        detailsPanel.classList.add('open');
        nextView.classList.add('visible');
        activeMember = memberId;
        isTransitioning = false;
        return;
      }

      const currentView = getDetailView(activeMember);
      if (currentView) currentView.classList.remove('visible');

      setTimeout(() => {
        if (currentView) currentView.classList.remove('show');

        nextView.classList.add('show');
        void nextView.offsetWidth;
        nextView.classList.add('visible');
        activeMember = memberId;
        isTransitioning = false;
      }, 200);
    }

    cards.forEach(card => {
      const memberId = card.getAttribute('data-member');
      if (!memberId) return;

      card.addEventListener('click', () => {
        showDetails(memberId, card);
      });

      card.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        showDetails(memberId, card);
      });
    });

    closeButtons.forEach(button => {
      button.addEventListener('click', event => {
        event.stopPropagation();
        closeDetails();
      });
    });
  }

  window.initTeamInteractions = initTeamInteractions;

  document.addEventListener('team:rendered', () => {
    const container = document.querySelector('.team-grid-container');
    if (container) delete container.dataset.teamInteractionsBound;
    initTeamInteractions();
  });

  onReady(() => initTeamInteractions());
})();
