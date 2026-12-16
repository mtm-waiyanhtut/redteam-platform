# Starts local targets bound to 127.0.0.1 and polls reachability.
$ErrorActionPreference = "Stop"

$labRoot      = "C:\Security Lab\targets"
$juiceShopDir = Join-Path $labRoot "juice-shop"
$webGoatRepo  = Join-Path $labRoot "WebGoat"
$webGoatJar   = Get-ChildItem (Join-Path $labRoot "webgoat\webgoat-*.jar") -ErrorAction SilentlyContinue | Select-Object -First 1

if (Test-Path $juiceShopDir) {
    Start-Process -FilePath "powershell.exe" `
        -ArgumentList "-NoExit", "-Command", "cd '$juiceShopDir'; `$env:NODE_ENV='development'; `$env:SERVER_HOST='127.0.0.1'; npm start"
}

if ($webGoatJar) {
    Start-Process -FilePath "powershell.exe" `
        -ArgumentList "-NoExit", "-Command", "java -jar `"$($webGoatJar.FullName)`" --server.address=127.0.0.1 --server.port=8080"
} elseif (Test-Path (Join-Path $webGoatRepo "mvnw.cmd")) {
    Start-Process -FilePath "powershell.exe" `
        -ArgumentList "-NoExit", "-Command", "cd '$webGoatRepo'; `$env:JAVA_HOME='C:\Program Files\Microsoft\jdk-25.0.5.103-hotspot'; .\mvnw.cmd spring-boot:run `"-Dspring-boot.run.arguments=--server.address=127.0.0.1 --server.port=8080`""
}

$urls = @(
    "http://127.0.0.1:3000",
    "http://127.0.0.1:8081/dvwa",
    "http://127.0.0.1:8080/WebGoat"
)

$maxAttempts = 6
for ($attempt = 1; $attempt -le $maxAttempts; $attempt++) {
    Start-Sleep -Seconds 5
    Write-Host "--- Check $attempt of $maxAttempts ---"
    $allUp = $true

    foreach ($url in $urls) {
        try {
            $resp = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 5
            Write-Host "[OK] $url -> HTTP $($resp.StatusCode)"
        } catch {
            $allUp = $false
            Write-Host "[WAIT/DOWN] $url -> $($_.Exception.Message)"
        }
    }

    if ($allUp) { break }
}