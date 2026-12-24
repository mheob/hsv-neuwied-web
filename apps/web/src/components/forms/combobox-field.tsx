import { type KeyboardEvent, useEffect, useId, useState } from 'react';

import { joinClassNames } from './class-names.ts';
import { CONTROL, Field, type FieldTextProps } from './form-field.tsx';
import { getDescribedBy } from './get-described-by.ts';

export interface ComboboxOption {
	/** Other words that find the option. They are not shown. */
	keywords?: string | undefined;
	label: string;
	value: string;
}

export interface ComboboxFieldProps extends FieldTextProps {
	/** Shown when no option fits the search. */
	emptyText: string;
	/** The name of the form field that holds the value of the option. */
	name: string;
	onChange: (value: string) => void;
	options: readonly ComboboxOption[];
	value: string;
}

// Without accents and capital letters, so „turkei“ finds „Türkei“.
function simplify(text: string): string {
	return text.normalize('NFD').replaceAll(/\p{M}/gu, '').toLowerCase();
}

function search(options: readonly ComboboxOption[], query: string): readonly ComboboxOption[] {
	const wanted = simplify(query.trim());
	const found = options.filter(({ keywords = '', label }) =>
		simplify(`${label} ${keywords}`).includes(wanted),
	);
	const startsWithQuery = ({ label }: ComboboxOption): boolean =>
		simplify(label).startsWith(wanted);

	return [
		...found.filter((option) => startsWithQuery(option)),
		...found.filter((option) => !startsWithQuery(option)),
	];
}

/**
 * A field to pick one of very many options by typing a part of it. Something that is not among the
 * options is not kept.
 *
 * @param props - The options, the chosen value, the label, the hint and the error.
 * @returns The rendered field.
 */
export function ComboboxField(props: Readonly<ComboboxFieldProps>) {
	const { emptyText, error, hint, label, name, onChange, options, value } = props;
	const id = useId();
	const listId = `${id}-list`;
	const [isOpen, setIsOpen] = useState(false);
	/** What somebody typed since the list opened. */
	const [query, setQuery] = useState<string>();
	const [active, setActive] = useState(value);
	const found = query === undefined ? options : search(options, query);
	const position = found.findIndex((option) => option.value === active);
	// The value may contain spaces, an id must not.
	const getOptionId = (wanted: string): string =>
		`${id}-${options.findIndex((option) => option.value === wanted)}`;
	const activeId = isOpen && position !== -1 ? getOptionId(active) : undefined;
	const chosenLabel = options.find((option) => option.value === value)?.label ?? '';

	useEffect(() => {
		if (activeId !== undefined) {
			document.querySelector(`#${CSS.escape(activeId)}`)?.scrollIntoView({ block: 'nearest' });
		}
	}, [activeId]);

	function open(): void {
		setActive(value);
		setIsOpen(true);
	}

	function close(): void {
		setQuery(undefined);
		setIsOpen(false);
	}

	function choose(next: string): void {
		close();
		onChange(next);
	}

	function handleKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
		const isDown = event.key === 'ArrowDown';
		if (isDown || event.key === 'ArrowUp') {
			event.preventDefault();
			if (isOpen) {
				const next = Math.min(Math.max(position + (isDown ? 1 : -1), 0), found.length - 1);
				setActive(found[next]?.value ?? '');
			} else {
				open();
			}
		} else if (event.key === 'Enter' && isOpen) {
			event.preventDefault();
			if (position !== -1) {
				choose(active);
			}
		} else if (event.key === 'Escape' && isOpen) {
			event.preventDefault();
			close();
		}
	}

	return (
		<Field error={error} hint={hint} id={id} label={label}>
			<div className="relative">
				<input
					aria-activedescendant={activeId}
					aria-autocomplete="list"
					aria-controls={listId}
					aria-describedby={getDescribedBy(id, { error, hint })}
					aria-expanded={isOpen}
					aria-invalid={error !== undefined}
					autoComplete="off"
					className={joinClassNames(CONTROL, 'h-12 pr-10')}
					id={id}
					onBlur={close}
					onChange={(event) => {
						const typed = event.target.value;
						setQuery(typed);
						setActive(search(options, typed)[0]?.value ?? '');
						setIsOpen(true);
					}}
					onClick={isOpen ? undefined : open}
					onFocus={(event) => {
						event.target.select();
					}}
					onKeyDown={handleKeyDown}
					role="combobox"
					spellCheck={false}
					type="text"
					value={query ?? chosenLabel}
				/>
				<svg
					aria-hidden="true"
					className="text-foreground-muted pointer-events-none absolute top-4 right-3 size-4"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					viewBox="0 0 16 16"
				>
					<path d="m3 6 5 5 5-5" />
				</svg>
				<div
					aria-label={label}
					className="bg-field border-field-border absolute inset-x-0 top-full z-10 max-h-64 overflow-y-auto border border-t-0"
					hidden={!isOpen || found.length === 0}
					id={listId}
					// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a native list cannot be searched by a part of the name
					role="listbox"
					tabIndex={-1}
				>
					{found.map((option) => (
						// The keys are handled by the field, which keeps the focus.
						// oxlint-disable-next-line jsx-a11y/click-events-have-key-events -- see above
						<div
							aria-selected={option.value === value}
							className={joinClassNames(
								'cursor-pointer px-3 py-2',
								option.value === active && 'bg-accent text-surface',
								option.value === value && 'font-semibold',
							)}
							id={getOptionId(option.value)}
							key={option.value}
							onClick={() => {
								choose(option.value);
							}}
							onMouseDown={(event) => {
								// The field keeps the focus, otherwise the list closes before the click.
								event.preventDefault();
							}}
							// oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- belongs to the list above
							role="option"
							tabIndex={-1}
						>
							{option.label}
						</div>
					))}
				</div>
				<output
					className={joinClassNames(
						'bg-field border-field-border block absolute inset-x-0 top-full z-10 border border-t-0 px-3 py-2',
						!(isOpen && found.length === 0) && 'sr-only',
					)}
				>
					{isOpen && found.length === 0 ? emptyText : null}
				</output>
				<input name={name} type="hidden" value={value} />
			</div>
		</Field>
	);
}
