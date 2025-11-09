# QueueCTL - Background Job Queue System

A CLI-based background job queue system that manages background jobs with worker processes, handles retries using exponential backoff, and maintains a Dead Letter Queue (DLQ) for permanently failed jobs.

## Features

✅ Multiple worker processes support
✅ Exponential backoff retry mechanism
✅ Dead Letter Queue (DLQ) for failed jobs
✅ Persistent storage across restarts
✅ Configurable retry and backoff settings
✅ Clean CLI interface

## Setup Instructions

1. Install Node.js dependencies:

```powershell
npm install
```

This will install the required packages:

- commander (for CLI interface)
- pm2 (for worker process management)
- lowdb (for data persistence)
- uuid (for unique job IDs)

## Usage Guide

### Creating and Enqueueing Jobs

1. Create a job by saving it in a JSON file (e.g., `job.json`):

```json
{
  "command": "echo Hello World"
}
```

2. Enqueue the job using PowerShell:

```powershell
Get-Content .\job.json | node queuectl.js enqueue
```

### Managing Workers

1. Start worker processes:

```powershell
node queuectl.js worker start --count 2
```

This starts 2 worker processes that will execute jobs in parallel.

2. Stop all workers gracefully:

```powershell
node queuectl.js worker stop
```

### Monitoring Jobs

1. Check queue status (shows job counts and worker status):

```powershell
node queuectl.js status
```

2. List jobs by state:

```powershell
# List all jobs
node queuectl.js list

# List specific state (pending, processing, completed, failed, dead)
node queuectl.js list --state pending
```

### Managing Failed Jobs (DLQ)

1. View jobs in Dead Letter Queue:

```powershell
node queuectl.js dlq list
```

2. Retry a failed job from DLQ:

```powershell
node queuectl.js dlq retry <job-id>
```

### Configuration

Configure retry settings:

```powershell
# Set maximum retry attempts
node queuectl.js config set max-retries 5

# Set backoff base (delay = base ^ attempts)
node queuectl.js config set backoff-base 2
```

## Architecture Overview

### Job Lifecycle

1. **Job States**:

   - `pending`: Waiting to be picked up
   - `processing`: Currently being executed
   - `completed`: Successfully finished
   - `failed`: Failed but can be retried
   - `dead`: Permanently failed (in DLQ)

2. **Retry Mechanism**:

   - Uses exponential backoff: delay = base ^ attempts
   - Configurable max retries and backoff base
   - Moves to DLQ after max retries exhausted

3. **Worker Management**:
   - Multiple workers can run in parallel
   - PM2 ensures process management and reliability
   - Workers pick up jobs automatically
   - Graceful shutdown supported

### Data Persistence

- Uses LowDB (JSON file-based storage)
- Data stored in `src/db/db.json`
- Survives system restarts
- Stores both jobs and configuration

## Testing the System

1. Create and enqueue a successful job:

```powershell
# Create job.json
@{command="echo Hello World"} | ConvertTo-Json | Set-Content job.json

# Enqueue it
Get-Content .\job.json | node queuectl.js enqueue
```

2. Create and enqueue a failing job:

```powershell
# Create failing-job.json
@{command="nonexistent-command"} | ConvertTo-Json | Set-Content failing-job.json

# Enqueue it
Get-Content .\failing-job.json | node queuectl.js enqueue
```

3. Start workers and monitor:

```powershell
# Start workers
node queuectl.js worker start --count 2

# Monitor status
node queuectl.js status

# Check completed jobs
node queuectl.js list --state completed

# Check failed jobs
node queuectl.js list --state failed
node queuectl.js dlq list
```

## Limitations and Future Improvements

Current limitations:

- Single machine only (no distributed support)
- File-based storage (may not scale for very large queues)
- Basic job priority (FIFO only)

Potential improvements:

- Job timeout handling
- Priority queues
- Scheduled/delayed jobs
- Job output logging
- Web dashboard for monitoring
- Distributed worker support

## Troubleshooting

1. If workers aren't picking up jobs:

   - Check worker status: `node queuectl.js status`
   - Restart workers: `node queuectl.js worker stop && node queuectl.js worker start --count 2`

2. If jobs are failing:
   - Check job details: `node queuectl.js list --state failed`
   - View DLQ: `node queuectl.js dlq list`
   - Check configuration: `node queuectl.js config get max-retries`
