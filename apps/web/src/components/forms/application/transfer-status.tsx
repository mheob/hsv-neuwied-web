import { Button } from '#/components/forms/button.tsx';
import type { useTranslations } from '#/i18n/utils.ts';

/** Whether the administration has the application. */
export type Transfer = 'failed' | 'sending' | 'stored';

export interface TransferStatusProps {
	onRetry: () => void;
	t: ReturnType<typeof useTranslations>;
	transfer: Transfer;
}

/**
 * Tells above the finished PDF whether the administration has received the application. The PDF is
 * complete either way, because the signature on paper counts.
 *
 * @param props - The component props.
 * @param props.onRetry - Sends the application again.
 * @param props.t - The texts of the code.
 * @param props.transfer - How far it is.
 * @returns The rendered message.
 */
export function TransferStatus({ onRetry, t, transfer }: Readonly<TransferStatusProps>) {
	if (transfer !== 'failed') {
		return (
			<output className="block font-medium">{t(`application.transferStatus.${transfer}`)}</output>
		);
	}

	return (
		<div className="grid justify-items-start gap-4">
			<p className="text-error font-medium" role="alert">
				{t('application.transferStatus.failed')}
			</p>
			<Button onClick={onRetry} variant="outline">
				{t('application.transferStatus.retry')}
			</Button>
		</div>
	);
}
