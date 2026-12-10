import { useRef } from 'react';
import { uuid } from '@/lib/uuid';

/**
 * RNF07: chave do pedido de reserva. Repetir o mesmo pedido reusa a chave, e a API não cria duas
 * reservas; mudar qualquer campo é um pedido novo.
 */
export function useCommandId() {
  const last = useRef({ content: '', id: '' });
  return (body: object) => {
    const content = JSON.stringify(body);
    if (last.current.content !== content) last.current = { content, id: uuid() };
    return last.current.id;
  };
}
