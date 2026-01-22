# Database Backup & Restore Guide

## Automated Daily Backups (Supabase)

### 1. Enable Point-in-Time Recovery
```sql
-- Run in Supabase SQL Editor
-- This enables automatic backups
ALTER SYSTEM SET wal_level = replica;
ALTER SYSTEM SET max_wal_senders = 10;
ALTER SYSTEM SET max_replication_slots = 10;
```

### 2. Manual Backup Script
```bash
#!/bin/bash
# backup-db.sh

SUPABASE_DB_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"
BACKUP_DIR="./backups"
DATE=$(date +%Y%m%d_%H%M%S)

mkdir -p $BACKUP_DIR

# Full database backup
pg_dump "$SUPABASE_DB_URL" > "$BACKUP_DIR/shambasmart_$DATE.sql"

# Compress backup
gzip "$BACKUP_DIR/shambasmart_$DATE.sql"

echo "Backup completed: shambasmart_$DATE.sql.gz"

# Keep only last 7 days of backups
find $BACKUP_DIR -name "*.gz" -mtime +7 -delete
```

### 3. Restore Procedure
```bash
#!/bin/bash
# restore-db.sh

BACKUP_FILE=$1
SUPABASE_DB_URL="postgresql://postgres:[password]@db.[project-ref].supabase.co:5432/postgres"

if [ -z "$BACKUP_FILE" ]; then
    echo "Usage: ./restore-db.sh <backup-file.sql.gz>"
    exit 1
fi

# Decompress and restore
gunzip -c "$BACKUP_FILE" | psql "$SUPABASE_DB_URL"

echo "Database restored from $BACKUP_FILE"
```

### 4. GitHub Actions Backup (Optional)
```yaml
# .github/workflows/backup.yml
name: Database Backup

on:
  schedule:
    - cron: '0 2 * * *' # Daily at 2 AM UTC

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    - name: Backup Database
      env:
        SUPABASE_DB_URL: ${{ secrets.SUPABASE_DB_URL }}
      run: |
        pg_dump "$SUPABASE_DB_URL" > backup_$(date +%Y%m%d).sql
        # Upload to cloud storage (S3, etc.)
```

## Testing Backup/Restore

1. Create test backup:
   ```bash
   ./backup-db.sh
   ```

2. Test restore on staging:
   ```bash
   ./restore-db.sh backups/shambasmart_20260122_120000.sql.gz
   ```

3. Verify data integrity:
   ```sql
   SELECT COUNT(*) FROM users;
   SELECT COUNT(*) FROM courses;
   SELECT COUNT(*) FROM conversations;
   ```

## Backup Strategy

- **Frequency**: Daily automated backups
- **Retention**: 30 days for daily, 12 months for monthly
- **Storage**: Supabase built-in + external cloud storage
- **Testing**: Monthly restore tests on staging environment
