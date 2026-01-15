#!/bin/bash

#############################################
# Relyo Email Hosting - Quick Start Script
# Downloads and runs the full installer
#############################################

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
NC='\033[0m'

echo -e "${PURPLE}"
echo "╔══════════════════════════════════════════════════════════╗"
echo "║                                                          ║"
echo "║     ██████╗ ███████╗██╗  ██╗   ██╗ ██████╗              ║"
echo "║     ██╔══██╗██╔════╝██║  ╚██╗ ██╔╝██╔═══██╗             ║"
echo "║     ██████╔╝█████╗  ██║   ╚████╔╝ ██║   ██║             ║"
echo "║     ██╔══██╗██╔══╝  ██║    ╚██╔╝  ██║   ██║             ║"
echo "║     ██║  ██║███████╗███████╗██║   ╚██████╔╝             ║"
echo "║     ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝    ╚═════╝              ║"
echo "║                                                          ║"
echo "║           Quick Start Installer                          ║"
echo "║                                                          ║"
echo "╚══════════════════════════════════════════════════════════╝"
echo -e "${NC}"

# Check if running as root
if [[ $EUID -ne 0 ]]; then
   echo -e "${RED}[ERROR] This script must be run as root${NC}"
   echo "Please run: sudo bash quick-install.sh"
   exit 1
fi

echo -e "${BLUE}[INFO]${NC} Starting Relyo Email Hosting installation..."
echo ""

# Download and run the full installer
if [ -f "./install.sh" ]; then
    echo -e "${GREEN}[INFO]${NC} Found local installer, running..."
    chmod +x ./install.sh
    ./install.sh
else
    echo -e "${YELLOW}[INFO]${NC} Please make sure install.sh is in the same directory"
    echo "Run: chmod +x install.sh && ./install.sh"
fi
