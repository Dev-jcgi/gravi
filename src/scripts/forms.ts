import { CONFIG } from '../config';

/**
 * Envía formularios marcados con data-sheet a Google Apps Script
 * (ver integraciones/apps-script/Code.gs). Apps Script no expone CORS,
 * por eso se usa mode: 'no-cors' y la respuesta no se puede leer.
 */
export function initForms() {
  document.querySelectorAll<HTMLFormElement>('form[data-sheet]').forEach((form) => {
    const status = form.querySelector<HTMLElement>('.form-status');
    if (!CONFIG.sheetsEndpoint) {
      form.querySelectorAll('button[type=submit]').forEach((b) => b.setAttribute('disabled', ''));
      if (status) status.textContent = 'Formulario en modo demostración: se activará al configurar el endpoint (ver README).';
      return;
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const data: Record<string, string> = { tipo: form.dataset.sheet ?? 'comentario', enviado: new Date().toISOString() };
      new FormData(form).forEach((v, k) => (data[k] = String(v)));
      form.dispatchEvent(new CustomEvent('collect', { detail: data }));
      const btn = form.querySelector<HTMLButtonElement>('button[type=submit]');
      btn?.setAttribute('disabled', '');
      if (status) { status.className = 'form-status'; status.textContent = 'Enviando…'; }
      try {
        await fetch(CONFIG.sheetsEndpoint, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(data),
        });
        form.reset();
        if (status) { status.classList.add('ok'); status.textContent = '✓ Recibido. ¡Gracias!'; }
      } catch {
        if (status) { status.classList.add('err'); status.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.'; }
      } finally {
        btn?.removeAttribute('disabled');
      }
    });
  });
}
