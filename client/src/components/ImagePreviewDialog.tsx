import { LoaderCircle, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MdSend } from 'react-icons/md';
import { ChatComposer, composerActionClass } from '~/components/chat-composer';
import { Dialog, DialogContent, DialogTitle } from '~/components/ui/dialog';

export interface StagedImage {
	id: string;
	file: File;
	preview: string;
}

interface ImagePreviewDialogProps {
	images: StagedImage[];
	maxImages: number;
	caption: string;
	sending: boolean;
	onCaptionChange: (value: string) => void;
	onAddMore: () => void;
	onRemove: (id: string) => void;
	onClose: () => void;
	onSend: () => void;
}

/** Full-size preview for staged photos before sending, with add/remove controls and a caption box */
export const ImagePreviewDialog = ({
	images,
	maxImages,
	caption,
	sending,
	onCaptionChange,
	onAddMore,
	onRemove,
	onClose,
	onSend,
}: ImagePreviewDialogProps) => {
	const [activeIndex, setActiveIndex] = useState(0);

	useEffect(() => {
		if (images.length === 0) setActiveIndex(0);
		else if (activeIndex >= images.length) setActiveIndex(images.length - 1);
	}, [images.length, activeIndex]);

	const active = images[Math.min(activeIndex, Math.max(0, images.length - 1))];

	return (
		<Dialog
			open={images.length > 0}
			onOpenChange={(open) => {
				if (!open && !sending) onClose();
			}}
		>
			<DialogContent className='flex max-h-[92dvh] w-[calc(100vw-1rem)] max-w-2xl flex-col gap-3 overflow-hidden rounded-2xl border-purple-100 bg-white p-4 sm:p-5'>
				<div className='flex items-center justify-between pr-8'>
					<DialogTitle className='truncate text-base font-semibold text-gray-900'>
						{images.length > 1 ? `Send ${images.length} photos (${activeIndex + 1}/${images.length})` : active?.file.name || 'Send photo'}
					</DialogTitle>
				</div>

				{/* Large active photo */}
				{active && (
					<div className='relative flex min-h-[200px] flex-1 items-center justify-center overflow-hidden rounded-xl bg-gray-950'>
						<img src={active.preview} alt={active.file.name || 'Preview'} className='max-h-[46dvh] w-full object-contain' />
					</div>
				)}

				{/* Thumbnail strip: switch active photo, remove, or add more */}
				<div className='flex items-center gap-2 overflow-x-auto py-1 [scrollbar-width:thin]'>
					{images.map((img, index) => {
						const isActive = index === activeIndex;
						return (
							<div
								key={img.id}
								className={`relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
									isActive ? 'border-[#641368] ring-2 ring-purple-200' : 'border-gray-200 opacity-75 hover:opacity-100'
								}`}
							>
								<button
									type='button'
									onClick={() => setActiveIndex(index)}
									aria-label={`Preview ${img.file.name || `photo ${index + 1}`}`}
									className='h-full w-full'
								>
									<img src={img.preview} alt={img.file.name || `Photo ${index + 1}`} className='h-full w-full object-cover' />
								</button>
								<button
									type='button'
									disabled={sending}
									aria-label={`Remove ${img.file.name || `photo ${index + 1}`}`}
									onClick={() => onRemove(img.id)}
									className='absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black disabled:opacity-50'
								>
									<X className='h-3 w-3' />
								</button>
							</div>
						);
					})}
					{images.length < maxImages && (
						<button
							type='button'
							disabled={sending}
							onClick={onAddMore}
							aria-label='Add more photos'
							title='Add more photos'
							className='flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-purple-300 bg-purple-50 text-[#641368] transition-colors hover:bg-purple-100 disabled:opacity-50'
						>
							<Plus className='h-5 w-5' />
						</button>
					)}
				</div>

				{/* Caption + Send */}
				<ChatComposer
					ariaLabel='Add a caption'
					placeholder='Add a caption…'
					maxLength={4000}
					disabled={sending}
					value={caption}
					onChange={(e) => onCaptionChange(e.target.value)}
					onSend={() => {
						if (!sending) onSend();
					}}
					action={
						<button
							type='button'
							disabled={sending || images.length === 0}
							aria-label='Send photos'
							title='Send photos'
							onClick={onSend}
							className={composerActionClass}
						>
							{sending ? <LoaderCircle className='animate-spin' /> : <MdSend className='ml-0.5' />}
						</button>
					}
				/>
			</DialogContent>
		</Dialog>
	);
};
