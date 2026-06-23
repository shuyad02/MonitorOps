import psutil
import requests
import time
import json
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# Configuration
CONFIG_FILE = 'config.json'

def load_config():
    try:
        with open(CONFIG_FILE, 'r') as f:
            return json.load(f)
    except FileNotFoundError:
        logging.error(f"Config file {CONFIG_FILE} not found. Please create it.")
        exit(1)

def get_metrics():
    # Calculate network usage
    net_io_start = psutil.net_io_counters()
    time.sleep(1) # wait 1 sec to calculate usage per second
    net_io_end = psutil.net_io_counters()
    
    bytes_sent = net_io_end.bytes_sent - net_io_start.bytes_sent
    bytes_recv = net_io_end.bytes_recv - net_io_start.bytes_recv
    network_usage = bytes_sent + bytes_recv

    uptime = time.time() - psutil.boot_time()

    return {
        'cpu_usage': psutil.cpu_percent(interval=None),
        'ram_usage': psutil.virtual_memory().percent,
        'disk_usage': psutil.disk_usage('/').percent,
        'network_usage': network_usage,
        'uptime': uptime,
    }

def main():
    config = load_config()
    server_id = config.get('server_id')
    api_url = config.get('api_url')
    token = config.get('token')

    if not all([server_id, api_url, token]):
        logging.error("Missing configuration values (server_id, api_url, token).")
        exit(1)

    headers = {
        'Authorization': f'Bearer {token}',
        'Content-Type': 'application/json'
    }

    logging.info(f"Starting agent for server {server_id} reporting to {api_url}")

    while True:
        try:
            metrics = get_metrics()
            payload = {
                'server': server_id,
                **metrics
            }
            
            response = requests.post(api_url, json=payload, headers=headers, timeout=10)
            
            if response.status_code == 201:
                logging.info(f"Successfully pushed metrics: CPU {metrics['cpu_usage']}%, RAM {metrics['ram_usage']}%")
            else:
                logging.error(f"Failed to push metrics. Status: {response.status_code}, Response: {response.text}")
                
        except Exception as e:
            logging.error(f"Error collecting or sending metrics: {str(e)}")

        time.sleep(29) # ~30s interval minus the 1s sleep in get_metrics

if __name__ == "__main__":
    main()
