import type { ReactNode } from 'react';

export interface FaqItemProps {
	/** The answer. */
	children: ReactNode;
	question: string;
}

/**
 * A question that opens its answer. Works without JavaScript.
 *
 * @param props - The component props.
 * @param props.children - The answer.
 * @param props.question - The question.
 * @returns The rendered item.
 */
export function FaqItem({ children, question }: FaqItemProps) {
	return (
		<details className="group border-line border-t last:border-b">
			<summary className="text-heading text-lead flex cursor-pointer list-none items-center justify-between gap-4 py-4.5 font-semibold [&::-webkit-details-marker]:hidden">
				{question}
				<svg
					aria-hidden="true"
					className="text-eyebrow size-6 shrink-0 group-open:rotate-180 motion-safe:transition-transform"
					fill="none"
					stroke="currentColor"
					strokeLinecap="round"
					strokeLinejoin="round"
					strokeWidth="2.5"
					viewBox="0 0 24 24"
				>
					<path d="m6 9 6 6 6-6" />
				</svg>
			</summary>
			<div className="text-foreground-soft pb-4.5">{children}</div>
		</details>
	);
}
