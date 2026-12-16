import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle } from '~/components/ui/dialog';

export interface ClusterImage {
	url: string;
	name?: string;
}

/** WhatsApp-style image grid for message bubbles, with a click-to-view lightbox */
export const ImageCluster = ({ images }: { images: ClusterImage[] }) => {
	const [viewerIndex, setViewerIndex] = useState<number | null>(null);
	const isOpen = viewerIndex !== null;

	useEffect(() => {
		if (!isOpen || images.length <= 1) return;
		const onKey = (e: KeyboardEvent) => {
			if (e.key === 'ArrowLeft') setViewerIndex((i) => (i === null ? null : (i - 1 + images.length) % images.length));
			if (e.key === 'ArrowRight') setViewerIndex((i) => (i === null ? null : (i + 1) % images.length));
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [isOpen, images.length]);

	if (!images.length) return null;

	const visible = images.slice(0, 4);
	const extra = images.length - 4;
	const active = viewerIndex !== null ? images[viewerIndex] : null;

	return (
		<>
			{images.length === 1 ? (
				<button type='button' onClick={() => setViewerIndex(0)} className='block overflow-hidden rounded-lg focus:outline-none focus:ring-2 focus:ring-[#641368]'>
					<img src={images[0].url} alt={images[0].name || 'Attachment'} className='max-h-[240px] w-auto max-w-[260px] rounded-lg object-cover transition-opacity hover:opacity-95' />
				</button>
			) : (
				<div className='grid w-[260px] max-w-full grid-cols-2 gap-1 overflow-hidden rounded-lg'>
					{visible.map((img, index) => {
						const spanTwo = images.length === 3 && index === 0;
						const showExtra = index === 3 && extra > 0;
						return (
							<button
								key={`${img.url}-${index}`}
								type='button'
								onClick={() => setViewerIndex(index)}
								aria-label={img.name || `View photo ${index + 1}`}
								className={`relative overflow-hidden rounded-md bg-black/5 focus:outline-none focus:ring-2 focus:ring-[#641368] ${
									spanTwo ? 'col-span-2 h-32' : 'aspect-square'
								}`}
							>
								<img src={img.url} alt={img.name || `Attachment ${index + 1}`} className='h-full w-full object-cover transition-transform hover:scale-[1.02]' />
								{showExtra && (
									<span className='absolute inset-0 flex items-center justify-center bg-black/55 text-lg font-semibold text-white'>
										+{extra}
									</span>
								)}
							</button>
						);
					})}
				</div>
			)}

			<Dialog open={isOpen} onOpenChange={(open) => !open && setViewerIndex(null)}>
				<DialogContent className='flex max-h-[92dvh] w-[calc(100vw-1rem)] max-w-3xl flex-col gap-3 overflow-hidden rounded-2xl border-gray-800 bg-gray-950 p-4 text-white'>
					<div className='flex items-center justify-between gap-3 pr-8'>
						<DialogTitle className='truncate text-sm font-medium text-gray-200'>
							{images.length > 1 && viewerIndex !== null ? `${viewerIndex + 1} / ${images.length} · ` : ''}
							{active?.name || 'Photo'}
						</DialogTitle>
						{active && (
							<a
								href={active.url}
								target='_blank'
								rel='noopener noreferrer'
								className='flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs text-gray-300 hover:bg-white/10 hover:text-white'
							>
								<ExternalLink className='h-3.5 w-3.5' />
								Open
							</a>
						)}
					</div>

					{active && (
						<div className='relative flex min-h-[240px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-black'>
							<img src={active.url} alt={active.name || 'Photo'} className='max-h-[72dvh] w-full object-contain' />
							{images.length > 1 && viewerIndex !== null && (
								<>
									<button
										type='button'
										aria-label='Previous photo'
										onClick={() => setViewerIndex((viewerIndex - 1 + images.length) % images.length)}
										className='absolute left-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80'
									>
										<ChevronLeft className='h-5 w-5' />
									</button>
									<button
										type='button'
										aria-label='Next photo'
										onClick={() => setViewerIndex((viewerIndex + 1) % images.length)}
										className='absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80'
									>
										<ChevronRight className='h-5 w-5' />
									</button>
								</>
							)}
						</div>
					)}
				</DialogContent>
			</Dialog>
		</>
	);
};
