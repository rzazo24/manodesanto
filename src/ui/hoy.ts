import { FECHA_CASO_1, fechaMadrid, numeroDeCaso } from '../logica/fecha.ts';

// Solo en desarrollo: ?dia=2027-01-02 simula otro día y ?cero borra lo guardado.
export const pruebas = import.meta.env.DEV ? new URLSearchParams(location.search) : null;

/** Fecha de Madrid, o la simulada en desarrollo. */
export const fechaDeHoy = (): string => pruebas?.get('dia') ?? fechaMadrid(new Date());

export const abierto = (fecha: string): boolean => fecha >= FECHA_CASO_1;

/** Días que faltan para el primer caso: 1 es «mañana». */
export const diasParaAbrir = (fecha: string): number => 1 - numeroDeCaso(fecha);
