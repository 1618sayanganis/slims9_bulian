# Automatic backup
- [x] Implement bounded members/books/articles and media backup function with authenticated access and resumable progress.
- [x] Test backup rules and resolve existing compilation errors (six tests pass; deployed endpoint rejects invalid authentication; build OK).
- [ ] Configure destination schema and verify a real backup — credentials saved and real connection tested; blocked on missing destination gmd table. Prepared destination-schema.sql for user execution; service key cannot run DDL.
- [ ] Activate an external hourly scheduler — blocked on connected GitHub repository Actions secrets/activation; legacy source lacks managed HTTP scheduler support.