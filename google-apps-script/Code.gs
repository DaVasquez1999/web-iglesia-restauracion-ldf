const DESTINATION_EMAIL = 'ldfrestauracion@gmail.com';

function doPost(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const name = (params.name || '').trim();
  const message = (params.message || '').trim();
  const website = (params.website || '').trim();

  if (website) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  if (!name || !message) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: 'Missing fields' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const subject = 'Nueva petición desde el sitio - LDF Restauración';
  const body = [
    'Has recibido una nueva petición desde el sitio web.',
    '',
    `Nombre completo: ${name}`,
    '',
    'Petición:',
    message
  ].join('\n');

  MailApp.sendEmail({
    to: DESTINATION_EMAIL,
    subject: subject,
    body: body,
    replyTo: DESTINATION_EMAIL,
    name: 'Sitio Web Restauración LDF'
  });

  return ContentService
    .createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
