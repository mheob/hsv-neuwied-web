import { joinClassNames } from '#/components/forms/class-names.ts';
import { fillText } from '#/i18n/utils.ts';

import type { SectionProps } from './form-context.ts';
import { allSteps, type Step } from './steps.ts';

interface StepProgressProps extends Pick<SectionProps, 't'> {
	current: Step;
	onSelect: (step: Step) => void;
	/** The steps this application does not need. */
	skipped: readonly Step[];
}

/**
 * Shows all steps and how far the application is. Steps that are done can be opened again, steps that
 * are not needed are greyed out.
 *
 * @param props - The component props.
 * @param props.current - The step on the screen.
 * @param props.onSelect - Called with the step to open.
 * @param props.skipped - The steps this application does not need.
 * @param props.t - The translation function.
 * @returns The rendered progress.
 */
export function StepProgress({ current, onSelect, skipped, t }: Readonly<StepProgressProps>) {
	const position = allSteps.indexOf(current);

	return (
		<nav aria-label={t('application.steps.label')} className="grid gap-3">
			<p className="text-foreground-muted">
				{fillText(t('application.steps.position'), {
					count: allSteps.length,
					number: position + 1,
				})}
			</p>
			<ol className="flex gap-1.5">
				{allSteps.map((step, index) => {
					const isSkipped = skipped.includes(step);
					const name = t(`application.steps.names.${step}`);
					return (
						<li
							aria-current={step === current ? 'step' : undefined}
							className={joinClassNames(
								'text-small min-w-0 flex-1 border-t-6 pt-1.5',
								index <= position && !isSkipped ? 'border-accent' : 'border-line',
								step === current ? 'text-foreground font-semibold' : 'text-foreground-muted',
								isSkipped && 'line-through opacity-50',
							)}
							key={step}
						>
							{index < position && !isSkipped ? (
								<button
									className="hover:text-foreground block w-full cursor-pointer text-left"
									onClick={() => {
										onSelect(step);
									}}
									type="button"
								>
									<span className="max-md:sr-only">{name}</span>
								</button>
							) : (
								<span className="max-md:sr-only">
									{name}
									{isSkipped ? (
										<span className="sr-only"> {t('application.steps.skipped')}</span>
									) : null}
								</span>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
