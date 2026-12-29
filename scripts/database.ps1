param([switch]$Stop)
$ErrorActionPreference = 'Stop'
$bin = Join-Path $env:ProgramFiles 'PostgreSQL\18\bin'
$root = Join-Path $env:LOCALAPPDATA 'LingoNest\postgres18'
$db = Join-Path $root 'data'
$envPath = Join-Path $PSScriptRoot '..\.env'
function New-LingoSecret {
  $bytes = New-Object byte[] 32
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  return [Convert]::ToBase64String($bytes).Replace('/','_').Replace('+','-').TrimEnd('=')
}
if ($Stop) {
  & "$bin\pg_ctl.exe" -D $db -m fast -w stop
  exit $LASTEXITCODE
}
if (!(Test-Path "$db\PG_VERSION")) {
  if(Test-Path $envPath){throw 'Existing .env detected. Configure DATABASE_URL manually.'}
  New-Item -ItemType Directory -Force $root | Out-Null
  $pass = New-LingoSecret
  $pw = Join-Path $root 'admin.secret'
  if(Test-Path $pw){throw 'Existing cluster secret found.'}
  Set-Content $pw (New-LingoSecret) -Encoding ascii
  & "$bin\initdb.exe" -D $db -U nestadmin --auth=scram-sha-256 "--pwfile=$pw" --encoding=UTF8 --locale=C
  if($LASTEXITCODE){throw 'initdb failed'}
  Add-Content "$db\postgresql.conf" "port=55438`nlisten_addresses='127.0.0.1'" -Encoding ascii
}
& "$bin\pg_ctl.exe" -D $db status
if($LASTEXITCODE -eq 3){
  & "$bin\pg_ctl.exe" -D $db -l "$root\server.log" -w start
  if($LASTEXITCODE){throw 'Cannot start database'}
} elseif($LASTEXITCODE){throw 'Cluster status error'}
if($pass){
  $env:PGPASSWORD=Get-Content $pw
  try {
    "CREATE ROLE lingonest LOGIN PASSWORD '$pass'; CREATE DATABASE lingonest OWNER lingonest;" | & "$bin\psql.exe" -h 127.0.0.1 -p 55438 -U nestadmin -d postgres -v ON_ERROR_STOP=1
    if($LASTEXITCODE){throw 'Cannot create database'}
    @("DATABASE_URL=postgresql://lingonest:$pass@127.0.0.1:55438/lingonest","AUTH_SECRET=$(New-LingoSecret)","AUTH_URL=http://127.0.0.1:3078") | Set-Content $envPath -Encoding ascii
  } finally {Remove-Item Env:PGPASSWORD}
}
