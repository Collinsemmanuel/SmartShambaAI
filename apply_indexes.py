import psycopg2
import os

# Credentials from .env
HOST = "aws-1-eu-west-1.pooler.supabase.com"
PORT = "6543"
DB = "postgres"
USER = "postgres.wuiwnxleszqqpgpakhsi"
PASS = "ycZ2mbyyUAgnHJxu"

def apply_indexes():
    try:
        print("Connecting to database...")
        conn = psycopg2.connect(
            host=HOST,
            port=PORT,
            database=DB,
            user=USER,
            password=PASS
        )
        conn.autocommit = True
        cur = conn.cursor()
        
        print("Reading indexes.sql...")
        with open('database/indexes.sql', 'r') as f:
            sql_content = f.read()
            
        print("Executing SQL...")
        # Split by semicolon to execute statement by statement if needed, 
        # but usually executemany or just execute works for scripts if the driver supports it.
        # Psycopg2 execute() can handle multiple statements.
        cur.execute(sql_content)
        
        print("Success! Indexes applied.")
        cur.close()
        conn.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    apply_indexes()
