export const APPLICATION_STATUSES = ['SAVED', 'PREPARING', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'];
export const STATUS_RANK = { SAVED: 0, PREPARING: 1, APPLIED: 2, INTERVIEW: 3, OFFER: 4, REJECTED: 4 };
export function progressedStatus(current, requested) {
  if (!APPLICATION_STATUSES.includes(requested)) return current;
  return STATUS_RANK[requested] > STATUS_RANK[current] ? requested : current;
}
