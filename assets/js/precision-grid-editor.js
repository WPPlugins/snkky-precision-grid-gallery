/** Precision Grid — Block editor script. */
( function( wp ) {
	'use strict';

	const { registerBlockType } = wp.blocks;
	const { InspectorControls, useBlockProps } = wp.blockEditor;
	const { PanelBody, SelectControl, RangeControl, ToggleControl, BaseControl } = wp.components;
	const { Fragment, createElement: el } = wp.element;
	const { useDispatch } = wp.data;
	const { MediaUpload } = wp.mediaUtils;
	const __ = wp.i18n.__;

	const MAX_IMAGES = 20;

	// Core blocks with wildcard `from` transforms; hidden from the "Transform to"
	// menu for this block by hideUnwantedTransforms() below.
	const HIDDEN_TRANSFORM_TARGETS = [ 'core/group', 'core/columns', 'core/details' ];

	function ColumnsField( props ) {
		const { value, onChange } = props;
		return el(
			BaseControl,
			{
		label: __( 'Columns', 'snkky-precision-grid-gallery' ),
				className: 'precision-grid-columns',
			},
			el(
				SelectControl,
				{
					value: String( value ),
					options: [ 1, 2, 3, 4, 5, 6 ].map( ( n ) => ( {
						label: String( n ),
						value: String( n ),
					} ) ),
					onChange: ( v ) => onChange( parseInt( v, 10 ) ),
				}
			)
		);
	}

	function ImageCell( props ) {
		const { image, onRemove } = props;
		return el(
			'figure',
			{ className: 'precision-grid-image' },
			el( 'img', { src: image.url, alt: image.alt || '' } ),
			el(
				'button',
				{
					type: 'button',
					className: 'precision-grid-image__remove',
			'aria-label': __( 'Remove image', 'snkky-precision-grid-gallery' ),
					onClick: onRemove,
				},
				'×'
			)
		);
	}

	/**
	 * Hide Group / Columns / Details from the "Transform to" menu for this block
	 * (they declare wildcard `from` transforms and would otherwise appear for
	 * every block). Wraps the block-editor store's getBlockTransformItems
	 * selector — the single seam for the switcher and command palette;
	 * defensive, idempotent, and only filters when the source block is
	 * precision-grid/gallery.
	 */
	function hideUnwantedTransforms() {
		try {
			if ( ! wp.data || 'function' !== typeof wp.data.select ) {
				return;
			}

			const selectors = wp.data.select( 'core/block-editor' );

			if ( ! selectors || 'function' !== typeof selectors.getBlockTransformItems ) {
				return;
			}

			const original = selectors.getBlockTransformItems;

			// Idempotency guard: do not wrap an already-wrapped selector.
			if ( original.__precisionGridTransformFilter ) {
				return;
			}

			selectors.getBlockTransformItems = function( ...args ) {
				const items = original( ...args );

				if ( ! Array.isArray( items ) ) {
					return items;
				}

				const blocks = args[ 0 ];
				const normalized = Array.isArray( blocks ) ? blocks : [ blocks ];

				const isGallery = normalized.some(
					( block ) => block && 'precision-grid/gallery' === block.name
				);

				if ( ! isGallery ) {
					return items;
				}

				return items.filter(
					( item ) => ! item || -1 === HIDDEN_TRANSFORM_TARGETS.indexOf( item.name )
				);
			};

			selectors.getBlockTransformItems.__precisionGridTransformFilter = true;
		} catch ( error ) {
			// Never break block registration if the store shape is unexpected; the transform menu keeps its default behavior.
		}
	}

	// Client-side registration must carry full metadata (title is hard-required): this core does not bootstrap block.json into the client registry.
	registerBlockType( 'precision-grid/gallery', {
		title: 'SNKKY Precision Grid Gallery',
		icon: 'grid-view',
		category: 'media',
		apiVersion: 3,

		attributes: {
			images: {
				type: 'array',
				default: [],
			},

			columns: {
				type: 'number',
				default: 3,
			},

			aspectRatio: {
				type: 'string',
				default: '3x2',
			},

			gap: {
				type: 'number',
				default: 16,
			},

			mobileStack: {
				type: 'boolean',
				default: false,
			},
		},

		example: {
			attributes: {
				columns: 2,
				images: [
					{ id: 0, url: 'https://s.w.org/images/core/5.3/Glacial_lakes%2C_Bhutan.jpg', alt: '' },
					{ id: 0, url: 'https://s.w.org/images/core/5.3/Sediment_off_the_Yucatan_Peninsula.jpg', alt: '' }
				]
			}
		},
		edit( props ) {
			const { attributes, setAttributes } = props;
			const { images, columns, aspectRatio, gap, mobileStack } = attributes;
			const blockProps = useBlockProps();

			const { createNotice } = useDispatch( 'core/notices' );

			function handleSelect( selection ) {
				const incoming = ( Array.isArray( selection ) ? selection : [ selection ] ).map(
					( media ) => ( {
						id: media.id || 0,
						url: ( media.sizes && media.sizes.large && media.sizes.large.url ) || media.url,
						alt: media.alt || '',
						caption: media.caption || '',
					} )
				);

				let next = images.concat( incoming );
				if ( next.length > MAX_IMAGES ) {
					next = next.slice( 0, MAX_IMAGES );
					createNotice(
						'info',
				__( 'The grid can hold a maximum of 20 images. Extra images were not added.', 'snkky-precision-grid-gallery' )
					);
				}
				setAttributes( { images: next } );
			}

			function handleRemove( index ) {
				const next = images.slice();
				next.splice( index, 1 );
				setAttributes( { images: next } );
			}

			return el(
				Fragment,
				{},
				el(
					InspectorControls,
					{},
					el(
						PanelBody,
						{ title: __( 'Grid Settings', 'precision-grid' ), initialOpen: true },
						el(
							ColumnsField,
							{
								value: columns,
								onChange: ( v ) => setAttributes( { columns: v } ),
							}
						),
						el(
							ToggleControl,
							{
								label: __( 'Stack Vertically on Mobile', 'precision-grid' ),
								checked: mobileStack,
								onChange: ( v ) => setAttributes( { mobileStack: v } ),
							}
						),
						el(
							RangeControl,
							{
								label: __( 'Spacing', 'precision-grid' ),
								value: gap,
								onChange: ( v ) => setAttributes( { gap: v } ),
								min: 0,
								max: 100,
							}
						)
					),
					el(
						PanelBody,
						{ title: __( 'Image Settings', 'precision-grid' ), initialOpen: true },
						el(
							SelectControl,
							{
								label: __( 'Aspect Ratio', 'precision-grid' ),
								className: 'precision-grid-aspect-ratio',
								value: aspectRatio,
								options: [
									{ label: '16 : 9', value: '16x9' },
									{ label: '5 : 3', value: '5x3' },
									{ label: '3 : 2', value: '3x2' },
									{ label: '4 : 3', value: '4x3' },
									{ label: __( '1 : 1 (Square)', 'precision-grid' ), value: '1x1' },
									{ label: '4 : 5', value: '4x5' },
									{ label: '3 : 4', value: '3x4' },
								],
								onChange: ( v ) => setAttributes( { aspectRatio: v } ),
							}
						)
					)
				),
				el(
					'div',
					{
						...blockProps,
						className:
							( blockProps.className ? blockProps.className + ' ' : '' ) +
							'precision-grid-container precision-grid-cols-' + columns +
							' precision-grid-ratio-' + aspectRatio,
						style: { ...blockProps.style, display: 'grid', gap: gap + 'px' },
					},
					images.map( ( image, index ) =>
						el( ImageCell, {
							key: image.id || index,
							image: image,
							onRemove: () => handleRemove( index ),
						} )
					),
					el(
						MediaUpload,
						{
							multiple: true,
							allowedTypes: [ 'image' ],
							value: [],
							onSelect: handleSelect,
							render: ( { open } ) =>
								el(
									'button',
									{
										type: 'button',
										className: 'precision-grid-add-image',
										onClick: open,
									},
									el( 'span', { className: 'precision-grid-add-image__icon', 'aria-hidden': 'true' }, '+' ),
									el( 'span', { className: 'precision-grid-add-image__label' }, __( 'Add image', 'precision-grid' ) )
								),
						}
					)
				)
			);
		},
		save( props ) {
			const { attributes } = props;
			const { images, aspectRatio, gap, mobileStack } = attributes;
			const columns = Number( attributes.columns );
			const blockProps = useBlockProps.save();

			const containerProps = {
				...blockProps,
				className:
					( blockProps.className ? blockProps.className + ' ' : '' ) +
					'precision-grid-container precision-grid-cols-' + columns + ' precision-grid-ratio-' + aspectRatio +
					( true === mobileStack ? ' precision-grid-mobile-stack' : '' ),
				style: {
					...blockProps.style,
					display: 'grid',
					gap: gap + 'px',
				},
			};

			return el(
				'div',
				containerProps,
				images.map( ( image, index ) =>
					el(
						'figure',
						{ key: image.id || index, className: 'wp-block-image' },
						el( 'img', { src: image.url, alt: image.alt || '' } )
					)
				)
			);
		},
	} );

	hideUnwantedTransforms();
} )( window.wp );