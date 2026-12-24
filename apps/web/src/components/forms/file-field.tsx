import {
	type ChangeEvent,
	type DragEvent,
	type RefObject,
	useEffect,
	useId,
	useState,
} from 'react';

import { getButtonClasses } from '#/components/base/button-classes.ts';

import { Button } from './button.tsx';
import { joinClassNames } from './class-names.ts';
import { FieldMessages } from './field-messages.tsx';
import type { FieldTextProps } from './form-field.tsx';
import { getDescribedBy } from './get-described-by.ts';

export interface FileFieldProps extends FieldTextProps {
	/** The types the browser offers, as in the `accept` of a native input. */
	accept: string;
	/** The button that opens the choice, e.g. „Dateien auswählen“. */
	chooseLabel: string;
	/** Says that files can be dropped here, e.g. „oder Dateien hierher ziehen“. */
	dropLabel: string;
	files: readonly File[];
	/** Reaches the native input, e.g. to focus it. */
	inputRef?: RefObject<HTMLInputElement | null>;
	/** Whether another choice adds files instead of replacing the one before. */
	isMultiple?: boolean;
	onChange: (files: File[]) => void;
	/** The button that takes a file out again, e.g. „Entfernen“. */
	removeLabel: string;
}

// A file dropped beside the field would open in the browser, and all entries would be lost.
function ignoreDrop(event: globalThis.DragEvent): void {
	if (event.dataTransfer?.types.includes('Files') === true) {
		event.preventDefault();
	}
}

/**
 * Picks files and lists them. With `isMultiple` every choice adds to the list, because the camera of
 * a phone takes one photo at a time. Files can also be dropped onto the field.
 *
 * @param props - The component props.
 * @param props.accept - The types the browser offers.
 * @param props.chooseLabel - The text of the button that opens the choice.
 * @param props.dropLabel - Says that files can be dropped here.
 * @param props.error - What is wrong.
 * @param props.files - The chosen files.
 * @param props.hint - Help that is always visible.
 * @param props.inputRef - Reaches the native input.
 * @param props.isMultiple - Whether there can be several files.
 * @param props.label - The label.
 * @param props.onChange - Called with all chosen files.
 * @param props.removeLabel - The text of the button that removes a file.
 * @returns The rendered field.
 */
export function FileField({
	accept,
	chooseLabel,
	dropLabel,
	error,
	files,
	hint,
	inputRef,
	isMultiple = false,
	label,
	onChange,
	removeLabel,
}: Readonly<FileFieldProps>) {
	const id = useId();
	const [isOver, setIsOver] = useState(false);

	useEffect(() => {
		window.addEventListener('dragover', ignoreDrop);
		window.addEventListener('drop', ignoreDrop);
		return () => {
			window.removeEventListener('dragover', ignoreDrop);
			window.removeEventListener('drop', ignoreDrop);
		};
	}, []);

	function addFiles(chosen: File[]): void {
		if (chosen.length > 0) {
			onChange(isMultiple ? [...files, ...chosen] : chosen.slice(0, 1));
		}
	}

	function handleChange({ target }: ChangeEvent<HTMLInputElement>): void {
		const chosen = [...(target.files ?? [])];
		// Empty again, so the same file can be chosen after it was removed.
		target.value = '';
		addFiles(chosen);
	}

	function handleDragLeave({ currentTarget, relatedTarget }: DragEvent): void {
		// Moving onto the button inside also leaves the box, but the files are still above it.
		if (!(relatedTarget instanceof Node && currentTarget.contains(relatedTarget))) {
			setIsOver(false);
		}
	}

	function handleDrop(event: DragEvent): void {
		event.preventDefault();
		setIsOver(false);
		addFiles([...event.dataTransfer.files]);
	}

	return (
		<div className="grid content-start gap-1.5">
			<label className="text-foreground font-medium" htmlFor={id}>
				{label}
			</label>
			{/* The browser would say „no file chosen“ in its own words, even above the list of files. */}
			<div
				className={joinClassNames(
					'flex flex-wrap items-center gap-x-4 gap-y-2 border-2 border-dashed p-4',
					isOver ? 'border-accent bg-surface-subtle' : 'border-field-border',
				)}
				onDragLeave={handleDragLeave}
				onDragOver={() => {
					setIsOver(true);
				}}
				onDrop={handleDrop}
			>
				<input
					accept={accept}
					aria-describedby={getDescribedBy(id, { error, hint })}
					aria-invalid={error !== undefined}
					className="peer sr-only"
					id={id}
					multiple={isMultiple}
					onChange={handleChange}
					ref={inputRef}
					type="file"
				/>
				<label
					className={`${getButtonClasses('outline')} peer-focus-visible:outline-focus peer-aria-invalid:border-error cursor-pointer peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3`}
					htmlFor={id}
				>
					{chooseLabel}
				</label>
				{/* Nobody drags files with a finger. */}
				<span className="text-foreground-muted pointer-coarse:hidden">{dropLabel}</span>
			</div>
			{files.length === 0 ? null : (
				<ul className="grid gap-2">
					{files.map((file, index) => (
						<li
							className="border-line flex items-center justify-between gap-4 border-b py-2"
							// oxlint-disable-next-line react/no-array-index-key -- the same photo can be there twice
							key={`${index}-${file.name}`}
						>
							<span className="min-w-0 wrap-anywhere">{file.name}</span>
							<Button
								aria-label={`${removeLabel}: ${file.name}`}
								onClick={() => {
									onChange(files.filter((_, position) => position !== index));
								}}
								variant="outline"
							>
								{removeLabel}
							</Button>
						</li>
					))}
				</ul>
			)}
			<FieldMessages error={error} hint={hint} id={id} />
		</div>
	);
}
