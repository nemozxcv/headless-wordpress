# HeadlessWP full local backup
# Run from any PowerShell location. Requires Docker Desktop and the project .env file.

$ErrorActionPreference = 'Stop'

$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
if ([string]::IsNullOrWhiteSpace($ProjectRoot)) {
    $ProjectRoot = (Get-Location).Path
}
Set-Location $ProjectRoot

$BackupRoot = Join-Path (Split-Path -Parent $ProjectRoot) 'headlesswp-backups'
$Timestamp = Get-Date -Format 'yyyy-MM-dd_HH-mm-ss'
$BackupPath = Join-Path $BackupRoot "headlesswp-$Timestamp"
$DatabaseTempPath = "/tmp/headlesswp-database-$Timestamp.sql"
$WordPressTempPath = "/tmp/headlesswp-wordpress-$Timestamp.tar.gz"
$dbContainer = $null
$wpContainer = $null

function Write-Section {
    param([string]$Message)
    Write-Host "`n$Message" -ForegroundColor Cyan
}

function Get-DotEnvValue {
    param(
        [Parameter(Mandatory = $true)][string]$Name,
        [Parameter(Mandatory = $true)][string]$Path
    )

    if (-not (Test-Path -LiteralPath $Path)) { return $null }
    $pattern = '^\s*' + [regex]::Escape($Name) + '\s*=(.*)$'
    foreach ($line in Get-Content -LiteralPath $Path) {
        if ($line -match $pattern) {
            $value = $Matches[1].Trim()
            if ($value.Length -ge 2 -and
                (($value.StartsWith('"') -and $value.EndsWith('"')) -or
                 ($value.StartsWith("'") -and $value.EndsWith("'")))) {
                $value = $value.Substring(1, $value.Length - 2)
            }
            else {
                # Remove a dotenv inline comment only when # is preceded by whitespace.
                $value = [regex]::Replace($value, '\s+#.*$', '').Trim()
            }
            return $value
        }
    }
    return $null
}

function Get-ContainerEnvValue {
    param(
        [Parameter(Mandatory = $true)][string]$Service,
        [Parameter(Mandatory = $true)][string]$Variable
    )

    $value = & docker compose exec -T $Service printenv $Variable 2>$null
    if ($LASTEXITCODE -eq 0) {
        return (($value | Out-String).Trim())
    }
    return $null
}

function Invoke-ComposeChecked {
    param(
        [Parameter(Mandatory = $true)][string[]]$Arguments,
        [Parameter(Mandatory = $true)][string]$FailureMessage
    )

    & docker compose @Arguments
    $exitCode = $LASTEXITCODE
    if ($exitCode -ne 0) {
        throw "$FailureMessage (Docker Compose exit code: $exitCode)"
    }
}

try {
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host '        HEADLESSWP FULL BACKUP' -ForegroundColor Cyan
    Write-Host '========================================' -ForegroundColor Cyan
    Write-Host "Project: $ProjectRoot"

    $DotEnvPath = Join-Path $ProjectRoot '.env'
    if (-not (Test-Path -LiteralPath $DotEnvPath)) {
        throw "Project .env file not found: $DotEnvPath"
    }

    $ComposeFiles = @('compose.yaml', 'compose.yml', 'docker-compose.yaml', 'docker-compose.yml')
    if (-not ($ComposeFiles | Where-Object { Test-Path -LiteralPath (Join-Path $ProjectRoot $_) })) {
        throw 'No Docker Compose file found in the project root.'
    }

    Write-Section '[1/4] Checking Docker and project services...'
    & docker info *> $null
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Desktop is not running. Start Docker Desktop and try again.'
    }

    & docker compose config --quiet
    if ($LASTEXITCODE -ne 0) {
        throw 'Docker Compose configuration is invalid. Check compose.yaml and .env.'
    }

    $dbContainer = (& docker compose ps -q db | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($dbContainer)) {
        throw 'The Docker Compose service "db" is not running. Run: docker compose up -d'
    }

    $wpContainer = (& docker compose ps -q wordpress | Out-String).Trim()
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($wpContainer)) {
        throw 'The Docker Compose service "wordpress" is not running. Run: docker compose up -d'
    }

    Write-Section '[2/4] Reading database credentials...'
    # Read the project .env first. Fall back to the WordPress container environment
    # because WordPress is already using these credentials to connect to MariaDB.
    $databaseName = Get-DotEnvValue -Name 'MYSQL_DATABASE' -Path $DotEnvPath
    if ([string]::IsNullOrWhiteSpace($databaseName)) {
        $databaseName = Get-DotEnvValue -Name 'MARIADB_DATABASE' -Path $DotEnvPath
    }
    if ([string]::IsNullOrWhiteSpace($databaseName)) {
        $databaseName = Get-ContainerEnvValue -Service 'wordpress' -Variable 'WORDPRESS_DB_NAME'
    }

    $databaseUser = Get-DotEnvValue -Name 'MYSQL_USER' -Path $DotEnvPath
    if ([string]::IsNullOrWhiteSpace($databaseUser)) {
        $databaseUser = Get-DotEnvValue -Name 'MARIADB_USER' -Path $DotEnvPath
    }
    if ([string]::IsNullOrWhiteSpace($databaseUser)) {
        $databaseUser = Get-ContainerEnvValue -Service 'wordpress' -Variable 'WORDPRESS_DB_USER'
    }

    $databasePassword = Get-DotEnvValue -Name 'MYSQL_PASSWORD' -Path $DotEnvPath
    if ([string]::IsNullOrWhiteSpace($databasePassword)) {
        $databasePassword = Get-DotEnvValue -Name 'MARIADB_PASSWORD' -Path $DotEnvPath
    }
    if ([string]::IsNullOrWhiteSpace($databasePassword)) {
        $databasePassword = Get-ContainerEnvValue -Service 'wordpress' -Variable 'WORDPRESS_DB_PASSWORD'
    }

    # If a dedicated WordPress DB user is not configured, use the MariaDB root account.
    if ([string]::IsNullOrWhiteSpace($databaseUser) -or [string]::IsNullOrWhiteSpace($databasePassword)) {
        $databaseUser = 'root'
        $databasePassword = Get-DotEnvValue -Name 'MYSQL_ROOT_PASSWORD' -Path $DotEnvPath
        if ([string]::IsNullOrWhiteSpace($databasePassword)) {
            $databasePassword = Get-DotEnvValue -Name 'MARIADB_ROOT_PASSWORD' -Path $DotEnvPath
        }
    }

    if ([string]::IsNullOrWhiteSpace($databaseName)) {
        throw 'Could not find MYSQL_DATABASE or WORDPRESS_DB_NAME. Check your project .env file.'
    }
    if ([string]::IsNullOrWhiteSpace($databaseUser) -or [string]::IsNullOrWhiteSpace($databasePassword)) {
        throw 'Could not find a database username and password in .env or the WordPress container.'
    }

    New-Item -ItemType Directory -Path $BackupPath -Force | Out-Null
    Write-Host "Database: $databaseName"
    Write-Host "Database user: $databaseUser"
    Write-Host 'Database password: [hidden]'
    Write-Host "Backup folder: $BackupPath"

    Write-Section '[3/4] Exporting the WordPress database...'
    # Pass the password as an environment variable; it is not placed in the SQL command line.
    # Use only the WordPress DB account by default; it already has access to the WP database.
    Invoke-ComposeChecked -Arguments @(
        'exec', '-T', '-e', "MYSQL_PWD=$databasePassword", 'db',
        'mariadb-dump', "--user=$databaseUser", '--single-transaction',
        '--quick', '--skip-lock-tables', '--hex-blob',
        "--result-file=$DatabaseTempPath", '--databases', $databaseName
    ) -FailureMessage 'MariaDB database export failed. Verify the WordPress DB credentials in .env.'

    $DatabaseBackupFile = Join-Path $BackupPath 'headlesswp-database.sql'
    Invoke-ComposeChecked -Arguments @(
        'cp', "db:$DatabaseTempPath", $DatabaseBackupFile
    ) -FailureMessage 'Could not copy the SQL dump from the db container.'

    if (-not (Test-Path -LiteralPath $DatabaseBackupFile) -or (Get-Item -LiteralPath $DatabaseBackupFile).Length -lt 100) {
        throw 'The SQL backup file is missing or unexpectedly small.'
    }
    Write-Host "Database backup saved: $DatabaseBackupFile" -ForegroundColor Green

    Write-Section '[4/4] Archiving WordPress files and project source...'
    Invoke-ComposeChecked -Arguments @(
        'exec', '-T', 'wordpress', 'tar', '-czf', $WordPressTempPath,
        '-C', '/var/www/html', '.'
    ) -FailureMessage 'Could not create the WordPress files archive.'

    $WordPressBackupFile = Join-Path $BackupPath 'wordpress-files.tar.gz'
    Invoke-ComposeChecked -Arguments @(
        'cp', "wordpress:$WordPressTempPath", $WordPressBackupFile
    ) -FailureMessage 'Could not copy the WordPress archive from the container.'

    if (-not (Test-Path -LiteralPath $WordPressBackupFile) -or (Get-Item -LiteralPath $WordPressBackupFile).Length -lt 100) {
        throw 'The WordPress files archive is missing or unexpectedly small.'
    }
    Write-Host "WordPress archive saved: $WordPressBackupFile" -ForegroundColor Green

    $SourceBackupPath = Join-Path $BackupPath 'project-source'
    New-Item -ItemType Directory -Path $SourceBackupPath -Force | Out-Null
    $RobocopyArguments = @(
        $ProjectRoot, $SourceBackupPath,
        '/E', '/COPY:DAT', '/DCOPY:DAT', '/R:2', '/W:2', '/XJ',
        '/XD', 'node_modules', '.next', '.turbo', 'coverage', 'dist', 'build',
        '/XF', '*.log', 'npm-debug.log*', 'yarn-debug.log*', 'yarn-error.log*', 'pnpm-debug.log*'
    )
    & robocopy @RobocopyArguments
    $robocopyExitCode = $LASTEXITCODE
    if ($robocopyExitCode -ge 8) {
        throw "Project source copy failed (Robocopy exit code: $robocopyExitCode)."
    }

    $InfoFile = Join-Path $BackupPath 'BACKUP-INFO.txt'
    @(
        'HEADLESSWP BACKUP',
        "Created: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')",
        "Project root: $ProjectRoot",
        "Database: $databaseName",
        '',
        'Contents:',
        '1. headlesswp-database.sql - MariaDB database export',
        '2. wordpress-files.tar.gz - complete /var/www/html WordPress filesystem',
        '3. project-source - project files including source, .env and Git metadata',
        '',
        'Excluded from project-source: node_modules, .next, .turbo, coverage, dist, build and log files.',
        'Keep this backup private because it contains credentials and API keys.'
    ) | Set-Content -LiteralPath $InfoFile -Encoding UTF8

    Write-Host "`n========================================" -ForegroundColor Green
    Write-Host 'BACKUP COMPLETED SUCCESSFULLY' -ForegroundColor Green
    Write-Host '========================================' -ForegroundColor Green
    Write-Host "Backup location: $BackupPath" -ForegroundColor Green
    Write-Host "Database size: $([math]::Round((Get-Item -LiteralPath $DatabaseBackupFile).Length / 1MB, 2)) MB"
    Write-Host "WordPress archive size: $([math]::Round((Get-Item -LiteralPath $WordPressBackupFile).Length / 1MB, 2)) MB"
}
catch {
    Write-Host "`nBACKUP FAILED: $($_.Exception.Message)" -ForegroundColor Red
    if (Test-Path -LiteralPath $BackupPath) {
        Write-Host "Partial backup retained at: $BackupPath" -ForegroundColor Yellow
    }
    exit 1
}
finally {
    if ($dbContainer) {
        & docker compose exec -T db rm -f $DatabaseTempPath *> $null
    }
    if ($wpContainer) {
        & docker compose exec -T wordpress rm -f $WordPressTempPath *> $null
    }
}
