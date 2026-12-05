'use server';

import { loadEventAgenda, type SfEventAgenda } from '@adwiise/site-features/event-agenda';
import { sfBackend } from './backend';

/** Published agenda items and agenda flyer for an event of this site's tenant. */
export async function loadEventAgendaAction(eventId: number): Promise<SfEventAgenda> {
  return loadEventAgenda(sfBackend, eventId);
}
