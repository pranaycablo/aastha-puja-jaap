param([Parameter(Mandatory)][string]$RegisteredUploadSha256)
$ErrorActionPreference = 'Stop'
$vault = Join-Path $env:LOCALAPPDATA 'AasthaSigning\candidate-v1'
$expected = 'a97f33d5094cdf9944b674ce709b3a5f10c65ecc9cf3bc90e5972603dd211ef3'
if (($RegisteredUploadSha256.Replace(':','').Trim()) -ne $expected) {
    throw 'Check the active Google Play upload certificate before building.'
}
$vars = 'AAS_LOCAL_QA','AAS_KEYSTORE_FILE','AAS_KEY_ALIAS','AAS_KEYSTORE_PASSWORD','AAS_KEY_PASSWORD'
$before = @{}
foreach ($name in $vars) { $before[$name] = [Environment]::GetEnvironmentVariable($name) }
Push-Location (Join-Path $PSScriptRoot '..\android')
try {
    $env:AAS_LOCAL_QA = 'false'
    $env:AAS_KEYSTORE_FILE = Join-Path $vault 'upload.p12'
    $env:AAS_KEY_ALIAS = 'aastha-upload'
    $secret = ConvertTo-SecureString (Get-Content (Join-Path $vault 'pass.dpapi') -Raw).Trim()
    $env:AAS_KEYSTORE_PASSWORD = ([PSCredential]::new('upload',$secret)).GetNetworkCredential().Password
    $env:AAS_KEY_PASSWORD = $env:AAS_KEYSTORE_PASSWORD
    $info = & keytool -list -v -keystore $env:AAS_KEYSTORE_FILE -alias $env:AAS_KEY_ALIAS -storepass:env AAS_KEYSTORE_PASSWORD
    if ($LASTEXITCODE -or (($info -join '').Replace(':','') -notmatch $expected)) { throw 'Unexpected signing key' }
    & .\gradlew.bat :app:bundleRelease --no-daemon
    if ($LASTEXITCODE) { throw 'Bundle build failed' }
} finally {
    foreach ($name in $vars) { [Environment]::SetEnvironmentVariable($name,$before[$name]) }
    if ($secret) { $secret.Dispose() }
    Pop-Location
}
