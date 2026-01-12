# AWS RDS Security Group Setup

## Quick Fix for Connection Timeout Error

The connection timeout error is most likely because your AWS RDS security group doesn't allow inbound connections from your IP address.

### Steps to Fix:

1. **Log into AWS Console**
   - Go to: https://console.aws.amazon.com/
   - Navigate to: RDS → Databases

2. **Select Your Database**
   - Database: `xebia-hackathon-instance-1`
   - Or click on the database cluster/instance

3. **Go to Connectivity & Security**
   - Click on the "Connectivity & security" tab
   - Under "VPC security groups", click on the security group link (e.g., `sg-xxxxxxxxx`)

4. **Edit Inbound Rules**
   - In the Security Group page, click "Edit inbound rules"
   - Click "Add rule"
   - Configure the rule:
     - **Type:** PostgreSQL (or Custom TCP)
     - **Port:** 5432
     - **Source:** My IP (or select "Custom" and enter your IP address)
     - **Description:** "Allow from development machine"
   - Click "Save rules"

5. **Find Your IP Address**
   - If "My IP" doesn't work, find your public IP:
     - Visit: https://whatismyipaddress.com/
     - Copy your IPv4 address
     - Use format: `XXX.XXX.XXX.XXX/32` (e.g., `203.0.113.1/32`)

6. **Restart Your Backend Server**
   ```bash
   cd backend
   npm run dev
   ```

### Alternative: Allow All IPs (NOT RECOMMENDED FOR PRODUCTION)

For testing only, you can temporarily allow all IPs:
- **Source:** `0.0.0.0/0` (allows from anywhere)
- **Warning:** This is insecure and should only be used for testing

### Verify Connection

After updating the security group, test the connection:
```bash
cd backend
npm run dev
```

You should see: `Connected to PostgreSQL database` when the server starts.

### If Still Having Issues

Check the troubleshooting guide: `backend/TROUBLESHOOTING.md`

Common additional issues:
- Database instance is stopped (check status in AWS Console)
- Using wrong endpoint (use cluster endpoint, not instance endpoint)
- Corporate firewall/VPN blocking the connection
- SSL certificate issues (should be handled by `rejectUnauthorized: false`)
