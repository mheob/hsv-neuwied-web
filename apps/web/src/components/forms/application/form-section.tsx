import { type ReactNode, useId } from 'react';

interface FormSectionProps {
	children: ReactNode;
	/** A text below the heading. */
	hint?: string;
	title: string;
}

/**
 * One step of a long form. Its heading gets the focus when the step opens.
 *
 * @param props - The component props.
 * @param props.children - The fields.
 * @param props.hint - A text below the heading.
 * @param props.title - The heading.
 * @returns The rendered part.
 */
export function FormSection({ children, hint, title }: Readonly<FormSectionProps>) {
	const id = useId();

	return (
		<section aria-labelledby={id} className="grid min-w-0 gap-5">
			<h3
				className="font-display text-heading text-heading-m scroll-mt-52 font-bold focus:outline-none"
				id={id}
				tabIndex={-1}
			>
				{title}
			</h3>
			{hint === undefined ? null : <p className="text-foreground-muted -mt-2">{hint}</p>}
			{children}
		</section>
	);
}
