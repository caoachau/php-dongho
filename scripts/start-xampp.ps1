param(
    [string]$XamppRoot = 'F:\xampp',
    [ValidateRange(1024, 65535)]
    [int]$Port = 8000,
    [switch]$Build,
    [switch]$Check
)

$ErrorActionPreference = 'Stop'
$projectRoot = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path
$xamppPath = (Resolve-Path -LiteralPath $XamppRoot).Path
$apache = Join-Path $xamppPath 'apache\bin\httpd.exe'
$phpModule = Join-Path $xamppPath 'php\php8apache2_4.dll'
if (-not (Test-Path -LiteralPath $apache) -or -not (Test-Path -LiteralPath $phpModule)) {
    throw 'Apache and the PHP Apache module must be installed in XAMPP.'
}

$frontend = Join-Path $projectRoot 'frontend'
$index = Join-Path $frontend 'dist\index.html'
if ($Build -or -not (Test-Path -LiteralPath $index)) {
    Push-Location -LiteralPath $frontend
    try {
        & npm.cmd run build
        if ($LASTEXITCODE -ne 0) { throw 'Frontend build failed. Run npm.cmd ci in frontend if dependencies are missing.' }
    } finally {
        Pop-Location
    }
}

$runtime = Join-Path $projectRoot ".tools\xampp-$Port"
New-Item -ItemType Directory -Path $runtime -Force | Out-Null
$confPath = Join-Path $runtime 'httpd.conf'
$apacheRoot = (Join-Path $xamppPath 'apache').Replace('\', '/')
$phpRoot = (Join-Path $xamppPath 'php').Replace('\', '/')
$frontendDist = (Join-Path $frontend 'dist').Replace('\', '/')
$backendPublic = (Join-Path $projectRoot 'backend\public').Replace('\', '/')
$publicStorage = (Join-Path $projectRoot 'backend\storage\app\public').Replace('\', '/')
$runtimePath = $runtime.Replace('\', '/')

$config = @"
ServerRoot "$apacheRoot"
Listen 127.0.0.1:$Port
ServerName 127.0.0.1:$Port
LoadModule alias_module modules/mod_alias.so
LoadModule authz_core_module modules/mod_authz_core.so
LoadModule dir_module modules/mod_dir.so
LoadModule mime_module modules/mod_mime.so
LoadModule rewrite_module modules/mod_rewrite.so
LoadFile "$phpRoot/php8ts.dll"
LoadModule php_module "$phpRoot/php8apache2_4.dll"
PHPINIDir "$phpRoot"
TypesConfig conf/mime.types
PidFile "$runtimePath/httpd.pid"
ErrorLog "$runtimePath/error.log"
ServerTokens Prod
ServerSignature Off

<Directory />
    AllowOverride None
    Require all denied
</Directory>

DocumentRoot "$frontendDist"
<Directory "$frontendDist">
    Options -Indexes +FollowSymLinks
    Require all granted
    DirectoryIndex index.html
    FallbackResource /index.html
</Directory>

RewriteEngine On
RewriteRule "^/(api|sanctum)(/|`$)|^/up`$" "/__laravel" [PT,L]
AliasMatch "^/__laravel`$" "$backendPublic/index.php"
<Directory "$backendPublic">
    Require all denied
    <Files "index.php">
        Require all granted
        SetHandler application/x-httpd-php
    </Files>
</Directory>

Alias "/storage/" "$publicStorage/"
<Directory "$publicStorage">
    Options -Indexes
    Require all granted
    <FilesMatch "(?i)^(\.|.*\.(php[0-9]?|phtml|phar)(\.|`$))">
        Require all denied
    </FilesMatch>
</Directory>
"@

[IO.File]::WriteAllText($confPath, $config, [Text.UTF8Encoding]::new($false))
& $apache -f $confPath -t
if ($LASTEXITCODE -ne 0) { throw 'XAMPP Apache configuration check failed.' }
if ($Check) { return }

Write-Host "Website: http://127.0.0.1:$Port/"
& $apache -f $confPath
if ($LASTEXITCODE -ne 0) { throw "Apache failed. See $runtime\error.log." }
