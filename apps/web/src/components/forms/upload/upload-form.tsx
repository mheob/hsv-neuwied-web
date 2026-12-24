import { type ReactNode, type SubmitEvent, useEffect, useRef, useState } from 'react';

import { Button } from '#/components/forms/button.tsx';
import { FileField } from '#/components/forms/file-field.tsx';
import { TextField } from '#/components/forms/form-field.tsx';
import { RadioCardGroup } from '#/components/forms/radio-card-group.tsx';
import type { Locale } from '#/i18n/config.ts';
import { useTranslations } from '#/i18n/utils.ts';

import { prepareFile } from './prepare-file.ts';
import { sendUpload } from './send-upload.ts';

/** The texts of the form from Sanity. */
export interface UploadFormTexts {
	button: string;
	/** The heading once the application has arrived. */
	successTitle: string;
	title: string;
}

export interface UploadFormProps {
	/** The note about privacy. */
	children: ReactNode;
	locale: Locale;
	/** What happens next, shown once the application has arrived. */
	success?: ReactNode;
	texts: UploadFormTexts;
}

type Name = 'application' | 'firstName' | 'lastName' | 'photo' | 'wantsPass';
type ErrorKey =
	| 'upload.errors.application'
	| 'upload.errors.firstName'
	| 'upload.errors.lastName'
	| 'upload.errors.photo'
	| 'upload.errors.photoType'
	| 'upload.errors.size'
	| 'upload.errors.tooMany'
	| 'upload.errors.type'
	| 'upload.errors.wantsPass';
type Errors = Partial<Record<Name, ErrorKey>>;
type Status = 'failed' | 'idle' | 'sending' | 'sent';

/** The server refuses more, see `src/server/application.ts`. The rest is for the other entries. */
const maxBytes = 14_900_000;
const maxFiles = 10;
const names: readonly Name[] = ['firstName', 'lastName', 'application', 'wantsPass', 'photo'];

function getText(form: FormData, name: Name): string {
	const value = form.get(name);
	return typeof value === 'string' ? value.trim() : '';
}

/**
 * Hands in the application signed on paper, and the passport photo if a player pass is wanted. The
 * Worker stores both in SharePoint (`src/server/application.ts`).
 *
 * @param props - The component props.
 * @param props.children - The note about privacy.
 * @param props.locale - The locale of the current page.
 * @param props.success - What happens next.
 * @param props.texts - The texts from Sanity.
 * @returns The rendered form, or the confirmation once the application has arrived.
 */
export function UploadForm({ children, locale, success, texts }: Readonly<UploadFormProps>) {
	const t = useTranslations(locale);
	const [status, setStatus] = useState<Status>('idle');
	const [errors, setErrors] = useState<Errors>({});
	const [files, setFiles] = useState<File[]>([]);
	const [photos, setPhotos] = useState<File[]>([]);
	const [wantsPass, setWantsPass] = useState(false);
	const form = useRef<HTMLFormElement>(null);
	const successTitle = useRef<HTMLHeadingElement>(null);
	const filesInput = useRef<HTMLInputElement>(null);
	const photoInput = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (status === 'sent') {
			successTitle.current?.focus();
		}
	}, [status]);

	function getError(name: Name): string | undefined {
		const key = errors[name];
		return key === undefined ? undefined : t(key);
	}

	function clearError(name: Name): void {
		setErrors((current) => ({ ...current, [name]: undefined }));
	}

	function showErrors(found: Errors): void {
		setErrors(found);
		setStatus('idle');
		const first = names.find((name) => found[name] !== undefined);
		if (first === 'application') {
			filesInput.current?.focus();
		} else if (first === 'photo') {
			photoInput.current?.focus();
		} else {
			form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
		}
	}

	function findMissing(entries: FormData): Errors {
		return {
			...(getText(entries, 'firstName') === '' && { firstName: 'upload.errors.firstName' }),
			...(getText(entries, 'lastName') === '' && { lastName: 'upload.errors.lastName' }),
			...(files.length === 0 && { application: 'upload.errors.application' }),
			...(files.length > maxFiles && { application: 'upload.errors.tooMany' }),
			...(getText(entries, 'wantsPass') === '' && { wantsPass: 'upload.errors.wantsPass' }),
			...(wantsPass && photos.length === 0 && { photo: 'upload.errors.photo' }),
		};
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
		event.preventDefault();
		if (status === 'sending') {
			return;
		}

		const entries = new FormData(event.currentTarget);
		const missing = findMissing(entries);
		if (Object.keys(missing).length > 0) {
			showErrors(missing);
			return;
		}

		setErrors({});
		setStatus('sending');
		const pages: (Blob | undefined)[] = [];
		for (const file of files) {
			// oxlint-disable-next-line no-await-in-loop -- many photos at once are too much for a phone
			pages.push(await prepareFile(file));
		}
		const [photoFile] = wantsPass ? photos : [];
		const photo = photoFile === undefined ? undefined : await prepareFile(photoFile);
		if (pages.includes(undefined)) {
			showErrors({ application: 'upload.errors.type' });
			return;
		}
		if (photoFile !== undefined && photo?.type !== 'image/jpeg') {
			showErrors({ photo: 'upload.errors.photoType' });
			return;
		}

		const body = new FormData();
		body.set('firstName', getText(entries, 'firstName'));
		body.set('lastName', getText(entries, 'lastName'));
		let size = photo?.size ?? 0;
		for (const page of pages) {
			if (page !== undefined) {
				size += page.size;
				body.append('application', page, 'application');
			}
		}
		if (photo !== undefined) {
			body.set('photo', photo, 'photo');
		}
		if (size > maxBytes) {
			showErrors({ application: 'upload.errors.size' });
			return;
		}

		setStatus((await sendUpload(body)) ? 'sent' : 'failed');
	}

	const boxClassName = 'bg-surface-raised border-accent grid gap-6 border-t-6 p-6 md:p-8';

	if (status === 'sent') {
		return (
			<div className={boxClassName}>
				<h2
					className="headline-block text-heading focus:outline-none"
					ref={successTitle}
					tabIndex={-1}
				>
					{texts.successTitle}
				</h2>
				{success}
			</div>
		);
	}

	return (
		<form
			aria-labelledby="hochladen-titel"
			className={boxClassName}
			noValidate
			onSubmit={(event) => {
				void handleSubmit(event);
			}}
			ref={form}
		>
			<h2 className="headline-block text-heading" id="hochladen-titel">
				{texts.title}
			</h2>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="off"
					error={getError('firstName')}
					label={t('upload.firstName')}
					maxLength={80}
					name="firstName"
					onChange={() => {
						clearError('firstName');
					}}
					required
				/>
				<TextField
					autoComplete="off"
					error={getError('lastName')}
					label={t('upload.lastName')}
					maxLength={80}
					name="lastName"
					onChange={() => {
						clearError('lastName');
					}}
					required
				/>
			</div>
			<FileField
				accept="application/pdf,image/jpeg,image/png"
				chooseLabel={t(files.length === 0 ? 'upload.choose' : 'upload.chooseMore')}
				dropLabel={t('upload.drop')}
				error={getError('application')}
				files={files}
				hint={t('upload.applicationHint')}
				inputRef={filesInput}
				isMultiple
				label={t('upload.application')}
				onChange={(chosen) => {
					setFiles(chosen);
					clearError('application');
				}}
				removeLabel={t('upload.remove')}
			/>
			<RadioCardGroup
				error={getError('wantsPass')}
				hint={t('upload.wantsPassHint')}
				isCompact
				legend={t('upload.wantsPass')}
				name="wantsPass"
				onChange={({ target }) => {
					setWantsPass(target.value === 'yes');
					clearError('wantsPass');
				}}
				options={[
					{ label: t('upload.yes'), value: 'yes' },
					{ label: t('upload.no'), value: 'no' },
				]}
				required
			/>
			{wantsPass ? (
				<FileField
					accept="image/jpeg,image/png"
					chooseLabel={t(photos.length === 0 ? 'upload.choosePhoto' : 'upload.replacePhoto')}
					dropLabel={t('upload.dropPhoto')}
					error={getError('photo')}
					files={photos}
					hint={t('upload.photoHint')}
					inputRef={photoInput}
					label={t('upload.photo')}
					onChange={(chosen) => {
						setPhotos(chosen);
						clearError('photo');
					}}
					removeLabel={t('upload.remove')}
				/>
			) : null}
			<div className="text-small text-foreground-muted">{children}</div>
			{status === 'failed' ? (
				<p className="text-error font-medium" role="alert">
					{t('upload.failed')}
				</p>
			) : null}
			<div>
				<Button aria-disabled={status === 'sending'} type="submit">
					{status === 'sending' ? t('upload.sending') : texts.button}
				</Button>
			</div>
		</form>
	);
}
