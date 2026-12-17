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
   * Builds the branded Royal Emerald, Parchment & Antique Brass OTP email HTML.
   */
  private buildOtpEmailHtml(fullName: string | undefined, otp: string): string {
    const greetingName = fullName?.trim() || 'Patron';

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Lucky Heritage Co. — Verification Code</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF5E8;font-family:Georgia,'Times New Roman',serif;color:#1B4D3E;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF5E8;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:2px solid #C59B27;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#1B4D3E;padding:28px 32px;text-align:center;border-bottom:3px solid #C59B27;">
              <p style="margin:0;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#C59B27;font-family:Arial,sans-serif;">
                Jaipur • Handcrafted Heritage
              </p>
              <h1 style="margin:8px 0 0;font-size:26px;font-weight:normal;color:#FAF5E8;letter-spacing:1px;">
                Lucky Heritage Co.
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:36px 32px;background-color:#FAF5E8;">
              <p style="margin:0 0 16px;font-size:16px;color:#1B4D3E;">
                Namaste ${greetingName},
              </p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#2D4A3E;font-family:Arial,sans-serif;">
                Use the one-time verification code below to sign in to your Lucky Heritage Co. account. This code is valid for <strong>5 minutes</strong>.
              </p>
              <div style="margin:24px 0;padding:20px;background-color:#1B4D3E;border:1px solid #C59B27;border-radius:6px;text-align:center;">
                <span style="font-size:34px;font-weight:bold;letter-spacing:10px;color:#FAF5E8;font-family:'Courier New',monospace;">
                  ${otp}
                </span>
              </div>
              <p style="margin:0;font-size:13px;line-height:1.5;color:#5A6E65;font-family:Arial,sans-serif;">
                If you did not request this code, you may safely ignore this email. Never share your OTP with anyone.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#1B4D3E;padding:18px 32px;text-align:center;border-top:2px solid #C59B27;">
              <p style="margin:0;font-size:12px;color:#FAF5E8;font-family:Arial,sans-serif;">
                Lucky Heritage Co. • Johari Bazaar, Jaipur, Rajasthan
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
          <td style="padding:12px 10px;border-bottom:1px solid #E4DCC6;font-size:13px;color:#1B4D3E;">
            <strong>${item.title}</strong><br />
            <span style="font-size:11px;color:#5A6E65;">SKU: ${item.sku}${item.variant ? ` • ${item.variant}` : ''}</span>
          </td>
          <td style="padding:12px 10px;border-bottom:1px solid #E4DCC6;text-align:center;font-size:13px;">${item.quantity}</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E4DCC6;text-align:right;font-size:13px;">${this.formatGbp(item.unitSellingPrice)}</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E4DCC6;text-align:right;font-size:13px;">${item.taxRate}% (${this.formatGbp(item.lineTaxAmount)})</td>
          <td style="padding:12px 10px;border-bottom:1px solid #E4DCC6;text-align:right;font-size:13px;font-weight:bold;">${this.formatGbp(item.lineTotal)}</td>
        </tr>`
      )
      .join('');

    const taxRows = `
        <tr>
          <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">UK Standard VAT (${invoice.vatRate}%)</td>
          <td style="padding:4px 0;font-size:13px;text-align:right;">${this.formatGbp(invoice.billSummary.vatAmount)}</td>
        </tr>`;

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Tax Invoice ${invoice.invoiceNumber} — Lucky Heritage Co.</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF5E8;font-family:Arial,sans-serif;color:#1B4D3E;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF5E8;padding:28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="660" cellspacing="0" cellpadding="0" style="max-width:660px;width:100%;background-color:#FFFFFF;border:2px solid #C59B27;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background-color:#1B4D3E;padding:24px 28px;border-bottom:3px solid #C59B27;">
              <table width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <p style="margin:0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C59B27;">Tax Invoice &amp; Order Receipt</p>
                    <h1 style="margin:6px 0 0;font-size:24px;font-family:Georgia,serif;color:#FAF5E8;font-weight:normal;">Lucky Heritage Co.</h1>
                  </td>
                  <td align="right" style="color:#FAF5E8;font-size:12px;">
                    <strong>Invoice:</strong> ${invoice.invoiceNumber}<br />
                    <strong>Order:</strong> ${invoice.orderNumber}<br />
                    <strong>Date:</strong> ${new Date(invoice.createdAt).toLocaleDateString('en-GB')}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;background-color:#FAF5E8;">
              <table width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:20px;">
                <tr>
                  <td width="50%" valign="top" style="padding-right:12px;">
                    <p style="margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#C59B27;font-weight:bold;">Billed To</p>
                    <p style="margin:0;font-size:13px;line-height:1.5;color:#1B4D3E;">
                      <strong>${invoice.billingDetails.billingName}</strong><br />
                      ${invoice.billingDetails.billingAddress}<br />
                      Phone: ${invoice.billingDetails.mobileNumber}<br />
                      Email: ${invoice.billingDetails.email}
                      ${invoice.billingDetails.gstin ? `<br />GSTIN: <strong>${invoice.billingDetails.gstin}</strong>` : ''}
                    </p>
                  </td>
                  <td width="50%" valign="top" style="padding-left:12px;">
                    <p style="margin:0 0 6px;font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#C59B27;font-weight:bold;">Shipped To</p>
                    <p style="margin:0;font-size:13px;line-height:1.5;color:#1B4D3E;">
                      <strong>${invoice.shippingAddress.recipientName}</strong><br />
                      ${invoice.shippingAddress.street}${invoice.shippingAddress.landmark ? `, ${invoice.shippingAddress.landmark}` : ''}<br />
                      ${invoice.shippingAddress.city}, ${invoice.shippingAddress.state} - ${invoice.shippingAddress.pincode}<br />
                      Phone: ${invoice.shippingAddress.mobileNumber}
                    </p>
                  </td>
                </tr>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFFFF;border:1px solid #C59B27;border-radius:4px;border-collapse:collapse;">
                <thead>
                  <tr style="background-color:#1B4D3E;color:#FAF5E8;">
                    <th align="left" style="padding:10px;font-size:12px;">Item</th>
                    <th align="center" style="padding:10px;font-size:12px;">Qty</th>
                    <th align="right" style="padding:10px;font-size:12px;">Unit Price</th>
                    <th align="right" style="padding:10px;font-size:12px;">VAT</th>
                    <th align="right" style="padding:10px;font-size:12px;">Total</th>
                  </tr>
                </thead>
                <tbody>
                  ${itemRows}
                </tbody>
              </table>

              <table width="100%" cellspacing="0" cellpadding="0" style="margin-top:20px;">
                <tr>
                  <td width="50%" valign="top" style="font-size:12px;color:#5A6E65;">
                    <strong>Payment Status:</strong> ${invoice.payment.status.toUpperCase()}<br />
                    <strong>Gateway:</strong> ${invoice.payment.gateway.toUpperCase()}<br />
                    ${invoice.payment.stripePaymentIntentId ? `<strong>Payment Ref:</strong> ${invoice.payment.stripePaymentIntentId}` : invoice.payment.stripeSessionId ? `<strong>Session Ref:</strong> ${invoice.payment.stripeSessionId}` : ''}
                  </td>
                  <td width="50%" valign="top">
                    <table width="100%" cellspacing="0" cellpadding="0">
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">Items MRP Total</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;">${this.formatGbp(invoice.billSummary.itemsMrpTotal)}</td>
                      </tr>
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">Product Discount</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;color:#1B4D3E;">-${this.formatGbp(invoice.billSummary.productDiscountTotal)}</td>
                      </tr>
                      ${
                        invoice.billSummary.couponDiscount > 0
                          ? `<tr>
                              <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">Coupon (${invoice.billSummary.couponCode ?? ''})</td>
                              <td style="padding:4px 0;font-size:13px;text-align:right;color:#1B4D3E;">-${this.formatGbp(invoice.billSummary.couponDiscount)}</td>
                            </tr>`
                          : ''
                      }
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">Net Amount (Excl. VAT)</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;">${this.formatGbp(invoice.billSummary.netAmount)}</td>
                      </tr>
                      ${taxRows}
                      <tr>
                        <td style="padding:4px 0;font-size:13px;color:#2D4A3E;">Shipping Fee</td>
                        <td style="padding:4px 0;font-size:13px;text-align:right;">${invoice.billSummary.shippingFee === 0 ? 'FREE' : this.formatGbp(invoice.billSummary.shippingFee)}</td>
                      </tr>
                      <tr>
                        <td style="padding:10px 0 4px;font-size:16px;font-weight:bold;border-top:2px solid #C59B27;color:#1B4D3E;">Grand Total (GBP)</td>
                        <td style="padding:10px 0 4px;font-size:16px;font-weight:bold;border-top:2px solid #C59B27;text-align:right;color:#1B4D3E;">${this.formatGbp(invoice.billSummary.grandTotal)}</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="background-color:#1B4D3E;padding:16px 28px;text-align:center;border-top:2px solid #C59B27;">
              <p style="margin:0;font-size:12px;color:#FAF5E8;">
                Thank you for preserving Jaipuri heritage craftsmanship • Lucky Heritage Co.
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
    sendSmtpEmail.subject = `${otp} is your Lucky Heritage Co. verification code`;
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
    sendSmtpEmail.subject = `Tax Invoice ${invoice.invoiceNumber} — Order ${invoice.orderNumber} | Lucky Heritage Co.`;
    sendSmtpEmail.htmlContent = this.buildInvoiceEmailHtml(invoice);

    await brevoClient.sendTransacEmail(sendSmtpEmail);
  }
}

export const brevoEmailService = new BrevoEmailService();
