import {
	type ReactNode,
	type SubmitEvent,
	useEffect,
	useEffectEvent,
	useRef,
	useState,
} from 'react';
import { flushSync } from 'react-dom';

import { checkEntries, type EntryErrors } from '#/application/check-entries.ts';
import type { CoachOption } from '#/application/coaches.ts';
import { getToday } from '#/application/dates.ts';
import { type Entries, getQuestions, readEntries } from '#/application/entries.ts';
import { getButtonClasses } from '#/components/base/button-classes.ts';
import { Button } from '#/components/forms/button.tsx';
import type { Locale } from '#/i18n/config.ts';
import { useTranslations } from '#/i18n/utils.ts';

import { AccountSection } from './account-section.tsx';
import { CoachSection, type CoachTexts } from './coach-section.tsx';
import { ConsentSection } from './consent-section.tsx';
import { GuardianSection } from './guardian-section.tsx';
import { MemberSection } from './member-section.tsx';
import { MembershipSection } from './membership-section.tsx';
import { PassSection, TransferSection } from './pass-section.tsx';
import { StepProgress } from './step-progress.tsx';
import { getSkippedSteps, getSteps, type Step } from './steps.ts';
import { useBank } from './use-bank.ts';

/** The texts of the form from Sanity. */
export interface ApplicationFormTexts {
	button: string;
	/** The heading above the finished PDF. */
	resultTitle: string;
	title: string;
}

export interface ApplicationFormProps {
	/** The note about privacy. */
	children: ReactNode;
	/** Sends the PDF to a coach. Missing while its texts are not published. */
	coach?: { options: readonly CoachOption[]; texts: CoachTexts } | undefined;
	/** What the coach receives. */
	coachNote?: ReactNode;
	locale: Locale;
	/** What to do with the PDF. */
	result?: ReactNode;
	texts: ApplicationFormTexts;
	/** Where the signed application can be handed in. Missing while that page is not published. */
	upload?: { href: string; label: string } | undefined;
}

type Status = 'failed' | 'idle' | 'working';

const sameAddress: Entries = { holderHasSameAddress: 'on' };

type CreatePdf = (entries: Entries, today: string) => Promise<Blob>;

// The code for PDF files is large, so it waits until somebody really uses the form.
async function loadPdfCode(): Promise<CreatePdf> {
	const { createApplicationPdf } = await import('#/application/create-application-pdf.ts');
	return createApplicationPdf;
}

/** What the browser remembers for its back button: only the step, never an entry. */
interface StepState {
	applicationStep: string;
}

function isStepState(state: unknown): state is StepState {
	return typeof state === 'object' && state !== null && 'applicationStep' in state;
}

async function preloadPdfCode(): Promise<void> {
	try {
		await loadPdfCode();
	} catch {
		// Tried again when the PDF is created. Only then a failure matters.
	}
}

/**
 * The application for a membership. It creates the filled-in PDF in the browser. The signature stays on
 * paper, so who has no printer can send the PDF to a coach.
 *
 * @param props - The component props.
 * @param props.children - The note about privacy.
 * @param props.coach - The teams and groups the PDF can be sent to, and the texts for it.
 * @param props.coachNote - What the coach receives.
 * @param props.locale - The locale of the current page.
 * @param props.result - What to do with the PDF.
 * @param props.texts - The texts from Sanity.
 * @param props.upload - Where the signed application can be handed in.
 * @returns The rendered form, or the finished PDF.
 */
export function ApplicationForm({
	children,
	coach,
	coachNote,
	locale,
	result,
	texts,
	upload,
}: Readonly<ApplicationFormProps>) {
	const t = useTranslations(locale);
	const [today] = useState(() => getToday());
	const [entries, setEntries] = useState<Entries>(sameAddress);
	const [errors, setErrors] = useState<EntryErrors>({});
	const [status, setStatus] = useState<Status>('idle');
	const [pdf, setPdf] = useState<{ content: Blob; url: string }>();
	const pdfUrl = pdf?.url;
	const [step, setStep] = useState<Step>('member');
	const form = useRef<HTMLFormElement>(null);
	const resultTitle = useRef<HTMLHeadingElement>(null);
	const iban = entries.iban ?? '';
	const bank = useBank(iban);
	// The bank fills in itself, so its message goes without a change by the visitor.
	const { bank: bankError, ...otherErrors } = errors;
	const openErrors: EntryErrors =
		bank === undefined && bankError !== undefined ? errors : otherErrors;
	const hasErrors = Object.keys(openErrors).length > 0;

	useEffect(() => {
		if (pdfUrl !== undefined) {
			resultTitle.current?.focus();
		}
		return () => {
			if (pdfUrl !== undefined) {
				URL.revokeObjectURL(pdfUrl);
			}
		};
	}, [pdfUrl]);

	const questions = getQuestions(entries, today);
	const steps = getSteps(questions);

	function getStepElement(name: Step): Element | null {
		return form.current?.querySelector(`[data-step="${name}"]`) ?? null;
	}

	// Renders the step at once, so its heading or the first wrong field can get the focus.
	function showStep(next: Step, wrong: EntryErrors = {}): void {
		flushSync(() => {
			setErrors(wrong);
			setStatus('idle');
			setStep(next);
			setPdf(undefined);
		});
		const element = getStepElement(next);
		const field = [...(element?.querySelectorAll<HTMLElement>('[name]') ?? [])].find((candidate) =>
			Object.hasOwn(wrong, candidate.getAttribute('name') ?? ''),
		);
		(field ?? element?.querySelector('h3'))?.focus();
	}

	function openStep(next: Step, wrong?: EntryErrors): void {
		if (next !== step) {
			history.pushState({ applicationStep: next } satisfies StepState, '');
		}
		showStep(next, wrong);
	}

	// The back button of the browser goes back one step instead of losing all entries.
	const openRemembered = useEffectEvent((state: unknown) => {
		const remembered = isStepState(state) ? state.applicationStep : 'member';
		showStep(steps.find((name) => name === remembered) ?? 'member');
	});

	useEffect(() => {
		function handlePopState({ state }: PopStateEvent): void {
			openRemembered(state);
		}
		window.addEventListener('popstate', handlePopState);
		return () => {
			window.removeEventListener('popstate', handlePopState);
		};
	}, []);

	/** Finds the first step up to the current one that holds a wrong entry. */
	function findWrongStep(
		found: EntryErrors,
		checked: readonly Step[],
	): { step: Step; wrong: EntryErrors } | undefined {
		for (const name of checked) {
			const fields = getStepElement(name)?.querySelectorAll('[name]') ?? [];
			const names = new Set(Array.from(fields, (field) => field.getAttribute('name')));
			const wrong = Object.entries(found).filter(([field]) => names.has(field));
			if (wrong.length > 0) {
				return { step: name, wrong: Object.fromEntries(wrong) };
			}
		}
		return undefined;
	}

	function handleChange(): void {
		if (form.current === null) {
			return;
		}
		void preloadPdfCode();
		const next = readEntries(new FormData(form.current));
		setEntries(next);
		// A message disappears once its field is fine. New messages wait for the next try.
		if (hasErrors) {
			const remaining = checkEntries(next, today);
			setErrors(
				Object.fromEntries(
					Object.entries(remaining).filter(([name]) => Object.hasOwn(errors, name)),
				),
			);
		}
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
		event.preventDefault();
		if (status === 'working') {
			return;
		}

		const next = readEntries(new FormData(event.currentTarget));
		const needed = getSteps(getQuestions(next, today));
		const position = needed.indexOf(step);
		const problem = findWrongStep(checkEntries(next, today), needed.slice(0, position + 1));
		if (problem !== undefined) {
			openStep(problem.step, problem.wrong);
			return;
		}
		const following = needed[position + 1];
		if (following !== undefined) {
			openStep(following);
			return;
		}

		setErrors({});
		setStatus('working');
		try {
			const createPdf = await loadPdfCode();
			const content = await createPdf(next, today);
			setPdf({ content, url: URL.createObjectURL(content) });
			setStatus('idle');
		} catch {
			// No details in the console: an error could contain an entry.
			setStatus('failed');
		}
	}

	const section = { errors: openErrors, onUpdate: handleChange, questions, t };
	const position = steps.indexOf(step);
	const previous = steps[position - 1];
	const isLast = position === steps.length - 1;
	const sections: Record<Step, ReactNode> = {
		account: <AccountSection {...section} bank={bank} iban={iban} />,
		consents: <ConsentSection {...section} />,
		guardians: <GuardianSection {...section} />,
		member: <MemberSection {...section} today={today} />,
		membership: <MembershipSection {...section} />,
		pass: <PassSection {...section} />,
		transfer: <TransferSection {...section} />,
	};
	// The account stays, so its entries survive when somebody only tries out the voucher.
	const kept: readonly Step[] = questions.asksAccount ? steps : [...steps, 'account'];
	const createLabel = status === 'working' ? t('application.working') : texts.button;
	const boxClassName = 'bg-surface-raised border-accent grid gap-8 border-t-6 p-6 md:p-8';

	return (
		<>
			{pdf === undefined ? null : (
				<div className={boxClassName}>
					<h2
						className="headline-block text-heading focus:outline-none"
						ref={resultTitle}
						tabIndex={-1}
					>
						{texts.resultTitle}
					</h2>
					{result}
					<div className="flex flex-wrap gap-4">
						<a
							className={getButtonClasses('filled')}
							download={t('application.pdf.fileName')}
							href={pdf.url}
						>
							{t('application.result.download')}
						</a>
						{/* A tab of its own, so the finished PDF and the entries stay. */}
						{upload === undefined ? null : (
							<a
								className={getButtonClasses('filled')}
								href={upload.href}
								rel="noopener"
								target="_blank"
							>
								{upload.label}
							</a>
						)}
						<a
							className={getButtonClasses('outline')}
							href={pdf.url}
							rel="noreferrer"
							target="_blank"
						>
							{t('application.result.open')}
						</a>
						<Button
							onClick={() => {
								setPdf(undefined);
							}}
							variant="outline"
						>
							{t('application.result.change')}
						</Button>
					</div>
					{coach === undefined || coach.options.length === 0 ? null : (
						<CoachSection
							entries={entries}
							options={coach.options}
							pdf={pdf.content}
							t={t}
							texts={coach.texts}
						>
							{coachNote}
						</CoachSection>
					)}
				</div>
			)}
			{/* Stays in the page behind the result, so the entries are still there for a correction. */}
			<form
				aria-labelledby="antrag-titel"
				className={boxClassName}
				hidden={pdfUrl !== undefined}
				method="post"
				noValidate
				onChange={handleChange}
				onSubmit={(event) => {
					void handleSubmit(event);
				}}
				ref={form}
			>
				<h2 className="headline-block text-heading" id="antrag-titel">
					{texts.title}
				</h2>
				<StepProgress
					current={step}
					onSelect={openStep}
					skipped={getSkippedSteps(entries, questions)}
					t={t}
				/>
				{/* All steps stay in the page, so no entry gets lost and the check sees them all. */}
				{kept.map((name) => (
					<div data-step={name} hidden={name !== step} key={name}>
						{sections[name]}
					</div>
				))}
				{isLast ? (
					<div className="border-line text-small text-foreground-muted border-t pt-6">
						{children}
					</div>
				) : null}
				{hasErrors ? (
					<p className="text-error font-medium" role="alert">
						{t('application.invalid')}
					</p>
				) : null}
				{status === 'failed' ? (
					<p className="text-error font-medium" role="alert">
						{t('application.failed')}
					</p>
				) : null}
				<div className="flex flex-wrap gap-4">
					{previous === undefined ? null : (
						<Button
							onClick={() => {
								openStep(previous);
							}}
							variant="outline"
						>
							{t('application.steps.back')}
						</Button>
					)}
					<Button aria-disabled={status === 'working'} type="submit">
						{isLast ? createLabel : t('application.steps.next')}
					</Button>
				</div>
			</form>
		</>
	);
}
