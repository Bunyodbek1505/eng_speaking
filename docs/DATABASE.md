# Lesson storage

Guest lessons live in one Node.js process. A lesson has an ID, a private token, expiry time, language pair and up to eight recent turns. The server removes ended and expired lessons. Restarting it clears all active lessons. Account records and database connections are outside the current application.
