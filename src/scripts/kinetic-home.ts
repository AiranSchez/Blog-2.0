const $ = <T extends Element = Element>(selector: string, scope: ParentNode = document) => scope.querySelector<T>(selector);
const $$ = <T extends Element = Element>(selector: string, scope: ParentNode = document) => [...scope.querySelectorAll<T>(selector)];

/* Testimonial modal */
$$<HTMLButtonElement>('[data-testimonial-open]').forEach((button) => {
  button.addEventListener('click', () => {
    const dialog = document.getElementById(button.dataset.testimonialOpen || '');
    if (dialog instanceof HTMLDialogElement) dialog.showModal();
  });
});
$$<HTMLDialogElement>('.testimonial-modal').forEach((dialog) => {
  dialog.querySelector('[data-testimonial-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
});

/* Copy the profile snippet */
const profileCopy = $<HTMLButtonElement>('[data-profile-copy]');
profileCopy?.addEventListener('click', async () => {
  const value = profileCopy.dataset.profileCopy || '';
  try {
    await navigator.clipboard.writeText(value);
    profileCopy.textContent = profileCopy.dataset.profileCopied || 'Copied';
    window.setTimeout(() => {
      profileCopy.textContent = profileCopy.dataset.profileLabel || 'Copy';
    }, 2000);
  } catch {
    profileCopy.textContent = profileCopy.dataset.profileLabel || 'Copy';
  }
});

/* Case gallery lightbox */
const lightbox = $<HTMLDialogElement>('[data-lightbox]');
const lightboxImage = lightbox ? $<HTMLImageElement>('[data-lightbox-image]', lightbox) : null;
$$<HTMLElement>('[data-lightbox-src]').forEach((button) => {
  button.addEventListener('click', (event) => {
    if (!lightbox || !lightboxImage || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    lightboxImage.src = button.dataset.lightboxSrc || '';
    lightboxImage.alt = button.dataset.lightboxAlt || '';
    lightbox.showModal();
  });
});
lightbox?.querySelector('[data-lightbox-close]')?.addEventListener('click', () => lightbox.close());
lightbox?.addEventListener('click', (event) => {
  if (event.target === lightbox) lightbox.close();
});

/* Share link */
const shareCopy = $<HTMLButtonElement>('[data-share-copy]');
const shareStatus = $<HTMLElement>('[data-share-status]');
shareCopy?.addEventListener('click', async () => {
  const url = shareCopy.dataset.shareUrl || window.location.href;
  try {
    await navigator.clipboard.writeText(url);
    if (shareStatus) {
      shareStatus.textContent = shareStatus.dataset.shareCopied || 'Copied';
      window.setTimeout(() => { shareStatus.textContent = ''; }, 2400);
    }
  } catch {
    if (shareStatus) shareStatus.textContent = url;
  }
});

/* Episode modal */
const episodeModal = $<HTMLDialogElement>('[data-episode-modal]');
$$<HTMLElement>('[data-episode]').forEach((button) => {
  button.addEventListener('click', (event) => {
    if (!episodeModal || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const title = $('[data-modal-title]', episodeModal);
    const meta = $('[data-modal-meta]', episodeModal);
    const description = $('[data-modal-description]', episodeModal);
    const player = $('[data-modal-player]', episodeModal);
    if (title) title.textContent = button.dataset.episodeTitle || '';
    if (meta) meta.textContent = button.dataset.episodeMeta || '';
    if (description) description.textContent = button.dataset.episodeDescription || '';
    if (player && button.dataset.episodeUrl) {
      const frame = document.createElement('iframe');
      frame.src = button.dataset.episodeUrl;
      frame.width = '400';
      frame.height = '250';
      frame.loading = 'lazy';
      frame.title = button.dataset.episodeTitle || 'La Techtulia';
      player.replaceChildren(frame);
    }
    episodeModal.showModal();
  });
});
episodeModal?.addEventListener('close', () => {
  episodeModal.querySelector('[data-modal-player]')?.replaceChildren();
});
episodeModal?.addEventListener('click', (event) => {
  const panel = $('.modal__panel', episodeModal);
  if (!panel) return;
  const bounds = panel.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) episodeModal.close();
});
$$('[data-modal-close]').forEach((button) => {
  button.addEventListener('click', () => button.closest('dialog')?.close());
});
