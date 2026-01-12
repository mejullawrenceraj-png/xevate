# Troubleshooting Database Connection Issues

## Common Issues and Solutions

### 1. Connection Timeout Error

**Error Message:**
```
Connection terminated due to connection timeout
Error: Connection terminated unexpectedly
```

**Possible Causes:**

#### A. AWS RDS Security Group Not Configured
The AWS RDS security group must allow inbound connections from your IP address.

**Solution:**
1. Go to AWS Console → RDS → Your Database → Connectivity & Security
2. Click on the Security Group (VPC security groups)
3. Click "Edit inbound rules"
4. Add a new rule:
   - Type: PostgreSQL (port 5432)
   - Source: My IP (or your specific IP address)
   - Description: "Allow from development machine"
5. Save the rules

#### B. Database Endpoint Incorrect
For Aurora clusters, use the cluster endpoint (not the instance endpoint).

**Current endpoint:** `database-1.cluster-c32kegkmkm45.ap-south-1.rds.amazonaws.com`

**To verify:**
1. Go to AWS Console → RDS → Databases
2. Click on your database cluster
3. Under "Connectivity & security", check the "Endpoint" field
4. Use the cluster endpoint (ends with `.cluster-xxxxx.rds.amazonaws.com`)

#### C. Database Not Running
Check if the database instance is available and running.

**Solution:**
1. Go to AWS Console → RDS → Databases
2. Check the status should be "Available"
3. If it's "Stopped", start it

#### D. Network/Firewall Issues
Your local network or firewall might be blocking the connection.

**Solution:**
- Check if you're behind a corporate VPN or firewall
- Try connecting from a different network
- Temporarily disable firewall to test

### 2. Test Database Connection

You can test the database connection using `psql`:

```bash
# Install PostgreSQL client tools if not already installed
# Windows: Download from https://www.postgresql.org/download/windows/

# Test connection
psql -h database-1.cluster-c32kegkmkm45.ap-south-1.rds.amazonaws.com -p 5432 -U postgres -d postgres

# You'll be prompted for password: [Your database password]
```

If `psql` connection works but the Node.js app doesn't, it's likely a Node.js/SSL configuration issue.

### 3. SSL Connection Issues

**Error: "no pg_hba.conf entry for host ..., no encryption"**

This error means AWS RDS requires SSL encryption for PostgreSQL connections. The current configuration always uses SSL.

**Current Configuration:**
- SSL is **always enabled** (required by AWS RDS)
- SSL configuration: `ssl: { rejectUnauthorized: false }`

**Note:** AWS RDS PostgreSQL requires SSL encryption for connections. The configuration in `backend/config/database.js` always enables SSL:

```javascript
ssl: {
  rejectUnauthorized: false
},
```

**Error: "The server does not support SSL connections"**

If you see this error, it means your database instance doesn't support SSL (uncommon for AWS RDS). In that case, you would need to modify the database configuration, but this is typically not necessary for AWS RDS.

### 4. Connection Pool Configuration

The current configuration:
- `connectionTimeoutMillis: 10000` (10 seconds)
- `max: 20` (maximum pool size)
- `idleTimeoutMillis: 30000` (30 seconds)

If you continue to have timeout issues, you can increase `connectionTimeoutMillis` to 30000 (30 seconds).

### 5. Quick Diagnostic Steps

1. **Check .env file:**
   ```bash
   cd backend
   cat .env  # or type .env on Windows
   ```
   Verify all database credentials are correct.

2. **Test connection with Node.js:**
   ```bash
   cd backend
   node -e "const { Pool } = require('pg'); require('dotenv').config(); const pool = new Pool({ host: process.env.DB_HOST, port: process.env.DB_PORT, database: process.env.DB_NAME, user: process.env.DB_USER, password: process.env.DB_PASSWORD, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 10000 }); pool.query('SELECT NOW()').then(r => { console.log('Connected!', r.rows[0]); pool.end(); }).catch(e => { console.error('Error:', e.message); process.exit(1); });"
   ```

3. **Check AWS RDS status:**
   - Log into AWS Console
   - Go to RDS → Databases
   - Verify database status is "Available"
   - Check "Connectivity & security" tab for correct endpoint

4. **Verify Security Group:**
   - Open the security group associated with your RDS instance
   - Check inbound rules include port 5432 from your IP

### 6. Alternative: Use Local PostgreSQL for Development

If AWS RDS connectivity continues to be problematic, you can use a local PostgreSQL database for development:

1. Install PostgreSQL locally
2. Update `.env`:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=xevate_lms
   DB_USER=postgres
   DB_PASSWORD=your_local_password
   ```
3. Run migrations: `npm run migrate`

### 7. Contact AWS Support

If the database is in a VPC and you're having persistent connection issues, you may need to:
- Use AWS Systems Manager Session Manager
- Set up a VPN connection
- Use AWS Cloud9 or EC2 instance in the same VPC
