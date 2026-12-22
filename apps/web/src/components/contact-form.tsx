import { Button, SelectField, TextareaField, TextField } from '@hsv-web/ui';
import {
	type ChangeEvent,
	type ReactNode,
	type SubmitEvent,
	useEffect,
	useRef,
	useState,
} from 'react';

import type { Topic } from '../contact.ts';
import type { Locale } from '../i18n/config.ts';
import { useTranslations } from '../i18n/utils.ts';

/** The texts of the form from Sanity. */
export interface ContactFormTexts {
	button: string;
	success: string;
	title: string;
}

/** The team or group that gets the message. */
export interface ContactFormGroup {
	asksBirthYear: boolean;
	id: string;
}

export interface ContactFormProps {
	/** The note about privacy. */
	children: ReactNode;
	/** Set on a profile. The contact page lets the visitor choose a topic instead. */
	group?: ContactFormGroup;
	locale: Locale;
	texts: ContactFormTexts;
	topics?: Pick<Topic, 'asksBirthYear' | 'id' | 'label'>[];
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Status = 'failed' | 'idle' | 'sending' | 'sent';

const errorKeys = {
	birthYear: 'contact.birthYearError',
	email: 'contact.emailError',
	message: 'contact.messageError',
	name: 'contact.nameError',
	recipient: 'contact.topicError',
} as const;

type RequiredField = keyof typeof errorKeys;

const noTopics: NonNullable<ContactFormProps['topics']> = [];

function isRequiredField(name: string): name is RequiredField {
	return Object.hasOwn(errorKeys, name);
}

function getField(target: EventTarget): Field | undefined {
	return target instanceof HTMLInputElement ||
		target instanceof HTMLSelectElement ||
		target instanceof HTMLTextAreaElement
		? target
		: undefined;
}

async function send(form: HTMLFormElement): Promise<boolean> {
	try {
		const response = await fetch(form.action, {
			body: new FormData(form),
			headers: { accept: 'application/json' },
			method: 'POST',
		});
		return response.ok;
	} catch {
		return false;
	}
}

/**
 * The contact form of the contact page and of the profiles. The Worker sends the message
 * (`src/server/contact.ts`). It also works without JavaScript: then the browser checks the fields and
 * the Worker leads back to `#gesendet` or `#nicht-gesendet`.
 *
 * @param props - The component props.
 * @param props.children - The note about privacy.
 * @param props.group - The team or group that gets the message.
 * @param props.locale - The locale of the current page.
 * @param props.texts - The texts from Sanity.
 * @param props.topics - The topics to choose from.
 * @returns The rendered form, or the confirmation once the message is sent.
 */
export function ContactForm({
	children,
	group,
	locale,
	texts,
	topics = noTopics,
}: Readonly<ContactFormProps>) {
	const t = useTranslations(locale);
	const [status, setStatus] = useState<Status>('idle');
	const [invalidFields, setInvalidFields] = useState<readonly string[]>([]);
	const [topicId, setTopicId] = useState('');
	const confirmation = useRef<HTMLParagraphElement>(null);

	const asksBirthYear =
		group?.asksBirthYear ?? topics.some(({ asksBirthYear: asks, id }) => asks && id === topicId);

	useEffect(() => {
		if (status === 'sent') {
			confirmation.current?.focus();
		}
	}, [status]);

	function getError(name: RequiredField): string | undefined {
		return invalidFields.includes(name) ? t(errorKeys[name]) : undefined;
	}

	// Shows the own messages next to the fields instead of the bubbles of the browser.
	function handleInvalid(event: React.InvalidEvent<HTMLFormElement>): void {
		event.preventDefault();
		const field = getField(event.target);
		if (field === undefined || !isRequiredField(field.name)) {
			return;
		}
		if (field.form?.querySelector(':invalid') === field) {
			field.focus();
		}
		setInvalidFields((names) => [...new Set([...names, field.name])]);
	}

	function handleChange(event: ChangeEvent<HTMLFormElement>): void {
		const field = getField(event.target);
		setInvalidFields((names) => names.filter((name) => name !== field?.name));
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
		event.preventDefault();
		if (status === 'sending') {
			return;
		}

		setStatus('sending');
		setStatus((await send(event.currentTarget)) ? 'sent' : 'failed');
	}

	const title = (
		<h2 className="headline-block text-heading" id="formular-titel">
			{texts.title}
		</h2>
	);
	const boxClassName = 'bg-surface-raised border-accent grid gap-4.5 border-t-6 p-6 md:p-8';

	if (status === 'sent') {
		return (
			<div className={boxClassName} id="formular">
				{title}
				<p
					className="text-foreground text-lead whitespace-pre-line focus:outline-none"
					ref={confirmation}
					tabIndex={-1}
				>
					{texts.success}
				</p>
			</div>
		);
	}

	return (
		<form
			action="/api/contact"
			aria-labelledby="formular-titel"
			className={boxClassName}
			id="formular"
			method="post"
			onChange={handleChange}
			onInvalid={handleInvalid}
			onSubmit={(event) => {
				void handleSubmit(event);
			}}
		>
			{title}
			<p
				className="text-foreground text-lead hidden whitespace-pre-line target:block"
				id="gesendet"
			>
				{texts.success}
			</p>
			<p className="text-error hidden font-medium target:block" id="nicht-gesendet">
				{t('contact.failed')}
			</p>
			{group === undefined ? (
				<SelectField
					error={getError('recipient')}
					label={t('contact.topic')}
					name="recipient"
					onChange={(event) => {
						setTopicId(event.target.value);
					}}
					required
					value={topicId}
				>
					<option value="">{t('contact.topicPlaceholder')}</option>
					{topics.map(({ id, label }) => (
						<option key={id} value={id}>
							{label}
						</option>
					))}
				</SelectField>
			) : (
				<input name="recipient" type="hidden" value={group.id} />
			)}
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="name"
					error={getError('name')}
					label={t('contact.name')}
					maxLength={100}
					name="name"
					pattern=".*\S.*"
					required
				/>
				<TextField
					autoComplete="email"
					error={getError('email')}
					label={t('contact.email')}
					maxLength={254}
					name="email"
					pattern=".+@.+\..+"
					required
					type="email"
				/>
				{asksBirthYear ? (
					<TextField
						autoComplete="off"
						error={getError('birthYear')}
						hint={t('contact.birthYearHint')}
						inputMode="numeric"
						label={t('contact.birthYear')}
						maxLength={4}
						name="birthYear"
						pattern="(19|20)[0-9][0-9]"
						required
					/>
				) : null}
				<TextField
					autoComplete="tel"
					label={t('contact.phone')}
					maxLength={40}
					name="phone"
					type="tel"
				/>
			</div>
			<TextareaField
				error={getError('message')}
				label={t('contact.message')}
				maxLength={5000}
				name="message"
				required
				rows={6}
			/>
			{/* Only programs fill in this field, see `handleForm` in `src/server/contact.ts`. */}
			<div aria-hidden="true" className="sr-only">
				<label>
					{t('contact.trap')}
					<input autoComplete="off" name="subject" tabIndex={-1} type="text" />
				</label>
			</div>
			<div className="text-small text-foreground-muted">{children}</div>
			{status === 'failed' ? (
				<p className="text-error font-medium" role="alert">
					{t('contact.failed')}
				</p>
			) : null}
			<div>
				<Button aria-disabled={status === 'sending'} type="submit">
					{status === 'sending' ? t('contact.sending') : texts.button}
				</Button>
			</div>
		</form>
	);
}
