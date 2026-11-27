// B7: the auto crew (the /presenter toggle, labelled simulated). A stub from the B7 lead so OPS-API can call it from
// every dispatch today; the CREW-API lane implements it. Keep the signature. It returns at once when the toggle is off.
import type { Task } from '../../shared/types.js'

/** Called (inside waitUntil) after tasks are dispatched: when `_config/auto_crew` is on, each crew acknowledges after
 *  about 3 seconds, and Sanitation sends Done with the cleared sample photo about 8 seconds later (one attempt per task). */
export async function runAutoCrew(_room: string, _tasks: Task[]): Promise<void> {
  // CREW-API lane
}
