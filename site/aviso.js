// Lista de quem quer saber do lançamento: grava só o e-mail e a data em avisos/, no Firebase.
// Uso: avisar('pessoa@exemplo.com').then(deu certo, erro => erro.message é 'email' ou 'envio')
window.avisar = async email => {
  const e = String(email || '').trim().toLowerCase();
  if (e.length > 200 || !/^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/.test(e)) throw new Error('email');
  const base = 'projects/ritmo-app-4391f/databases/(default)/documents';
  const letras = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const id = [...crypto.getRandomValues(new Uint8Array(20))].map(n => letras[n % 62]).join('');
  const para = new AbortController(), t = setTimeout(() => para.abort(), 12000);
  try {
    const r = await fetch((window.AVISO_URL || 'https://firestore.googleapis.com') + '/v1/' + base + ':commit', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: para.signal, referrerPolicy: 'no-referrer',
      body: JSON.stringify({ writes: [{
        update: { name: base + '/avisos/' + id, fields: { email: { stringValue: e } } },
        updateTransforms: [{ fieldPath: 'em', setToServerValue: 'REQUEST_TIME' }],
        currentDocument: { exists: false }
      }] })
    });
    if (!r.ok) throw 0;
  } catch (x) { throw new Error('envio'); } finally { clearTimeout(t); }
};
