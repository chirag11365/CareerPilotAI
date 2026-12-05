export function errorHandler(error, _req, res, _next) {
  if (error instanceof URIError) return res.status(400).json({ message: 'Invalid request path' });
  const status = error.status || (error.name === 'MulterError' ? 400 : 500);
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status === 500 ? 'Internal server error' : error.message });
}
