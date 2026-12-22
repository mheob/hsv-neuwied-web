export interface EyebrowProps {
	children: string;
}

/**
 * The line above a loud headline, led by the three tempo stripes. The stripes never stand alone and
 * only belong on the dark blue areas here.
 *
 * @param props - The component props.
 * @param props.children - The text.
 * @returns The rendered line.
 */
export function Eyebrow({ children }: EyebrowProps) {
	return (
		<p className="eyebrow text-night-muted flex items-center gap-3.5">
			<span aria-hidden="true" className="flex shrink-0 gap-1.5">
				<span className="h-6.5 w-2.5 -skew-x-(--slant-angle) bg-white" />
				<span className="h-6.5 w-2.5 -skew-x-(--slant-angle) bg-blue-200" />
				<span className="h-6.5 w-2.5 -skew-x-(--slant-angle) bg-blue-400" />
			</span>
			{children}
		</p>
	);
}
