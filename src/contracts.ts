import type { ApiContract } from './generated/api-contract';
import * as validators from './generated/api-validators';

export class ContractError extends Error {
  constructor() { super('La respuesta de la API no tiene el formato esperado. Intenta nuevamente más tarde.'); }
}

export function parseContract<K extends keyof ApiContract>(kind: K, value: unknown): ApiContract[K] {
  if (!validators[kind](value)) throw new ContractError();
  return value as ApiContract[K];
}

export type { ApiContract };
