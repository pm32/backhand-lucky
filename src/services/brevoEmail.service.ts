import { brevo, brevoClient } from '../config/brevo';
import { env } from '../config/env';
import { OrderInvoiceDTO } from '../viewmodels/OrderInvoice.viewmodel';

/**
 * Parameters required to send a Customer OTP verification email.
 */
export interface SendOtpEmailParams {
  toEmail: string;
  fullName?: string;
  otp: string;
}

/**
 * Parameters required to send an itemized Order Tax Invoice email.
 */
export interface SendOrderInvoiceEmailParams {
  toEmail: string;
  invoice: OrderInvoiceDTO;
}

/**
 * Service responsible for sending branded Jaipuri HTML transactional emails via Brevo.
 */
export class BrevoEmailService {
  /**
   * Formats GBP currency values consistently for invoice templates.
   */
  private formatGbp(amount: number): string {
    return `£${amount.toLocaleString('en-GB', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }

  /**
   * Builds the branded Lucky Heritage OTP email HTML matching luckyheritage.co.uk.
   */
  private buildOtpEmailHtml(fullName: string | undefined, otp: string): string {
    const greetingName = fullName?.trim() || 'Patron';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lucky Heritage — Verification Code</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:#F6F5F3;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;color:#141414;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F5F3;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;">
          <tr>
            <td style="background-color:#141414;padding:10px 24px;text-align:center;">
              <p style="margin:0;font-size:10px;letter-spacing:2.4px;text-transform:uppercase;color:#FFFFFF;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;font-weight:500;">
                London &amp; Jaipur &bull; Handcrafted Heritage
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FFFFFF;padding:28px 32px 24px;text-align:center;border-bottom:1px solid #E5E2DC;">
              <h1 style="margin:0;font-size:26px;font-weight:400;color:#141414;letter-spacing:4.5px;text-transform:uppercase;font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;">
                Lucky Heritage
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 36px 32px;background-color:#FFFFFF;">
              <p style="margin:0 0 10px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#A68246;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;font-weight:500;">
                One-Time Passcode
              </p>
              <p style="margin:0 0 16px;font-size:22px;font-weight:400;color:#141414;font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;">
                Namaste ${greetingName},
              </p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.65;color:#595754;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;">
                Use the one-time verification code below to sign in to your Lucky Heritage account. This code is valid for <strong style="color:#141414;font-weight:600;">5 minutes</strong>.
              </p>
              <div style="margin:24px 0;padding:22px 20px;background-color:#141414;border:1px solid #141414;text-align:center;">
                <span style="font-size:32px;font-weight:500;letter-spacing:12px;color:#FFFFFF;font-family:'Courier New',monospace;">
                  ${otp}
                </span>
              </div>
              <p style="margin:0;font-size:12px;line-height:1.6;color:#8C8984;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;">
                If you did not request this code, you may safely ignore this email. Never share your OTP with anyone.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F6F5F3;padding:22px 32px;text-align:center;border-top:1px solid #E5E2DC;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#141414;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;font-weight:500;">
                Lucky Heritage
              </p>
              <p style="margin:6px 0 0;font-size:12px;line-height:1.5;color:#595754;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;">
                The Stable Market, Chalk Farm, Camden, London, NW1 8AL
              </p>
              <p style="margin:4px 0 0;font-size:11px;color:#8C8984;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;">
                concierge@luckyheritage.co.uk
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  /**
   * Builds the itemized Tax Invoice / Bill Receipt HTML email template.
   */
  public buildInvoiceEmailHtml(invoice: OrderInvoiceDTO): string {
    const itemRows = invoice.items
      .map(
        (item) => `
        <tr>
          <td style="padding:12px 10px;border-bottom:1px solid #E5E2DC;font-size:13px;color:#141414;">
            <strong>${item.title}</strong><br />
            <span style="font-size:11px;color:#8C8984;">SKU: ${item.sku}${item.variant ? ` • ${item.variant}` : ''}</span>
          </td>
          <td style="padding:12px 10px;border-bottom:1px solid #E5E2DC;text-align:center;font-size:13px;color:#141414;">${item.quantity}</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E5E2DC;text-align:right;font-size:13px;color:#595754;">${this.formatGbp(item.unitSellingPrice)}</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E5E2DC;text-align:right;font-size:13px;color:#595754;">${item.taxRate}% (${this.formatGbp(item.lineTaxAmount)})</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E5E2DC;text-align:right;font-size:13px;font-weight:600;color:#141414;">${this.formatGbp(item.lineTotal)}</td>
        </tr>`
      )
      .join('');

    const taxRows = `
        <tr>
          <td style="padding:4px 0;font-size:13px;color:#595754;">UK Standard VAT (${invoice.vatRate}%)</td>
          <td style="padding:4px 0;font-size:13px;text-align:right;color:#141414;">${this.formatGbp(invoice.billSummary.vatAmount)}</td>
        </tr>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tax Invoice ${invoice.invoiceNumber} — Lucky Heritage</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
</head>
<body style="margin:0;padding:0;background-color:#F6F5F3;font-family:'Plus Jakarta Sans','Helvetica Neue',Arial,sans-serif;color:#141414;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F5F3;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="660" cellspacing="0" cellpadding="0" style="max-width:660px;width:100%;background-color:#FFFFFF;border:1px solid #E5E2DC;">
          <tr>
            <td style="background-color:#141414;padding:10px 28px;text-align:center;">
              <p style="margin:0;font-size:10px;letter-spacing:2.4px;text-transform:uppercase;color:#FFFFFF;font-weight:500;">
                London &amp; Jaipur &bull; Tax Invoice &amp; Order Receipt
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#FFFFFF;padding:24px 28px;border-bottom:1px solid #E5E2DC;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <h1 style="margin:0;font-size:24px;font-family:'Cormorant Garamond',Georgia,'Times New Roman',serif;color:#141414;font-weight:400;letter-spacing:4px;text-transform:uppercase;">Lucky Heritage</h1>
                  </td>
                  <td align="right" style="color:#595754;font-size:12px;line-height:1.6;">
                    <strong style="color:#141414;">Invoice:</strong> ${invoice.invoiceNumber}<br />
                    <strong style="color:#141414;">Order:</strong> ${invoice.orderNumber}<br />
                    <strong style="color:#141414;">Date:</strong> ${new Date(invoice.createdAt).toLocaleDateString('en-GB')}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;background-color:#FFFFFF;">
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:24px;">
                <tr>
                  <td width="50%" valign="top" style="padding-right:12px;">
                    <p style="margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:1.8px;color:#A68246;font-weight:500;">Billed To</p>
                    <p style="margin:0;font-size:13px;line-height:1.6;color:#595754;">
                      <strong style="color:#141414;">${invoice.billingDetails.billingName}</strong><br />
                      ${invoice.billingDetails.billingAddress}<br />
                      Phone: ${invoice.billingDetails.mobileNumber}<br />
                      Email: ${invoice.billingDetails.email}
                      ${invoice.billingDetails.gstin ? `<br />GSTIN: <strong style="color:#141414;">${invoice.billingDetails.gstin}</strong>` : ''}
                    </p>
                  </td>
                  <td width="50%" valign="top" style="padding-left:12px;">
                    <p style="margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:1.8px;color:#A68246;font-weight:500;">Shipped To</p>
                    <p style="margin:0;font-size:13px;line-height:1.6;color:#595754;">
                      <strong style="color:#141414;">${invoice.shippingAddress.recipientName}</strong><br />
                      ${invoice.shippingAddress.street}${invoice.shippingAddress.landmark ? `, ${invoice.shippingAddress.landmark}` : ''}<br />
                      ${invoice.shippingAddress.city}, ${invoice.shippingAddress.state} - ${invoice.shippingAddress.pincode}<br />
                      Phone: ${invoice.shippingAddress.mobileNumber}
                    </p>
                  </td>
                </tr>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #E5E2DC;border-collapse:collapse;">
                <thead>
                  <tr style="background-color:#141414;color:#FFFFFF;">
                    <th align="left" style="padding:11px 10px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500;">Item</th>
                    <th align="center" style="padding:11px 10px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500;">Qty</th>
                    <th align="right" style="padding:11px 10px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500;">Unit Price</th>
                    <th align="right" style="padding:11px 10px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500;">VAT</th>
                    <th align="right" style="padding:11px 10px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;font-weight:500;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="margin-top:22px;">
                <tr>
                  <td width="50%" valign="top" style="font-size:12px;line-height:1.6;color:#8C8984;">
                    <strong style="color:#141414;">Payment Status:</strong> ${invoice.payment.status.toUpperCase()}<br />
                    <strong style="color:#141414;">Gateway:</strong> ${invoice.payment.gateway.toUpperCase()}<br />
                    ${invoice.payment.stripePaymentIntentId ? `<strong style="color:#141414;">Payment Ref:</strong> ${invoice.payment.stripePaymentIntentId}` : invoice.payment.stripeSessionId ? `<strong style="color:#141414;">Session Ref:</strong> ${invoice.payment.stripeSessionId}` : ''}
                  </td>
                  <td width="50%" valign="top">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#595754;">Items MRP Total</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;color:#141414;">${this.formatGbp(invoice.billSummary.itemsMrpTotal)}</td>
                      </tr>
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#595754;">Product Discount</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;color:#2E5A44;">-${this.formatGbp(invoice.billSummary.productDiscountTotal)}</td>
                      </tr>
                      ${
                        invoice.billSummary.couponDiscount > 0
                          ? `<tr>
                              <td style="padding:4px 0;font-size:13px;color:#595754;">Coupon (${invoice.billSummary.couponCode ?? ''})</td>
                              <td style="padding:4px 0;font-size:13px;text-align:right;color:#2E5A44;">-${this.formatGbp(invoice.billSummary.couponDiscount)}</td>
                            </tr>`
                          : ''
                      }
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#595754;">Net Amount (Excl. VAT)</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;color:#141414;">${this.formatGbp(invoice.billSummary.netAmount)}</td>
                      </tr>
                      ${taxRows}
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#595754;">Shipping Fee</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;color:#141414;">${invoice.billSummary.shippingFee === 0 ? 'FREE' : this.formatGbp(invoice.billSummary.shippingFee)}</td>
                      </tr>
                      <tr>
                        <td style="padding:12px 0 4px;font-size:15px;font-weight:600;border-top:1px solid #141414;color:#141414;">Grand Total (GBP)</td>
                        <td style="padding:12px 0 4px;font-size:15px;font-weight:600;border-top:1px solid #141414;text-align:right;color:#141414;">${this.formatGbp(invoice.billSummary.grandTotal)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#F6F5F3;padding:20px 28px;text-align:center;border-top:1px solid #E5E2DC;">
              <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#141414;font-weight:500;">
                Lucky Heritage
              </p>
              <p style="margin:6px 0 0;font-size:12px;color:#595754;">
                The Stable Market, Chalk Farm, Camden, London, NW1 8AL
              </p>
              <p style="margin:4px 0 0;font-size:11px;color:#8C8984;">
                Thank you for preserving Jaipuri heritage craftsmanship &bull; concierge@luckyheritage.co.uk
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
  }

  /**
   * Sends the 6-digit OTP verification email via Brevo.
   */
  async sendOtpEmail({ toEmail, fullName, otp }: SendOtpEmailParams): Promise<void> {
    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.sender = {
      name: env.BREVO_SENDER_NAME,
      email: env.BREVO_SENDER_EMAIL,
    };
    sendSmtpEmail.to = [{ email: toEmail, name: fullName }];
    sendSmtpEmail.subject = `${otp} is your Lucky Heritage verification code`;
    sendSmtpEmail.htmlContent = this.buildOtpEmailHtml(fullName, otp);

    await brevoClient.sendTransacEmail(sendSmtpEmail);
  }

  /**
   * Sends the formatted HTML Tax Invoice email via Brevo.
   */
  async sendOrderInvoiceEmail({ toEmail, invoice }: SendOrderInvoiceEmailParams): Promise<void> {
    const sendSmtpEmail = new brevo.SendSmtpEmail();
    sendSmtpEmail.sender = {
      name: env.BREVO_SENDER_NAME,
      email: env.BREVO_SENDER_EMAIL,
    };
    sendSmtpEmail.to = [{ email: toEmail, name: invoice.billingDetails.billingName }];
    sendSmtpEmail.subject = `Tax Invoice ${invoice.invoiceNumber} — Order ${invoice.orderNumber} | Lucky Heritage`;
    sendSmtpEmail.htmlContent = this.buildInvoiceEmailHtml(invoice);

    await brevoClient.sendTransacEmail(sendSmtpEmail);
  }
}

export const brevoEmailService = new BrevoEmailService();
