export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.name === 'ZodError') return res.status(400).json({ message: error.issues?.[0]?.message || 'Invalid input' });
  if (error.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ message: 'Resume must be smaller than 5 MB' });
  if (error.message?.includes('Only PDF')) return res.status(415).json({ message: error.message });
  res.status(error.status || 500).json({ message: error.status ? error.message : 'Something went wrong' });
}
