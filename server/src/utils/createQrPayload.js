export const createQrPayload = ({ bookingId, ticketCode, userId, eventId, eventTitle }) =>
  JSON.stringify({
    bookingId: String(bookingId),
    ticketCode,
    userId: String(userId),
    eventId: String(eventId),
    eventTitle,
    issuedAt: new Date().toISOString(),
  });
