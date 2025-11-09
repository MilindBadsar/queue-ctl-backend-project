# Create the job object
$jobObject = @{
    command = "echo hello"
}

# Convert to JSON and ensure proper escaping
$jobJson = ConvertTo-Json $jobObject -Compress
$jobJson = """$jobJson"""  # Wrap in quotes to preserve the JSON structure

# Execute the command
Write-Host "Executing command with job: $jobJson"
node queuectl.js enqueue $jobJson