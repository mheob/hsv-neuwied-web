import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { maxLength } from '#/application/check-entries.ts';
import { departments, relativeNumbers, statuses } from '#/application/entries.ts';
import { Button } from '#/components/forms/button.tsx';
import { CheckboxField } from '#/components/forms/checkbox-field.tsx';
import { SelectField, TextField } from '#/components/forms/form-field.tsx';
import { fillText } from '#/i18n/utils.ts';

import { getMessage, type SectionProps } from './form-context.ts';

type RelativeNumber = (typeof relativeNumbers)[number];

interface RelativeProps extends SectionProps {
	/** The number in the names of the fields. */
	number: RelativeNumber;
	/** Missing for the only person, a family needs one at least. */
	onRemove: (() => void) | undefined;
	/** The number people see. */
	position: number;
}

function Relative(props: Readonly<RelativeProps>) {
	const { number, onRemove, position, t } = props;
	const [department, setDepartment] = useState('');
	const [isMember, setIsMember] = useState(false);
	const needsApplication = department === 'football' && !isMember;

	return (
		<fieldset className="grid min-w-0 gap-4">
			<legend className="text-foreground mb-1.5 font-medium">
				{fillText(t('application.relatives.person'), { number: position })}
			</legend>
			<CheckboxField
				checked={isMember}
				label={t('application.relatives.isMember')}
				name={`relative${number}IsMember`}
				onChange={(event) => {
					setIsMember(event.target.checked);
				}}
			/>
			<div className="grid gap-4 sm:grid-cols-2">
				<TextField
					autoComplete="off"
					error={getMessage(props, `relative${number}Name`)}
					label={t('application.relatives.name')}
					maxLength={maxLength}
					name={`relative${number}Name`}
				/>
				<TextField
					autoComplete="off"
					error={getMessage(props, `relative${number}BirthDate`)}
					label={t('application.member.birthDate')}
					name={`relative${number}BirthDate`}
					type="date"
				/>
				<SelectField
					error={getMessage(props, `relative${number}Department`)}
					label={t('application.membership.department')}
					name={`relative${number}Department`}
					onChange={(event) => {
						setDepartment(event.target.value);
					}}
					value={department}
				>
					<option value="">{t('application.choose')}</option>
					{departments.map((value) => (
						<option key={value} value={value}>
							{t(`application.departments.${value}`)}
						</option>
					))}
				</SelectField>
				<SelectField
					defaultValue=""
					error={getMessage(props, `relative${number}Status`)}
					label={t('application.membership.status')}
					name={`relative${number}Status`}
				>
					<option value="">{t('application.choose')}</option>
					{statuses.map((value) => (
						<option key={value} value={value}>
							{t(`application.statuses.${value}`)}
						</option>
					))}
				</SelectField>
			</div>
			<output className={needsApplication ? 'block' : 'sr-only'}>
				{needsApplication ? (
					<span className="bg-selected border-selected-border text-foreground block border-l-4 p-3">
						{t('application.relatives.footballHint')}
					</span>
				) : null}
			</output>
			{onRemove === undefined ? null : (
				<div>
					<button
						aria-label={fillText(t('application.relatives.removeLabel'), { number: position })}
						className="text-foreground cursor-pointer py-1 underline underline-offset-4"
						onClick={onRemove}
						type="button"
					>
						{t('application.relatives.remove')}
					</button>
				</div>
			)}
		</fieldset>
	);
}

/**
 * The further members of a family. The paper form has room for three.
 *
 * @param props - What every part of the form needs.
 * @returns The rendered fields.
 */
export function RelativeFields(props: Readonly<SectionProps>) {
	const { onUpdate, t } = props;
	const [shown, setShown] = useState<readonly RelativeNumber[]>([1]);
	const container = useRef<HTMLDivElement>(null);
	const free = relativeNumbers.find((number) => !shown.includes(number));

	// The button that was pressed may be gone, so the focus moves on.
	function add(number: RelativeNumber): void {
		flushSync(() => {
			setShown([...shown, number]);
		});
		container.current
			?.querySelector<HTMLInputElement>(`[name="relative${number}IsMember"]`)
			?.focus();
	}

	function remove(number: RelativeNumber): void {
		flushSync(() => {
			setShown(shown.filter((other) => other !== number));
		});
		onUpdate();
		container.current?.querySelector<HTMLButtonElement>('[data-add]')?.focus();
	}

	return (
		<div className="border-accent grid gap-6 border-l-4 pl-4" ref={container}>
			<div>
				<p className="text-foreground font-medium">{t('application.relatives.title')}</p>
				<p className="text-small text-foreground-muted">{t('application.relatives.hint')}</p>
			</div>
			{shown.map((number, index) => (
				<Relative
					{...props}
					key={number}
					number={number}
					onRemove={
						shown.length === 1
							? undefined
							: () => {
									remove(number);
								}
					}
					position={index + 1}
				/>
			))}
			{free === undefined ? null : (
				<div>
					<Button
						data-add
						onClick={() => {
							add(free);
						}}
						variant="outline"
					>
						{t('application.relatives.add')}
					</Button>
				</div>
			)}
		</div>
	);
}
