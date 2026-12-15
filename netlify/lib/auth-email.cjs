'use strict';

// Email-safe, table-based transactional templates. No remote assets, tracking,
// JavaScript, or SVG: many email clients strip or block inline SVG.
function renderAuthEmail(code, purpose = 'signup') {
  const reset = purpose === 'reset';
  if (!(reset ? /^R[0-9A-F]{16}$/ : /^\d{6}$/).test(code)) throw new Error('Invalid authentication code');
  const label = reset ? 'PASSWORD RESET' : 'EMAIL VERIFICATION';
  const title = reset ? 'Reset your password.' : 'Your next game starts here.';
  const intro = reset
    ? 'We received a request to reset your HyperPlay-Arcade password. Enter this code on the password reset screen to continue.'
    : 'Thanks for joining HyperPlay-Arcade. Enter this code on the verification screen to finish creating your account.';
  const kind = reset ? 'password reset' : 'verification';
  const subject = reset ? 'Your HyperPlay-Arcade password reset code' : 'Your HyperPlay-Arcade verification code';
  const text = `Your HyperPlay ${kind} code is ${code}.\r\n\r\n${intro}\r\n\r\nIt expires in 5 minutes. Never share this code with anyone.\r\nIf you did not request this, ignore this email.\r\n\r\nHyperPlay-Arcade Account Security`;
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light dark"><title>${subject}</title>
<style>@media only screen and (max-width:600px){.outer{padding:20px 12px!important}.inner{padding:28px 22px!important}.headline{font-size:28px!important}.code{font-size:${reset ? '19' : '32'}px!important;letter-spacing:${reset ? '1' : '5'}px!important}}</style></head>
<body style="margin:0;padding:0;background:#171a28;color:#f8f9fd;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${reset ? 'Use your reset code to secure your account.' : 'Verify your email to complete your account.'} Your code expires in 5 minutes.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" bgcolor="#171a28" style="background:#171a28;"><tr><td class="outer" align="center" style="padding:40px 20px;">
<table role="presentation" width="560" cellspacing="0" cellpadding="0" border="0" style="width:100%;max-width:560px;">
<tr><td style="padding:0 4px 24px;"><table role="presentation" cellspacing="0" cellpadding="0" border="0"><tr>
<td width="38" height="38" align="center" valign="middle" bgcolor="#6031e8" style="border-radius:10px;color:#ffffff;font-size:21px;font-weight:bold;">H</td>
<td style="padding-left:12px;color:#f8f9fd;font-size:18px;font-weight:bold;letter-spacing:-0.3px;">HyperPlay<span style="color:#18db65;">-Arcade</span></td>
</tr></table></td></tr>
<tr><td bgcolor="#222738" style="background:#222738;border:1px solid #3d4355;border-radius:14px;overflow:hidden;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td height="5" bgcolor="#762bfa" style="background:#762bfa;font-size:0;line-height:0;">&nbsp;</td><td width="28%" bgcolor="#18db65" style="background:#18db65;font-size:0;line-height:0;">&nbsp;</td></tr></table>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td class="inner" style="padding:40px;">
<p style="margin:0 0 18px;color:#c7b8ff;font-size:12px;line-height:18px;font-weight:bold;letter-spacing:1.7px;">${label} &nbsp; / &nbsp; ACCOUNT SECURITY</p>
<h1 class="headline" style="margin:0 0 16px;color:#ffffff;font-size:32px;line-height:1.2;letter-spacing:-0.7px;">${title}</h1>
<p style="margin:0 0 28px;color:#d1d5e1;font-size:16px;line-height:25px;">${intro}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"><tr><td align="center" bgcolor="#171a28" style="background:#171a28;border:1px solid #465067;border-radius:10px;padding:22px 8px;">
<p style="margin:0 0 10px;color:#aeb8cb;font-size:12px;line-height:18px;font-weight:bold;letter-spacing:1.2px;">YOUR ${reset ? 'RESET' : 'VERIFICATION'} CODE</p>
<p class="code" style="margin:0;color:#ffffff;font-family:Consolas,'Courier New',monospace;font-size:${reset ? '24' : '38'}px;line-height:1.4;font-weight:bold;letter-spacing:${reset ? '1.5' : '7'}px;word-break:break-all;">${code}</p>
</td></tr></table>
<p style="margin:22px 0 0;color:#d1d5e1;font-size:15px;line-height:24px;"><strong style="color:#80eda9;">Valid for 5 minutes.</strong> Enter the code in the same screen where you requested it.</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:26px;"><tr><td style="border-top:1px solid #454a5c;padding-top:22px;color:#b8c0d0;font-size:14px;line-height:22px;">Didn't request this? You can safely ignore this email. Never share your code with anyone.</td></tr></table>
</td></tr></table></td></tr>
<tr><td style="padding:22px 4px 0;color:#adb5c7;font-size:13px;line-height:21px;">HyperPlay-Arcade &nbsp; / &nbsp; Account Security<br>This transactional email was sent in response to an account request.</td></tr>
</table></td></tr></table></body></html>`;
  return {subject, text, html};
}
module.exports = {renderAuthEmail};
