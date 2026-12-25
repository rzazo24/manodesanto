import { describe, expect, it, vi } from 'vitest';

vi.stubGlobal('location', { search: '' });
const { abierto, diasParaAbrir } = await import('../src/ui/hoy.ts');
const { cuentaAtras, textoInvitacion } = await import('../src/ui/espera.ts');
const { ponerIdioma } = await import('../src/ui/idioma.ts');

describe('cartel de espera', () => {
  it('abre el 1 de enero, ni antes ni después', () => {
    expect(['2026-12-25', '2026-12-31', '2027-01-01', '2027-06-01'].map(abierto)).toEqual([false, false, true, true]);
  });

  it('cuenta los días que faltan', () => {
    expect([diasParaAbrir('2026-12-25'), diasParaAbrir('2026-12-31')]).toEqual([7, 1]);
    expect(cuentaAtras(7)).toContain('Faltan 7 días');
    expect(cuentaAtras(1)).toContain('mañana');
  });

  it('la invitación lleva la fecha y la dirección', () => {
    expect(textoInvitacion('https://ejemplo.es')).toMatch(/abre el 1 de enero: .+💀\nhttps:\/\/ejemplo\.es$/);
  });

  it('en inglés también', () => {
    ponerIdioma('en');
    expect(cuentaAtras(7)).toContain('7 days');
    expect(textoInvitacion('https://ejemplo.es')).toMatch(/opens on 1 January: .+💀\nhttps:\/\/ejemplo\.es$/);
    ponerIdioma('es');
  });
});
