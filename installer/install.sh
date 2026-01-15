#!/bin/bash

#############################################
# Relyo Email Hosting - VPS Installer Script
# Automated setup for production email hosting
# Supports: Ubuntu 20.04/22.04, Debian 11/12
#############################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration variables
RELYO_VERSION="1.0.0"
HOSTNAME=""
ADMIN_EMAIL=""
ADMIN_PASSWORD=""
DOMAIN=""
NODE_VERSION="20"

# Print banner
print_banner() {
    echo -e "${PURPLE}"
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                                                              ║"
    echo "║     ██████╗ ███████╗██╗  ██╗   ██╗ ██████╗                  ║"
    echo "║     ██╔══██╗██╔════╝██║  ╚██╗ ██╔╝██╔═══██╗                 ║"
    echo "║     ██████╔╝█████╗  ██║   ╚████╔╝ ██║   ██║                 ║"
    echo "║     ██╔══██╗██╔══╝  ██║    ╚██╔╝  ██║   ██║                 ║"
    echo "║     ██║  ██║███████╗███████╗██║   ╚██████╔╝                 ║"
    echo "║     ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝    ╚═════╝                  ║"
    echo "║                                                              ║"
    echo "║           Professional Email Hosting Platform                ║"
    echo "║                    Version ${RELYO_VERSION}                            ║"
    echo "║                                                              ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo -e "${NC}"
}

# Print step
print_step() {
    echo -e "\n${BLUE}[STEP]${NC} $1"
}

# Print success
print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Print warning
print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Print error
print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if running as root
check_root() {
    if [[ $EUID -ne 0 ]]; then
        print_error "This script must be run as root"
        exit 1
    fi
}

# Check OS compatibility
check_os() {
    print_step "Checking OS compatibility..."
    
    if [ -f /etc/os-release ]; then
        . /etc/os-release
        OS=$ID
        VERSION=$VERSION_ID
    else
        print_error "Cannot detect OS. Please use Ubuntu 20.04+ or Debian 11+"
        exit 1
    fi
    
    case "$OS" in
        ubuntu)
            if [[ "$VERSION" < "20.04" ]]; then
                print_error "Ubuntu version must be 20.04 or higher"
                exit 1
            fi
            ;;
        debian)
            if [[ "$VERSION" < "11" ]]; then
                print_error "Debian version must be 11 or higher"
                exit 1
            fi
            ;;
        *)
            print_error "Unsupported OS: $OS. Please use Ubuntu or Debian"
            exit 1
            ;;
    esac
    
    print_success "OS: $OS $VERSION - Compatible"
}

# Get user input
get_user_input() {
    print_step "Gathering configuration details..."
    
    echo ""
    read -p "Enter your server hostname (e.g., mail.yourdomain.com): " HOSTNAME
    read -p "Enter your primary domain (e.g., yourdomain.com): " DOMAIN
    read -p "Enter admin email address: " ADMIN_EMAIL
    read -sp "Enter admin password (for mail server): " ADMIN_PASSWORD
    echo ""
    
    if [[ -z "$HOSTNAME" || -z "$DOMAIN" || -z "$ADMIN_EMAIL" || -z "$ADMIN_PASSWORD" ]]; then
        print_error "All fields are required"
        exit 1
    fi
    
    print_success "Configuration collected"
}

# Update system
update_system() {
    print_step "Updating system packages..."
    
    apt-get update -y
    apt-get upgrade -y
    apt-get install -y curl wget gnupg2 ca-certificates lsb-release apt-transport-https software-properties-common
    
    print_success "System updated"
}

# Set hostname
set_hostname() {
    print_step "Setting hostname to $HOSTNAME..."
    
    hostnamectl set-hostname $HOSTNAME
    echo "$HOSTNAME" > /etc/hostname
    echo "127.0.0.1 $HOSTNAME" >> /etc/hosts
    
    print_success "Hostname set"
}

# Install Node.js
install_nodejs() {
    print_step "Installing Node.js v${NODE_VERSION}..."
    
    curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
    apt-get install -y nodejs
    
    # Install PM2 for process management
    npm install -g pm2
    
    print_success "Node.js $(node -v) and PM2 installed"
}

# Install Nginx
install_nginx() {
    print_step "Installing Nginx..."
    
    apt-get install -y nginx
    systemctl enable nginx
    systemctl start nginx
    
    print_success "Nginx installed and running"
}

# Install PostgreSQL
install_postgresql() {
    print_step "Installing PostgreSQL..."
    
    apt-get install -y postgresql postgresql-contrib
    systemctl enable postgresql
    systemctl start postgresql
    
    # Create database and user for mail server
    sudo -u postgres psql -c "CREATE USER relyo WITH PASSWORD '${ADMIN_PASSWORD}';"
    sudo -u postgres psql -c "CREATE DATABASE relyomail OWNER relyo;"
    sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE relyomail TO relyo;"
    
    print_success "PostgreSQL installed and configured"
}

# Install Redis
install_redis() {
    print_step "Installing Redis..."
    
    apt-get install -y redis-server
    systemctl enable redis-server
    systemctl start redis-server
    
    print_success "Redis installed and running"
}

# Install and configure Postfix (SMTP server)
install_postfix() {
    print_step "Installing Postfix (SMTP Server)..."
    
    # Pre-configure postfix to avoid prompts
    debconf-set-selections <<< "postfix postfix/mailname string $DOMAIN"
    debconf-set-selections <<< "postfix postfix/main_mailer_type string 'Internet Site'"
    
    apt-get install -y postfix postfix-mysql postfix-policyd-spf-python
    
    # Backup original config
    cp /etc/postfix/main.cf /etc/postfix/main.cf.backup
    
    # Configure Postfix
    cat > /etc/postfix/main.cf << EOF
# Relyo Email Hosting - Postfix Configuration
# Generated by Relyo Installer

# Basic Settings
smtpd_banner = \$myhostname ESMTP Relyo Mail
biff = no
append_dot_mydomain = no
readme_directory = no
compatibility_level = 2

# TLS parameters
smtpd_tls_cert_file=/etc/letsencrypt/live/$HOSTNAME/fullchain.pem
smtpd_tls_key_file=/etc/letsencrypt/live/$HOSTNAME/privkey.pem
smtpd_tls_security_level=may
smtpd_tls_protocols = !SSLv2, !SSLv3, !TLSv1, !TLSv1.1
smtpd_tls_mandatory_protocols = !SSLv2, !SSLv3, !TLSv1, !TLSv1.1
smtp_tls_CApath=/etc/ssl/certs
smtp_tls_security_level=may
smtp_tls_session_cache_database = btree:\${data_directory}/smtp_scache

# General settings
myhostname = $HOSTNAME
myorigin = /etc/mailname
mydestination = localhost
mynetworks = 127.0.0.0/8 [::ffff:127.0.0.0]/104 [::1]/128
mailbox_size_limit = 0
recipient_delimiter = +
inet_interfaces = all
inet_protocols = all

# Virtual domain settings
virtual_transport = lmtp:unix:private/dovecot-lmtp
virtual_mailbox_domains = proxy:pgsql:/etc/postfix/pgsql-virtual-domains.cf
virtual_mailbox_maps = proxy:pgsql:/etc/postfix/pgsql-virtual-mailbox-maps.cf
virtual_alias_maps = proxy:pgsql:/etc/postfix/pgsql-virtual-alias-maps.cf

# SASL Authentication
smtpd_sasl_type = dovecot
smtpd_sasl_path = private/auth
smtpd_sasl_auth_enable = yes
smtpd_sasl_security_options = noanonymous, noplaintext
smtpd_sasl_tls_security_options = noanonymous

# Restrictions
smtpd_helo_required = yes
smtpd_helo_restrictions =
    permit_mynetworks,
    permit_sasl_authenticated,
    reject_invalid_helo_hostname,
    reject_non_fqdn_helo_hostname

smtpd_sender_restrictions =
    permit_mynetworks,
    permit_sasl_authenticated,
    reject_non_fqdn_sender,
    reject_unknown_sender_domain

smtpd_recipient_restrictions =
    permit_mynetworks,
    permit_sasl_authenticated,
    reject_non_fqdn_recipient,
    reject_unknown_recipient_domain,
    reject_unlisted_recipient,
    reject_unauth_destination

# Milter configuration for DKIM
milter_protocol = 6
milter_default_action = accept
smtpd_milters = inet:localhost:8891
non_smtpd_milters = inet:localhost:8891
EOF

    # Create PostgreSQL query files for virtual domains
    cat > /etc/postfix/pgsql-virtual-domains.cf << EOF
user = relyo
password = ${ADMIN_PASSWORD}
hosts = localhost
dbname = relyomail
query = SELECT domain FROM domains WHERE domain='%s' AND status='active'
EOF

    cat > /etc/postfix/pgsql-virtual-mailbox-maps.cf << EOF
user = relyo
password = ${ADMIN_PASSWORD}
hosts = localhost
dbname = relyomail
query = SELECT CONCAT(m.prefix, '@', d.domain) FROM mailboxes m JOIN domains d ON m.domain_id = d.id WHERE CONCAT(m.prefix, '@', d.domain)='%s' AND m.status='active'
EOF

    cat > /etc/postfix/pgsql-virtual-alias-maps.cf << EOF
user = relyo
password = ${ADMIN_PASSWORD}
hosts = localhost
dbname = relyomail
query = SELECT destination FROM aliases WHERE source='%s' AND active=true
EOF

    # Secure the files
    chmod 640 /etc/postfix/pgsql-*.cf
    chown root:postfix /etc/postfix/pgsql-*.cf
    
    print_success "Postfix installed and configured"
}

# Install and configure Dovecot (IMAP/POP3 server)
install_dovecot() {
    print_step "Installing Dovecot (IMAP/POP3 Server)..."
    
    apt-get install -y dovecot-core dovecot-imapd dovecot-pop3d dovecot-lmtpd dovecot-pgsql
    
    # Create mail directory
    mkdir -p /var/mail/vhosts
    groupadd -g 5000 vmail 2>/dev/null || true
    useradd -g vmail -u 5000 vmail -d /var/mail 2>/dev/null || true
    chown -R vmail:vmail /var/mail
    
    # Configure Dovecot
    cat > /etc/dovecot/dovecot.conf << EOF
# Relyo Email Hosting - Dovecot Configuration

protocols = imap pop3 lmtp

# Logging
log_path = /var/log/dovecot.log
info_log_path = /var/log/dovecot-info.log

# Mail location
mail_location = maildir:/var/mail/vhosts/%d/%n
mail_privileged_group = vmail

# Authentication
auth_mechanisms = plain login

passdb {
    driver = sql
    args = /etc/dovecot/dovecot-sql.conf.ext
}

userdb {
    driver = static
    args = uid=vmail gid=vmail home=/var/mail/vhosts/%d/%n
}

# SSL/TLS
ssl = required
ssl_cert = </etc/letsencrypt/live/$HOSTNAME/fullchain.pem
ssl_key = </etc/letsencrypt/live/$HOSTNAME/privkey.pem
ssl_min_protocol = TLSv1.2

# Service configuration
service lmtp {
    unix_listener /var/spool/postfix/private/dovecot-lmtp {
        mode = 0600
        user = postfix
        group = postfix
    }
}

service auth {
    unix_listener /var/spool/postfix/private/auth {
        mode = 0666
        user = postfix
        group = postfix
    }
    unix_listener auth-userdb {
        mode = 0600
        user = vmail
    }
}

# Mailbox configuration
namespace inbox {
    inbox = yes
    mailbox Drafts {
        special_use = \Drafts
        auto = subscribe
    }
    mailbox Junk {
        special_use = \Junk
        auto = subscribe
    }
    mailbox Sent {
        special_use = \Sent
        auto = subscribe
    }
    mailbox Trash {
        special_use = \Trash
        auto = subscribe
    }
    mailbox Archive {
        special_use = \Archive
        auto = subscribe
    }
}
EOF

    # Create SQL configuration for authentication
    cat > /etc/dovecot/dovecot-sql.conf.ext << EOF
driver = pgsql
connect = host=localhost dbname=relyomail user=relyo password=${ADMIN_PASSWORD}
default_pass_scheme = SHA512-CRYPT
password_query = SELECT CONCAT(m.prefix, '@', d.domain) as user, m.password_hash as password FROM mailboxes m JOIN domains d ON m.domain_id = d.id WHERE CONCAT(m.prefix, '@', d.domain)='%u' AND m.status='active'
EOF

    chown root:root /etc/dovecot/dovecot-sql.conf.ext
    chmod 600 /etc/dovecot/dovecot-sql.conf.ext
    
    print_success "Dovecot installed and configured"
}

# Install OpenDKIM for email signing
install_opendkim() {
    print_step "Installing OpenDKIM..."
    
    apt-get install -y opendkim opendkim-tools
    
    # Create directories
    mkdir -p /etc/opendkim/keys/$DOMAIN
    
    # Generate DKIM key
    opendkim-genkey -b 2048 -d $DOMAIN -D /etc/opendkim/keys/$DOMAIN -s relyo -v
    chown -R opendkim:opendkim /etc/opendkim
    chmod 700 /etc/opendkim/keys
    
    # Configure OpenDKIM
    cat > /etc/opendkim.conf << EOF
AutoRestart             Yes
AutoRestartRate         10/1h
UMask                   002
Syslog                  yes
SyslogSuccess           Yes
LogWhy                  Yes

Canonicalization        relaxed/simple

ExternalIgnoreList      refile:/etc/opendkim/TrustedHosts
InternalHosts           refile:/etc/opendkim/TrustedHosts
KeyTable                refile:/etc/opendkim/KeyTable
SigningTable            refile:/etc/opendkim/SigningTable

Mode                    sv
PidFile                 /var/run/opendkim/opendkim.pid
SignatureAlgorithm      rsa-sha256

UserID                  opendkim:opendkim

Socket                  inet:8891@localhost
EOF

    # Create key table
    echo "relyo._domainkey.$DOMAIN $DOMAIN:relyo:/etc/opendkim/keys/$DOMAIN/relyo.private" > /etc/opendkim/KeyTable

    # Create signing table
    echo "*@$DOMAIN relyo._domainkey.$DOMAIN" > /etc/opendkim/SigningTable

    # Create trusted hosts
    cat > /etc/opendkim/TrustedHosts << EOF
127.0.0.1
localhost
$HOSTNAME
*.$DOMAIN
EOF

    systemctl enable opendkim
    systemctl start opendkim
    
    print_success "OpenDKIM installed and configured"
}

# Install SpamAssassin
install_spamassassin() {
    print_step "Installing SpamAssassin..."
    
    apt-get install -y spamassassin spamc
    
    # Enable SpamAssassin
    systemctl enable spamassassin
    systemctl start spamassassin
    
    print_success "SpamAssassin installed"
}

# Install Certbot for SSL
install_certbot() {
    print_step "Installing Certbot for SSL certificates..."
    
    apt-get install -y certbot python3-certbot-nginx
    
    # Stop nginx temporarily to get certificate
    systemctl stop nginx
    
    # Get SSL certificate
    certbot certonly --standalone -d $HOSTNAME --non-interactive --agree-tos --email $ADMIN_EMAIL
    
    # Start nginx
    systemctl start nginx
    
    # Setup auto-renewal
    echo "0 0,12 * * * root certbot renew --quiet --post-hook 'systemctl reload nginx postfix dovecot'" >> /etc/crontab
    
    print_success "SSL certificates installed"
}

# Configure firewall
configure_firewall() {
    print_step "Configuring firewall..."
    
    apt-get install -y ufw
    
    ufw default deny incoming
    ufw default allow outgoing
    
    # Allow SSH
    ufw allow 22/tcp
    
    # Allow HTTP and HTTPS
    ufw allow 80/tcp
    ufw allow 443/tcp
    
    # Allow SMTP
    ufw allow 25/tcp
    ufw allow 587/tcp
    ufw allow 465/tcp
    
    # Allow IMAP
    ufw allow 143/tcp
    ufw allow 993/tcp
    
    # Allow POP3
    ufw allow 110/tcp
    ufw allow 995/tcp
    
    # Enable firewall
    echo "y" | ufw enable
    
    print_success "Firewall configured"
}

# Install and configure the Relyo application
install_relyo_app() {
    print_step "Installing Relyo application..."
    
    # Create application directory
    mkdir -p /var/www/relyo
    cd /var/www/relyo
    
    # Clone or copy application files
    # For now, we'll create a placeholder
    cat > /var/www/relyo/package.json << EOF
{
  "name": "relyo-email-hosting",
  "version": "1.0.0",
  "scripts": {
    "start": "next start",
    "build": "next build"
  }
}
EOF

    # Set permissions
    chown -R www-data:www-data /var/www/relyo
    
    print_success "Relyo application directory created"
}

# Configure Nginx for the application
configure_nginx() {
    print_step "Configuring Nginx..."
    
    cat > /etc/nginx/sites-available/relyo << EOF
# Relyo Email Hosting - Nginx Configuration

# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name $HOSTNAME;
    return 301 https://\$server_name\$request_uri;
}

# Main HTTPS server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $HOSTNAME;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/$HOSTNAME/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$HOSTNAME/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305:DHE-RSA-AES128-GCM-SHA256:DHE-RSA-AES256-GCM-SHA384;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;
    ssl_stapling on;
    ssl_stapling_verify on;

    # Security Headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    # Logging
    access_log /var/log/nginx/relyo.access.log;
    error_log /var/log/nginx/relyo.error.log;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_proxied expired no-cache no-store private auth;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml application/javascript application/json;

    # Proxy to Next.js application
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # Static files
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # API routes
    location /api {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

    # Enable site
    ln -sf /etc/nginx/sites-available/relyo /etc/nginx/sites-enabled/
    rm -f /etc/nginx/sites-enabled/default
    
    # Test and reload nginx
    nginx -t
    systemctl reload nginx
    
    print_success "Nginx configured"
}

# Create database tables
create_database_tables() {
    print_step "Creating database tables..."
    
    sudo -u postgres psql -d relyomail << EOF
-- Domains table
CREATE TABLE IF NOT EXISTS domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    domain VARCHAR(255) NOT NULL UNIQUE,
    user_id UUID,
    status VARCHAR(50) DEFAULT 'pending_verification',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Mailboxes table
CREATE TABLE IF NOT EXISTS mailboxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    domain_id UUID REFERENCES domains(id) ON DELETE CASCADE,
    prefix VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'active',
    storage_limit VARCHAR(50) DEFAULT '5GB',
    storage_used VARCHAR(50) DEFAULT '0MB',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(domain_id, prefix)
);

-- Aliases table
CREATE TABLE IF NOT EXISTS aliases (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_domains_domain ON domains(domain);
CREATE INDEX IF NOT EXISTS idx_mailboxes_domain_id ON mailboxes(domain_id);
CREATE INDEX IF NOT EXISTS idx_aliases_source ON aliases(source);

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO relyo;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO relyo;
EOF

    print_success "Database tables created"
}

# Start all services
start_services() {
    print_step "Starting all services..."
    
    systemctl restart postgresql
    systemctl restart redis-server
    systemctl restart postfix
    systemctl restart dovecot
    systemctl restart opendkim
    systemctl restart spamassassin
    systemctl restart nginx
    
    print_success "All services started"
}

# Print DNS records
print_dns_records() {
    echo ""
    echo -e "${CYAN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${CYAN}║              DNS RECORDS TO ADD FOR YOUR DOMAIN              ║${NC}"
    echo -e "${CYAN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${YELLOW}Add these DNS records to your domain registrar:${NC}"
    echo ""
    echo -e "${GREEN}1. MX Record:${NC}"
    echo "   Type: MX"
    echo "   Host: @"
    echo "   Value: $HOSTNAME"
    echo "   Priority: 10"
    echo ""
    echo -e "${GREEN}2. SPF Record:${NC}"
    echo "   Type: TXT"
    echo "   Host: @"
    echo "   Value: v=spf1 mx a ip4:$(curl -s ifconfig.me) ~all"
    echo ""
    echo -e "${GREEN}3. DKIM Record:${NC}"
    echo "   Type: TXT"
    echo "   Host: relyo._domainkey"
    echo "   Value: $(cat /etc/opendkim/keys/$DOMAIN/relyo.txt | grep -oP '(?<=\().*(?=\))' | tr -d '\n\t" ')"
    echo ""
    echo -e "${GREEN}4. DMARC Record:${NC}"
    echo "   Type: TXT"
    echo "   Host: _dmarc"
    echo "   Value: v=DMARC1; p=quarantine; rua=mailto:dmarc@$DOMAIN"
    echo ""
    echo -e "${GREEN}5. A Record:${NC}"
    echo "   Type: A"
    echo "   Host: mail"
    echo "   Value: $(curl -s ifconfig.me)"
    echo ""
}

# Print completion message
print_completion() {
    echo ""
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                INSTALLATION COMPLETED!                       ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    echo -e "${CYAN}Your Relyo Email Hosting is now installed!${NC}"
    echo ""
    echo -e "Dashboard URL: ${YELLOW}https://$HOSTNAME${NC}"
    echo -e "SMTP Server: ${YELLOW}$HOSTNAME:587${NC}"
    echo -e "IMAP Server: ${YELLOW}$HOSTNAME:993${NC}"
    echo -e "POP3 Server: ${YELLOW}$HOSTNAME:995${NC}"
    echo ""
    echo -e "${YELLOW}Next Steps:${NC}"
    echo "1. Add the DNS records shown above to your domain"
    echo "2. Upload your Relyo application to /var/www/relyo"
    echo "3. Run 'npm install && npm run build' in /var/www/relyo"
    echo "4. Start the application with 'pm2 start npm --name relyo -- start'"
    echo "5. Configure your Supabase and Cashfree credentials in .env"
    echo ""
    echo -e "${PURPLE}Thank you for choosing Relyo!${NC}"
    echo ""
}

# Main installation function
main() {
    print_banner
    check_root
    check_os
    get_user_input
    update_system
    set_hostname
    install_nodejs
    install_nginx
    install_postgresql
    install_redis
    install_certbot
    install_postfix
    install_dovecot
    install_opendkim
    install_spamassassin
    configure_firewall
    install_relyo_app
    configure_nginx
    create_database_tables
    start_services
    print_dns_records
    print_completion
}

# Run the installer
main
