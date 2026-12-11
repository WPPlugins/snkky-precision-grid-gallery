/** Precision Grid — Frontend script (lightbox). */
( function() {
	'use strict';

	const i18n =
		window.wp && window.wp.i18n
			? window.wp.i18n
			: { __: function( text ) { return text; } };

	/**
	 * Make all grid images keyboard-focusable at runtime (not in save()) so the
	 * saved markup stays unchanged and existing blocks pass apiVersion 3 validation.
	 */
	function makeImagesFocusable() {
		const imgs = document.querySelectorAll( '[class*="precision-grid-ratio-"] figure img' );
		for ( let i = 0; i < imgs.length; i++ ) {
			imgs[ i ].setAttribute( 'tabindex', '0' );
		}
	}

	function initGalleryModal() {
		const modal = document.createElement( 'div' );
		modal.className = 'precision-grid-modal';
		modal.setAttribute( 'role', 'dialog' );
		modal.setAttribute( 'aria-modal', 'true' );
		modal.setAttribute( 'aria-label', i18n.__( 'Image lightbox', 'snkky-precision-grid-gallery' ) );
		modal.innerHTML =
			'<button type="button" class="precision-grid-modal__close" aria-label="' +
			i18n.__( 'Close lightbox', 'snkky-precision-grid-gallery' ) + '\">&times;</button>' +
			'<button type="button" class="precision-grid-modal__prev" aria-label="' +
			i18n.__( 'Previous image', 'snkky-precision-grid-gallery' ) + '\">&lsaquo;</button>' +
			'<button type="button" class="precision-grid-modal__next" aria-label="' +
			i18n.__( 'Next image', 'snkky-precision-grid-gallery' ) + '\">&rsaquo;</button>' +
			'<span class="precision-grid-modal__counter" aria-live="polite"></span>' +
			'<img class="precision-grid-modal__content" src="" alt="">';
		document.body.appendChild( modal );

		const modalImg = modal.querySelector( '.precision-grid-modal__content' );
		const closeBtn = modal.querySelector( '.precision-grid-modal__close' );
		const prevBtn = modal.querySelector( '.precision-grid-modal__prev' );
		const nextBtn = modal.querySelector( '.precision-grid-modal__next' );
		const counter = modal.querySelector( '.precision-grid-modal__counter' );

		let galleryImgs = [];
		let currentIndex = 0;
		let lastFocused = null;

		const showImage = function( index ) {
			if ( galleryImgs.length === 0 ) {
				return;
			}

			currentIndex = ( index + galleryImgs.length ) % galleryImgs.length;
			const img = galleryImgs[ currentIndex ];
			modalImg.src = img.src || img.currentSrc || '';
			modalImg.alt = img.alt || '';
			counter.textContent = ( currentIndex + 1 ) + ' / ' + galleryImgs.length;
		};

		const openModal = function( targetImg ) {
			const container = targetImg.closest( '[class*="precision-grid-ratio-"]' );
			galleryImgs = Array.prototype.slice.call( container.querySelectorAll( 'figure img' ) );
			const index = galleryImgs.indexOf( targetImg );
			lastFocused = targetImg;
			modal.classList.add( 'is-active' );
			showImage( index === -1 ? 0 : index );
			closeBtn.focus();
		};

		document.addEventListener( 'click', function( e ) {
			const targetImg =
				e.target &&
				e.target.closest &&
				e.target.closest( '[class*="precision-grid-ratio-"] > figure img' );

			if ( targetImg ) {
				openModal( targetImg );
			}
		} );

		// Open the lightbox on keyboard activation (Enter / Space) of a focused grid image.
		document.addEventListener( 'keydown', function( e ) {
			if ( 'Enter' !== e.key && ' ' !== e.key && 'Spacebar' !== e.key ) {
				return;
			}
			if ( modal.classList.contains( 'is-active' ) ) {
				return;
			}
			const targetImg =
				e.target &&
				e.target.closest &&
				e.target.closest( '[class*="precision-grid-ratio-"] > figure img' );
			if ( targetImg ) {
				e.preventDefault();
				openModal( targetImg );
			}
		} );

		const closeModal = function() {
			modal.classList.remove( 'is-active' );
			if ( lastFocused && document.contains( lastFocused ) && typeof lastFocused.focus === 'function' ) {
				lastFocused.focus();
			}
		};

		closeBtn.addEventListener( 'click', closeModal );

		// Focus trap: keep Tab / Shift+Tab cycling inside the modal.
		modal.addEventListener( 'keydown', function( e ) {
			if ( 'Tab' !== e.key ) {
				return;
			}
			const focusable = [ closeBtn, prevBtn, nextBtn ];
			const first = focusable[ 0 ];
			const last = focusable[ focusable.length - 1 ];
			if ( e.shiftKey && document.activeElement === first ) {
				e.preventDefault();
				last.focus();
			} else if ( ! e.shiftKey && document.activeElement === last ) {
				e.preventDefault();
				first.focus();
			}
		} );

		document.addEventListener( 'keydown', function( e ) {
			if ( ! modal.classList.contains( 'is-active' ) ) {
				return;
			}

			if ( 'Escape' === e.key ) {
				closeModal();
			} else if ( 'ArrowLeft' === e.key ) {
				showImage( currentIndex - 1 );
			} else if ( 'ArrowRight' === e.key ) {
				showImage( currentIndex + 1 );
			}
		} );

		prevBtn.addEventListener( 'click', function() {
			showImage( currentIndex - 1 );
		} );

		nextBtn.addEventListener( 'click', function() {
			showImage( currentIndex + 1 );
		} );

		// Swipe: a horizontal swipe of at least 40px, dominant over vertical movement, switches the image.
		let touchStartX = 0;
		let touchStartY = 0;

		modal.addEventListener(
			'touchstart',
			function( e ) {
				touchStartX = e.changedTouches[ 0 ].clientX;
				touchStartY = e.changedTouches[ 0 ].clientY;
			},
			{ passive: true }
		);

		modal.addEventListener(
			'touchend',
			function( e ) {
				if ( galleryImgs.length < 2 ) {
					return;
				}

				const deltaX = e.changedTouches[ 0 ].clientX - touchStartX;
				const deltaY = e.changedTouches[ 0 ].clientY - touchStartY;

				if ( Math.abs( deltaX ) < 40 || Math.abs( deltaX ) < Math.abs( deltaY ) ) {
					return;
				}

				showImage( currentIndex + ( deltaX < 0 ? 1 : -1 ) );
			},
			{ passive: true }
		);

		modal.addEventListener( 'click', function( e ) {
			if ( e.target === modal ) {
				closeModal();
			}
		} );
	}

	function onReady() {
		// Only build the modal when a grid exists, so pages without a Precision Grid block (unconditional enqueue) do not carry a hidden dialog in the DOM.
		if ( document.querySelector( '[class*="precision-grid-ratio-"]' ) ) {
			makeImagesFocusable();
			initGalleryModal();
		}
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', onReady );
	} else {
		onReady();
	}
} )();
