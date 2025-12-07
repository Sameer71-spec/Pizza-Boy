# Gunicorn configuration file
import multiprocessing

# Bind to 0.0.0.0 to allow external access
bind = "0.0.0.0:10000"

# Number of worker processes
workers = multiprocessing.cpu_count() * 2 + 1

# Worker class
worker_class = "sync"

# Timeout for requests
timeout = 120

# Access log
accesslog = "-"

# Error log
errorlog = "-"

# Log level
loglevel = "info"
