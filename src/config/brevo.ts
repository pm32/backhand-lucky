import * as brevo from '@getbrevo/brevo';
import { env } from './env';

/**
 * Configured Brevo TransactionalEmailsApi client instance.
 */
const brevoClient = new brevo.TransactionalEmailsApi();
brevoClient.setApiKey(brevo.TransactionalEmailsApiApiKeys.apiKey, env.BREVO_API_KEY);

export { brevo, brevoClient };
