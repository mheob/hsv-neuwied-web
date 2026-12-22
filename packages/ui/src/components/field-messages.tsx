interface FieldMessagesProps {
	error?: string | undefined;
	hint?: string | undefined;
	id: string;
}

/**
 * The hint and the error of a field or a group.
 *
 * @param props - The component props.
 * @param props.error - The error message.
 * @param props.hint - The help text.
 * @param props.id - The prefix of the element ids, see {@link getDescribedBy}.
 * @returns The rendered messages.
 */
export function FieldMessages({ error, hint, id }: FieldMessagesProps) {
	return (
		<>
			{hint === undefined ? null : (
				<p className="text-small text-foreground-muted" id={`${id}-hint`}>
					{hint}
				</p>
			)}
			{error === undefined ? null : (
				<p className="text-small text-error flex gap-1.5 font-medium" id={`${id}-error`}>
					<svg
						aria-hidden="true"
						className="mt-0.5 size-4 shrink-0"
						fill="none"
						stroke="currentColor"
						strokeLinecap="round"
						strokeWidth="2"
						viewBox="0 0 16 16"
					>
						<circle cx="8" cy="8" r="7" />
						<path d="M8 4.5v4M8 11.5v0" />
					</svg>
					{error}
				</p>
			)}
		</>
	);
}
