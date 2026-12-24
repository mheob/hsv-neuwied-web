import { useEffect, useEffectEvent, useId, useState } from 'react';

import { maxLength } from '#/application/check-entries.ts';
import { TextField } from '#/components/forms/form-field.tsx';

import { getMessage, type SectionProps } from './form-context.ts';
import { usePlaces } from './use-places.ts';

interface PlaceFieldsProps extends SectionProps {
	/** Whether the browser may fill in the address of the visitor. */
	hasAutoComplete?: boolean;
	names: { city: 'city' | 'holderCity'; postalCode: 'holderPostalCode' | 'postalCode' };
}

/**
 * The postal code and the place. The place fills in itself when the postal code has only one, and it
 * can always be changed. What somebody typed is never replaced.
 *
 * @param props - What every part of the form needs, and the names of the fields.
 * @returns The two fields.
 */
export function PlaceFields(props: Readonly<PlaceFieldsProps>) {
	const { hasAutoComplete = false, names, onUpdate, t } = props;
	const listId = useId();
	const [postalCode, setPostalCode] = useState('');
	const [typedCity, setTypedCity] = useState<string>();
	const places = usePlaces(postalCode);
	const [onlyPlace = ''] = places.length === 1 ? places : [];
	const hasChoice = places.length > 1;
	const isFilledIn = typedCity === undefined && onlyPlace !== '';

	// The place appears without a change by the visitor, so its message has to go by itself.
	const update = useEffectEvent(onUpdate);
	useEffect(() => {
		if (onlyPlace !== '') {
			update();
		}
	}, [onlyPlace]);

	function getHint(): string | undefined {
		if (hasChoice) {
			return t('application.member.cityChoice');
		}
		return isFilledIn ? t('application.member.cityFound') : undefined;
	}

	return (
		<>
			<TextField
				autoComplete={hasAutoComplete ? 'postal-code' : 'off'}
				error={getMessage(props, names.postalCode)}
				inputMode="numeric"
				label={t('application.member.postalCode')}
				maxLength={5}
				name={names.postalCode}
				onChange={(event) => {
					setPostalCode(event.target.value);
					if (typedCity === '') {
						setTypedCity(undefined);
					}
				}}
				required
				value={postalCode}
			/>
			<div>
				<TextField
					autoComplete={hasAutoComplete ? 'address-level2' : 'off'}
					error={getMessage(props, names.city)}
					hint={getHint()}
					label={t('application.member.city')}
					list={hasChoice ? listId : undefined}
					maxLength={maxLength}
					name={names.city}
					onChange={(event) => {
						setTypedCity(event.target.value);
					}}
					required
					value={typedCity ?? onlyPlace}
				/>
				<datalist id={listId}>
					{hasChoice ? places.map((place) => <option key={place}>{place}</option>) : null}
				</datalist>
			</div>
		</>
	);
}
