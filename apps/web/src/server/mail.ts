import {
	callGraph,
	getAccessToken,
	type GraphEnvironment,
	graphSettingNames,
	type GraphSettings,
	graphUrl,
} from './microsoft-graph.ts';

/** Settings of the Worker for sending mails. */
export interface MailEnvironment extends GraphEnvironment {
	/** The only mailbox the app may send from. */
	M365_SENDER?: string | undefined;
}

export interface Attachment {
	content: Blob;
	name: string;
	/** The media type. */
	type: string;
}

export interface Mail {
	/** Microsoft Graph takes 4 MB per mail, and base64 makes a file a third larger. */
	attachment?: Attachment;
	/** Address an answer goes to, usually the one the visitor entered. */
	replyTo?: string;
	subject: string;
	/** Plain text: entries of a visitor are never read as HTML. */
	text: string;
	/** A club address. Other recipients are refused, so a form cannot be used to send spam. */
	to: string;
}

const clubAddress = /^[^\s@,;<>]+@hsv-neuwied\.de$/iu;

const settingNames = [...graphSettingNames, 'M365_SENDER'] as const;

type Settings = GraphSettings & { M365_SENDER: string };

function getMissingSettings(environment: MailEnvironment): string[] {
	return settingNames.filter((name) => (environment[name] ?? '') === '');
}

function hasSettings(environment: MailEnvironment): environment is Settings {
	return getMissingSettings(environment).length === 0;
}

async function encodeAttachment({ content, name, type }: Attachment): Promise<object> {
	return {
		'@odata.type': '#microsoft.graph.fileAttachment',
		contentBytes: new Uint8Array(await content.arrayBuffer()).toBase64(),
		contentType: type,
		name,
	};
}

/**
 * Sends a mail from the mailbox of the website through Microsoft Graph. Throws when Microsoft does
 * not accept it. No copy stays in the mailbox: the entries of a visitor only reach the recipient.
 *
 * @param environment - The settings of the Worker
 * @param mail - The mail to a club address
 */
export async function sendMail(environment: MailEnvironment, mail: Mail): Promise<void> {
	if (!hasSettings(environment)) {
		throw new Error(`Mail settings are missing: ${getMissingSettings(environment).join(', ')}`);
	}
	if (!clubAddress.test(mail.to)) {
		throw new Error('The recipient of a mail has to be a club address');
	}

	const accessToken = await getAccessToken(environment);
	const sender = encodeURIComponent(environment.M365_SENDER);
	await callGraph(accessToken, `${graphUrl}/users/${sender}/sendMail`, {
		action: 'sending',
		body: JSON.stringify({
			message: {
				...(mail.attachment !== undefined && {
					attachments: [await encodeAttachment(mail.attachment)],
				}),
				body: { content: mail.text, contentType: 'Text' },
				...(mail.replyTo !== undefined && {
					replyTo: [{ emailAddress: { address: mail.replyTo } }],
				}),
				subject: mail.subject,
				toRecipients: [{ emailAddress: { address: mail.to } }],
			},
			saveToSentItems: false,
		}),
		contentType: 'application/json',
		method: 'POST',
	});
}
