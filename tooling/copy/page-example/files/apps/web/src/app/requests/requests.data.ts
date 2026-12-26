/**
 * The data of the requests page. While there is no API, `mock.ts` answers. The backend step changes the two
 * functions here and deletes `mock.ts`; the page does not change.
 */
import type { Language } from '../texts';
import { mockList, mockTake } from './mock';

/** Where a request stands. */
export type RequestStatus = 'received' | 'waiting' | 'review' | 'confirmed';

/** A person who sends or holds requests. */
export interface Person {
  id: string;
  name: string;
}

/** One request, as the list of the API will answer it. */
export interface RequestItem {
  id: string;
  /** The number people quote when they ask about it. */
  number: number;
  title: string;
  /** Who sent it. */
  from: string;
  /** Who holds it; null while nobody does. */
  assignee: Person | null;
  status: RequestStatus;
  /** Day by which an answer is due, as YYYY-MM-DD. */
  replyBy: string;
}

/** The answer of the list call. */
export interface RequestList {
  /** The signed-in person, to tell "mine" from the rest and to show who takes a request. */
  me: Person;
  /** What the list covers, shown under the title. */
  scope: string;
  items: RequestItem[];
}

/** The requests of the tenant, with titles and names in the language of the page. */
export async function listRequests(language: Language): Promise<RequestList> {
  return mockList(language);
}

/** Gives the requests to the signed-in person. */
export async function takeRequests(ids: string[]): Promise<void> {
  await mockTake(ids);
}
